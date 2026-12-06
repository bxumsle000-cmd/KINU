package com.EEIT25.unicloth.security.ratelimit;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.data.redis.core.script.RedisScript;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * API 次數限制：同一個來源短時間內呼叫太多次就回 429，計數存在 Redis。
 * <ul>
 *   <li>員工登入 {@code POST /api/admin/auth/login}：用 IP 計數，防暴力猜密碼</li>
 *   <li>結帳 {@code POST /api/checkout}：用會員 ID 計數，防程式大量下單鎖庫存；沒登入的不計，交給授權規則回 401</li>
 * </ul>
 * Redis 連不上時<b>放行</b>並記 log，不要因為 Redis 掛了，整個網站都不能登入、結帳。
 * <p>
 * 跟 JwtAuthFilter 一樣故意<b>不加</b> {@code @Component}，在 SecurityConfig 裡 new 出來掛進去，
 * 而且要排在 JwtAuthFilter 後面，結帳才拿得到會員 ID。
 */
@Slf4j
@RequiredArgsConstructor
public class RateLimitFilter extends OncePerRequestFilter {
    private static final String ADMIN_LOGIN_PATH = "/api/admin/auth/login";
    private static final String CHECKOUT_PATH = "/api/checkout";

    /** 跟 GlobalExceptionHandler 回的格式一樣，前端 api.js 會讀 message 顯示 */
    private static final String TOO_MANY_REQUESTS_BODY = "{\"code\":429,\"message\":\"操作太頻繁，請稍後再試\"}";

    /**
     * 計數 +1，第一次才設過期時間，回傳目前次數。
     * 用 Lua 腳本讓 INCR、EXPIRE 在 Redis 裡一次做完：分成兩個指令的話，中間斷線會留下沒有過期時間的 key，那個人就永遠被擋。
     */
    private static final RedisScript<Long> INCREMENT_SCRIPT = new DefaultRedisScript<>("""
            local count = redis.call('INCR', KEYS[1])
            if count == 1 then
                redis.call('EXPIRE', KEYS[1], ARGV[1])
            end
            return count
            """, Long.class);

    private final StringRedisTemplate redisTemplate;
    private final RateLimitProperties properties;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        if (!HttpMethod.POST.matches(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String uri = request.getRequestURI();
        boolean allowed = true;
        if (ADMIN_LOGIN_PATH.equals(uri)) {
            allowed = tryAcquire("rl:admin-login:" + clientIp(request), properties.adminLogin());
        } else if (CHECKOUT_PATH.equals(uri)) {
            // JwtAuthFilter 已經跑過：會員的 principal 是會員 id（Long）
            var auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getPrincipal() instanceof Long memberId) {
                allowed = tryAcquire("rl:checkout:" + memberId, properties.checkout());
            }
        }

        if (!allowed) {
            log.warn("API 次數超過上限：{} {}", uri, clientIp(request));
            response.setStatus(429);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding(StandardCharsets.UTF_8.name());
            response.getWriter().write(TOO_MANY_REQUESTS_BODY);
            return;
        }

        filterChain.doFilter(request, response);
    }

    // ========================================================================
    // 小工具：只給上面的 doFilterInternal 用
    // ========================================================================

    /** 計數 +1，還沒超過上限回 true；Redis 連不上也回 true（放行） */
    private boolean tryAcquire(String key, RateLimitProperties.Rule rule) {
        try {
            Long count = redisTemplate.execute(INCREMENT_SCRIPT, List.of(key), String.valueOf(rule.windowSeconds()));
            return count == null || count <= rule.maxRequests();
        } catch (DataAccessException e) {
            log.warn("Redis 連不上，次數限制暫時不生效：{}", e.getMessage());
            return true;
        }
    }

    /**
     * 取得使用者的真實 IP。
     * <p>
     * Railway 前面有一層代理，{@code getRemoteAddr()} 拿到的是代理的 IP，所以要讀 X-Forwarded-For。
     * 取<b>最右邊</b>那個：它是 Railway 代理自己加上的「連進來的 IP」；
     * 左邊的值可能是使用者自己在 header 裡亂填的，拿來計數的話換個假 IP 就能繞過限制。
     * 本機沒有代理、沒有這個 header，就用 getRemoteAddr()。
     */
    private String clientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            String[] ipList = forwardedFor.split(",");
            return ipList[ipList.length - 1].trim();
        }
        return request.getRemoteAddr();
    }
}
