/**
 * 行銷後台「銷售數據」各頁的回傳格式。
 *
 * 這些 API 由 analytics/（Python）計算，Spring Boot 只是原封不動轉發字串（AdminMktSalesController 回 String），
 * 所以 OpenAPI 規格裡沒有欄位，無法自動產生，這裡依 analytics/*.py 的回傳內容手動定義。
 * Python 那邊改了欄位，這裡要跟著改。
 *
 * 「| null」的欄位：Python 在分母是 0（例如沒有訂單）時回 None，畫面顯示 —。
 */

/** 篩選條件的顯示用資料，例如 { key: 'HOME', name: '宅配' } */
export interface KeyName {
    key: string;    // 送給後端的值
    name: string;   // 畫面上顯示的中文
}

/** 篩選條件裡的分類，例如 { id: 3, name: '女裝' } */
export interface IdName {
    id: number;     // 分類 id
    name: string;   // 分類名稱
}

/** 名稱 + 筆數，畫長條圖用 */
export interface NameCount {
    name: string;   // 項目名稱
    count: number;  // 筆數
}

// ============================== 營業概況（sales_overview.py） ==============================

/** 一段期間的加總 */
export interface OverviewSummary {
    revenue: number;        // 營業額
    orders: number;         // 訂單數
    avgOrderValue: number;  // 客單價 = 營業額 / 訂單數
    items: number;          // 銷售件數
    discount: number;       // 折扣總額
}

/** 每天（或每月）一筆，畫折線圖用 */
export interface OverviewDaily {
    date: string;       // 日期 2026-10-27
    revenue: number;    // 營業額
    orders: number;     // 訂單數
    items: number;      // 銷售件數
    discount: number;   // 折扣總額
}

/** GET /api/admin/mkt/sales/overview */
export interface SalesOverview {
    start: string;                  // 期間開始日
    end: string;                    // 期間結束日
    unit: string;                   // 圖表的單位：day / month
    summary: {
        current: OverviewSummary;   // 這期
        previous: OverviewSummary;  // 上一期（同樣長度），比較漲跌用
    };
    daily: OverviewDaily[];         // 這期每天的數字
    previousDaily: OverviewDaily[]; // 上一期每天的數字
    minDate: string | null;         // 匯出 Excel 最早可選的日期（沒有訂單時是 null）
    maxDate: string;                // 匯出 Excel 最晚可選的日期（昨天）
}

// ============================== 商品銷售（product_sales.py） ==============================

/** 第 1 層分類的營業額佔比 */
export interface MainCategorySales {
    id: number;         // 分類 id
    name: string;       // 分類名稱
    amount: number;     // 營業額
    percent: number;    // 佔全部營業額幾 %
}

/** 第 2 層分類的營業額 */
export interface SubCategorySales {
    mainId: number;     // 上層分類 id
    mainName: string;   // 上層分類名稱
    id: number;         // 分類 id
    name: string;       // 分類名稱
    amount: number;     // 營業額
}

/** 一組尺寸的銷售件數（成人 / 童裝 / 某個子分類） */
export interface SizeGroup {
    key: string;                                // adult / kids / sub
    name: string;                               // 顯示名稱
    note: string;                               // 圖表下方的說明
    list: { size: string; qty: number }[];      // 每個尺寸賣幾件
}

/** GET /api/admin/mkt/sales/products */
export interface ProductSales {
    start: string;                          // 期間開始日
    end: string;                            // 期間結束日
    filter: {
        main: IdName | null;                // 選的第 1 層分類，沒選是 null
        sub: IdName | null;                 // 選的第 2 層分類，沒選是 null
    };
    kpi: {
        qty: number;                        // 銷售件數
        soldProducts: number;               // 有賣出的商品數
        onSaleProducts: number;             // 上架中的商品數
        slowProducts: number;               // 滯銷：上架中但一件都沒賣出
    };
    mainCategoryList: MainCategorySales[];  // 第 1 層分類佔比
    subCategoryList: SubCategorySales[];    // 第 2 層分類營業額
    color: {
        topList: { name: string; qty: number }[];  // 賣最多的幾個顏色
        otherCount: number;                 // 其他顏色有幾種
        otherQty: number;                   // 其他顏色共賣幾件
    };
    sizeGroupList: SizeGroup[];             // 尺寸分布
}

/** 熱銷 / 滯銷排行的一筆 */
export interface RankProduct {
    rank: number;       // 名次，從 1 開始
    id: number;         // 商品 id
    name: string;       // 商品名稱
    mainName: string;   // 第 1 層分類
    subName: string;    // 第 2 層分類
    price: number;      // 售價
    onSale: boolean;    // 是否特價中（有原價）
    imageUrl: string;   // 商品圖
    qty: number;        // 銷售件數
    amount: number;     // 營業額
    stock: number;      // 目前庫存
}

/** GET /api/admin/mkt/sales/products/rank（分頁格式跟 Spring 一樣） */
export interface ProductRankPage {
    content: RankProduct[];
    page: {
        number: number;         // 第幾頁，從 0 開始
        size: number;           // 每頁幾筆
        totalElements: number;  // 總筆數
        totalPages: number;     // 總頁數
    };
}

// ============================== 訂單結構（order_structure.py） ==============================

/** 依某個欄位分組的筆數，例如配送方式、付款方式、訂單狀態 */
export interface KeyNameCount {
    key: string;    // 後端 enum 值
    name: string;   // 中文
    count: number;  // 筆數
}

