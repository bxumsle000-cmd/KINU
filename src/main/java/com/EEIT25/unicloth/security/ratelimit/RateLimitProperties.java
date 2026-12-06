package com.EEIT25.unicloth.security.ratelimit;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * API 次數限制的設定值，對應 application.yml 裡 {@code rate-limit.*} 的項目。
 * <p>
 * 需要 {@link com.EEIT25.unicloth.UniclothApplication} 上的 {@code @ConfigurationPropertiesScan} 才會被註冊成 Bean。
 *
 * @param adminLogin 員工登入（用 IP 計數）
 * @param checkout   結帳（用會員 ID 計數）
 */
@ConfigurationProperties(prefix = "rate-limit")
public record RateLimitProperties(
        Rule adminLogin,
        Rule checkout
) {
    /**
     * 一條限制規則：windowSeconds 秒內最多 maxRequests 次
     *
     * @param maxRequests   時間窗內最多幾次
     * @param windowSeconds 時間窗長度（秒），從第一次呼叫開始算
     */
    public record Rule(int maxRequests, int windowSeconds) {
        /** 設定值有錯就在啟動當下爆出來 */
        public Rule {
            if (maxRequests <= 0 || windowSeconds <= 0) {
                throw new IllegalArgumentException("rate-limit 的 max-requests、window-seconds 都必須大於 0");
            }
        }
    }

    /** 沒寫設定就啟動失敗，不要默默變成「沒有限制」 */
    public RateLimitProperties {
        if (adminLogin == null || checkout == null) {
            throw new IllegalArgumentException("application.yml 缺少 rate-limit.admin-login 或 rate-limit.checkout");
        }
    }
}
