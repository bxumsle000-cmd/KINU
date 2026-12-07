import { api, errorMessage } from "../../js/api";
import { toast } from "../../js/toast";
import { useCount } from "../../component/store/CountProvider";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Breadcrumb from "../../component/store/product/Breadcrumb";
import SubCategories from "../../component/store/product/SubCategories";
import Filters from "../../component/store/product/Filters";
import ProductCard from "../../component/store/product/ProductCard";
import SortSelect from "../../component/store/product/SortSelect";
import Pagination from "../../component/common/Pagination";
import type { SelectedFilters } from "../../component/store/product/Filters";
import type { Schema } from "../../types/schema";

function Category(){
    const {code} = useParams();
    // 按愛心成功後通知 Header 更新數字
    const { refreshWishlist } = useCount();

    const [category, setCategory] = useState<Schema<'CategoryDetailResponse'> | null>(null);
    useEffect(() => {
        api<Schema<'CategoryDetailResponse'>>(`/api/categories/${code}`).then(setCategory);
    }, [code]);

    const [breadcrumb, setBreadcrumb] = useState<Schema<'BreadcrumbResponse'>[]>([]);
    useEffect(() => {
        api<Schema<'BreadcrumbResponse'>[]>(`/api/categories/${code}/breadcrumb`).then(setBreadcrumb);
    }, [code]);

    // 商品分頁資料；page 是分頁資訊，還沒載入時是 null
    const [products, setProducts] = useState<{ content: Schema<'ProductCardResponse'>[]; page: Schema<'PageMetadata'> | null }>({ content: [], page: null });

    const [filters, setFilters] = useState<Schema<'FilterOptionsResponse'>>({ colors: [], sizes: [] });
    useEffect(() => {
        api<Schema<'FilterOptionsResponse'>>(`/api/categories/${code}/filters`).then(setFilters);
    }, [code]);

    // 已收藏的商品 slug；進頁面抓一次就好，換頁、換篩選都不會變
    const [likedSet, setLikedSet] = useState(new Set<string>());
    useEffect(() => {
        api<Schema<'WishlistItemResponse'>[]>(`/api/wishlist`)
            .then(list => setLikedSet(new Set(list.map(item => item.slug))))
            .catch(() => {});   // 沒登入就當作都沒收藏
    }, []);

    // 按愛心：已收藏就取消，沒收藏就加入；後端成功才換愛心
    async function toggleLike(slug: string) {
        const liked = likedSet.has(slug);
        try {
            await api(`/api/wishlist/${slug}`, { method: liked ? 'DELETE' : 'POST' });
            const next = new Set(likedSet);   // 複製一份新的，React 才知道有變
            if (liked) {next.delete(slug);
            } else
            {next.add(slug);}
            setLikedSet(next);
            toast(liked ? '已取消收藏' : '已加入收藏');
            refreshWishlist();
        } catch (e) {
            toast(errorMessage(e), true);
        }
    }

    // 排序：值直接當 sort 參數送給後端，例如 price,asc
    const [sort, setSort] = useState("id,desc");
    // 頁數設定
    const [page, setPage] = useState(0)

    // 使用者選了哪些篩選條件；換分類時清空，避免帶著上一個分類的條件
    // 不用 useEffect 清：effect 在畫面畫完才跑，會先用舊條件打一次 API、價格框也會殘留舊值
    const EMPTY_SELECTED: SelectedFilters = { colors: [], sizes: [], minPrice: "", maxPrice: "" };
    const [selectedFilters, setSelectedFilters] = useState(EMPTY_SELECTED);
    const [selectedCode, setSelectedCode] = useState(code);
    if (selectedCode !== code) {
        setSelectedCode(code);
        setSelectedFilters(EMPTY_SELECTED);
        setPage(0)
    }

    // 換篩選條件時回到第 0 頁，避免停在條件改變後已經不存在的頁數
    function changeFilters(newFilters: SelectedFilters) {
        setSelectedFilters(newFilters);
        setPage(0);
    }

    function changeSort(newSort: string) {
        setSort(newSort);
        setPage(0);
    }

    useEffect(() => {
        const params = new URLSearchParams({ page: String(page), sort: sort });  // URLSearchParams 的值要是字串
        selectedFilters.colors.forEach((color) => params.append("colors", color));
        selectedFilters.sizes.forEach((size) => params.append("sizes", size));
        if (selectedFilters.minPrice !== "") params.append("minPrice", selectedFilters.minPrice);
        if (selectedFilters.maxPrice !== "") params.append("maxPrice", selectedFilters.maxPrice);

        // 條件連續變動時，只採用最後一次請求的結果
        let ignore = false;
        api<Schema<'PagedModelProductCardResponse'>>(`/api/categories/${code}/products?${params}`).then((data) => {
            if (!ignore) setProducts(data);
        });
        return () => { ignore = true; };
    }, [code, sort, selectedFilters,page]);



    if (!category) return <div className="flex-1 py-24 text-center text-[11px] tracking-[.06em] text-[#76716c]">載入中…</div>;

    return(
        <main className="px-[5.5%] pt-[38px] pb-[90px]
        max-[760px]:px-[4%] max-[760px]:pt-[26px] max-[760px]:pb-[70px]">
            {/* breadcrumb */}
            <Breadcrumb breadcrumb={breadcrumb} />
            {/* 標題區 */}
            <h1 className="mt-2.5 mb-1.5 text-[clamp(24px,3vw,34px)] font-medium tracking-[.08em]">{category.name}</h1>
            {/* 下一層分類 */}
            <SubCategories children={category.children} />
            {/* 篩選面板 */}
            <Filters key={code} filters={filters} selectedFilters={selectedFilters} setSelectedFilters={changeFilters} />
            {/* 排序 */}
            <SortSelect sort={sort} setSort={changeSort} />
            {/*商品*/}
            <div className="grid grid-cols-6 gap-x-5 gap-y-9
                            max-[1100px]:grid-cols-3 max-[760px]:grid-cols-2 max-[760px]:gap-x-3 max-[760px]:gap-y-[26px]">
                {products.content.map((product) => (
                    <ProductCard key={product.slug} product={product}
                                 liked={likedSet.has(product.slug)} toggleLike={toggleLike} />
                ))}
            </div>
            {/* 換頁 */}
            <Pagination page={page} totalPages={products.page?.totalPages} setPage={setPage} />
        </main>
    )
}

export default Category;