/** 配送天數的一個階段 */
export interface DeliverDays {
    name: string;               // 例如「宅配：出貨 → 送達」
    unit: string;               // 例如「已送達」
    avgDays: number | null;     // 平均天數，沒有資料時是 null
    count: number;              // 算進平均的筆數
}

/** 取消率的一列 */
export interface CancelRow {
    name: string;               // 付款方式
    reason: string;             // 取消原因
    orders: number;             // 訂單數
    cancelled: number;          // 取消筆數
    waiting: number;            // 還在等（可能被取消）的筆數
    cancelRate: number | null;  // 取消率 %
}

/** GET /api/admin/mkt/sales/orders */
export interface OrderStructure {
    start: string;                      // 期間開始日
    end: string;                        // 期間結束日
    filter: {
        shipping: KeyName | null;       // 選的配送方式，沒選是 null
    };
    kpi: {
        orders: number;                 // 訂單數
        cancelRate: number | null;      // 取消率 %
        avgShipDays: number | null;     // 平均出貨天數
        latePending: number;            // 超過期限還沒出貨的筆數
    };
    shippingList: KeyNameCount[];       // 配送方式分布
    paymentList: KeyNameCount[];        // 付款方式分布
    statusList: KeyNameCount[];         // 訂單狀態分布
    shipSpeedList: NameCount[];         // 出貨天數分布（當天、1 天……）
    deliverList: DeliverDays[];         // 配送天數
    cancelList: CancelRow[];            // 取消率
}

// ============================== 會員消費（member_customers.py） ==============================

/** 新客 / 回購客 */
export interface BuyerType {
    name: string;                   // 新客 / 回購客
    buyers: number;                 // 人數
    buyerPercent: number | null;    // 人數佔比 %
    amount: number;                 // 消費金額
    amountPercent: number | null;   // 金額佔比 %
    avgAmount: number | null;       // 平均每人消費
}

/** 依性別或年齡層分組 */
export interface BuyerGroup {
    key: string;                // 性別或年齡層代碼
    name: string;               // 中文
    buyers: number;             // 下單人數
    amount: number;             // 消費金額
    avgAmount: number | null;   // 平均每人消費
}

/** 消費排行的一位會員 */
export interface TopMember {
    id: number;                 // 會員 id
    name: string;               // 姓名（沒填是「（未填資料）」）
    gender: string | null;      // 性別中文，沒填是 null
    age: number | null;         // 年齡，沒填生日是 null
    isNew: boolean;             // 是否新客
    amount: number;             // 消費金額
    orderCount: number;         // 訂單數
}

/** GET /api/admin/mkt/sales/members */
export interface MemberCustomers {
    start: string;                  // 期間開始日
    end: string;                    // 期間結束日
    filter: {
        gender: KeyName | null;     // 選的性別，沒選是 null
        ageGroup: KeyName | null;   // 選的年齡層，沒選是 null
    };
    kpi: {
        buyers: number;             // 下單人數
        newBuyers: number;          // 新客
        returningBuyers: number;    // 回購客
        signups: number;            // 新註冊會員數
    };
    buyerTypeList: BuyerType[];     // 新客 / 回購客
    genderList: BuyerGroup[];       // 依性別
    ageGroupList: BuyerGroup[];     // 依年齡層
    topList: TopMember[];           // 消費排行
    signupList: {
        month: string;              // 月份 2026/10
        count: number;              // 註冊人數
        partial: boolean;           // 這個月還沒過完
    }[];
}

// ============================== 折價券成效（coupon_performance.py） ==============================

/** 一張券的成效 */
export interface CouponPerformanceRow {
    id: number;                     // 券 id
    code: string;                   // 券代碼
    title: string;                  // 券名稱
    type: string;                   // AMOUNT / PERCENT
    value: number;                  // 折多少元，或折幾 %
    minSubtotal: number;            // 低消
    autoTrigger: string | null;     // 自動發送時機，手動發的是 null
    isActive: boolean;              // 是否啟用
    issued: number;                 // 發出張數
    used: number;                   // 使用張數
    useRate: number | null;         // 使用率 %
    orders: number;                 // 用券訂單數
    revenue: number;                // 用券訂單營業額
    discount: number;               // 折扣總額
    avgDiscount: number | null;     // 平均每單折扣
}

/** 有用券 / 沒用券的訂單比較 */
export interface CouponCompareRow {
    name: string;                   // 有用券 / 沒用券
    orders: number;                 // 訂單數
    orderPercent: number | null;    // 訂單佔比 %
    revenue: number;                // 營業額
    avgDiscount: number | null;     // 平均每單折扣
    aov: number | null;             // 客單價
}

/** GET /api/admin/mkt/sales/coupons */
export interface CouponPerformance {
    start: string;                      // 期間開始日
    end: string;                        // 期間結束日
    coupon: {
        issued: number;                 // 發出張數
        used: number;                   // 使用張數
        usable: number;                 // 還能用的張數
        couponRevenue: number;          // 用券訂單營業額
        totalRevenue: number;           // 全部營業額
        discount: number;               // 折扣總額
        couponOrders: number;           // 用券訂單數
        avgDiscount: number | null;     // 平均每單折扣
    };
    couponList: CouponPerformanceRow[]; // 每張券的成效
    compareList: CouponCompareRow[];    // 有用券 / 沒用券比較
}
