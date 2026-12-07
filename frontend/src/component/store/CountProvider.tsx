import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { api } from '../../js/api';
import type { Schema } from '../../types/schema';

/** CountContext 提供的內容 */
interface CountContextValue {
    wishCount: number;              // 收藏數量
    cartCount: number;              // 購物車件數（每筆 qty 加總）
    refreshWishlist: () => void;    // 重新查收藏數量
    refreshCart: () => void;        // 重新查購物車數量
}

/** 在元件裡用：const { cartCount, refreshCart } = useCount(); */
// eslint-disable-next-line react-refresh/only-export-components
export const CountContext = createContext<CountContextValue | null>(null);

/** 取用收藏、購物車數量；一定要在 CountProvider 裡面用 */
// eslint-disable-next-line react-refresh/only-export-components
export function useCount(): CountContextValue {
    const ctx = useContext(CountContext);
    if (!ctx) throw new Error('useCount 必須在 CountProvider 裡使用');
    return ctx;
}

/**
 * 包在前台最外層，Header 的收藏、購物車數字放在這裡。
 * 其他頁面改了收藏或購物車，成功後呼叫 refreshWishlist() / refreshCart()，Header 就會跟著更新。
 */
export function CountProvider({ children }: { children: ReactNode }) {
    const [wishCount, setWishCount] = useState(0);
    const [cartCount, setCartCount] = useState(0);

    /** 重新查收藏數量；沒登入會失敗，就維持 0 */
    function refreshWishlist() {
        api<Schema<'WishlistItemResponse'>[]>('/api/wishlist')
            .then(list => setWishCount(list.length))
            .catch(() => {});
    }

    /** 重新查購物車數量（每件的 qty 加總）；沒登入會失敗，就維持 0 */
    function refreshCart() {
        api<Schema<'CartItemResponse'>[]>('/api/cart')
            .then(cartItemList => setCartCount(cartItemList.reduce((sum, item) => sum + item.qty, 0)))
            .catch(() => {});
    }

    // 一進網站先查一次
    useEffect(() => {
        refreshWishlist();
        refreshCart();
    }, []);

    return (
        <CountContext.Provider value={{ wishCount: wishCount, cartCount: cartCount, refreshWishlist: refreshWishlist, refreshCart: refreshCart }}>
            {children}
        </CountContext.Provider>
    );
}
