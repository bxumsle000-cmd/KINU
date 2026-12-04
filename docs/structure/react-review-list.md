# 前台 React 複習清單

已看完：`Cart.jsx`（整頁）、`Category.jsx`（`return` 之前）

## 建議看（依順序）

| # | 檔案 | 值得看的新東西 |
|---|---|---|
| 1 | `Category.jsx` 的 `return` + `Filters`、`Pagination`、`SubCategories`、`ProductCard`、`SortSelect`、`Breadcrumb` | **`Filters`**：用 prop 當 `useState` 初始值，靠 `Category` 傳的 `key={code}` 重置；`{ ...obj, [filterType]: ... }` 用變數當屬性名稱<br>**`Pagination`**：參數預設值（`scrollToTop = true`）；`return null` 表示不畫任何東西<br>**`SubCategories`**：prop 名稱叫 `children`，但只是一般 prop，跟 `Accordion` 的 `children`（標籤中間的內容）不同，容易搞混<br>`ProductCard`、`SortSelect`、`Breadcrumb` 都很短 |
| 2 | `ProductDetail.jsx` + `Accordion` | 「換商品時重置 state」的 `if` 寫法再出現一次，可檢驗自己是否懂了<br>**`Accordion`**：真正的 `children`，也就是寫在 `<Accordion>...</Accordion>` 中間的內容<br>`return` 載入中之後才計算 `color`、`sizeOption`：想想為什麼要放在後面 |
| 3 | `Checkout.jsx` | 新觀念最多的一頁<br>`useRef`：`submitLockedRef` 為什麼不用 state<br>`useLocation().state`：接收 `Cart` 用 `navigate` 傳來的資料<br>`<Navigate>` 元件導頁<br>`setForm(previous => ...)` 函式型更新<br>`try/catch/finally`<br>同檔案裡定義的小元件：`Field`、`RadioGroup`<br>受控輸入框：`value` + `onChange` + `e.target.value` / `checked`<br>最上面的 `submitEcpayForm` 是直接操作 DOM，跟 React 無關 |
| 4 | `App.jsx` + `RequireLogin` + `ProfileGuard` + `MemberLayout` | 路由結構：`path="*"`、`/admin/*`、巢狀 `<Route>` + `index` + `<Outlet/>`<br>`RequireLogin`：用 `children` 包住頁面<br>`ProfileGuard`：`return null` 的元件；兩個 effect，第二個用「算出來的值」當依賴<br>`MemberLayout`：`NavLink` 根據 `isActive` 換樣式 |
| 5 | `CountProvider.jsx` + `HeaderActions.jsx` | 提供資料的一端：`createContext`、`<Provider value>`（`Cart` 只用過 `useContext`）<br>表單 `onSubmit` + `e.preventDefault()`<br>`encodeURIComponent`<br>天氣直接用 `fetch` 而不是 `api()`，可以對照差在哪 |
| 6 | `Header.jsx` + `MemberMenu.jsx` | 點選單外面就收起來：`useRef` 抓 DOM、`document.addEventListener`、effect 的 cleanup（`return () => removeEventListener`）<br>兩個檔案是同一招，看一個就好<br>`MegaMenu`、`MobileMenu` 很簡單，可順便看 |
| 7 | `CompleteProfile.jsx` | 表單 `onSubmit` 和 `required`<br>`useEffect` 裡用函式型更新做條件判斷：`f.name ? f : {...}`<br>`window.location.href` 整頁重新載入，可對照 `navigate` 的差別 |

## 只看部分

| 檔案 | 只看哪裡 | 原因 |
|---|---|---|
| `NewArrivals.jsx` | 第 50–60 行、第 76–79 行 | `setLikedSet(current => ...)` 可以跟 `Category` 的寫法比較<br>用 `result { key, data }` 判斷載入中<br>其餘跟 `Category` 一樣 |
| `Search.jsx` | 第 11–13 行 | 只有 `useSearchParams`（讀 `?keyword=`）是新的，其餘跟 `Category` 幾乎一樣 |
| `Orders.jsx` | 第 17 行、第 92 行 | 用 `Object.entries` 把物件轉成分頁籤陣列<br>明細沒有 id，所以用 `index` 當 `key` |
| `Support.jsx` | 第 94 行、`<select>` | `[ticket, ...(current ?? [])]` 把新的一筆加到陣列最前面<br>受控的下拉選單<br>其餘是表單寫法的重複 |
| `Login.jsx` | 整頁 | 很短，看 `e.code` 的判斷和 Firebase 流程 |

## 可以跳過

| 檔案 | 原因 |
|---|---|
| `MemberProfile` | 跟 `CompleteProfile` 幾乎一樣 |
| `OrderComplete` | 跟 `Checkout` 一樣是 `useLocation` + `Navigate` |
| `Coupons` + `CouponCard` | 跟 `Orders` 的分頁籤同一招，而且更簡單 |
| `Wishlist` + `WishListCard` | 跟 `Cart` 的刪除邏輯一樣 |
| `Home` | 只有一個 `useState` 控制輪播 |
| `Faq`、`ShippingReturns`、`Footer` | 純靜態內容，沒有 hook |

## 補充

`Footer` 用的是 `<a href>`，其他地方用的是 `<Link>`。點 `<a href>` 會整頁重新載入，`<Link>` 不會。
