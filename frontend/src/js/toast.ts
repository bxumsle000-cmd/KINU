// 目前這個提示的計時器；再跳新提示時先取消舊的，避免舊計時器提早把新提示收掉
let hideTimer: ReturnType<typeof setTimeout> | undefined;

/** 畫面下方跳出提示，幾秒後自動消失 */
export function toast(message: string, isError = false): void {
    let el = document.getElementById('toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'toast';
        el.className = 'toast';
        document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.toggle('error', isError);
    el.classList.add('show');
    clearTimeout(hideTimer);
    const shown = el;                       // 給計時器用：TS 才知道這裡一定不是 null
    hideTimer = setTimeout(() => shown.classList.remove('show'), 2600);
}
