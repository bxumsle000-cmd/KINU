/**
 * 讀表單欄位的文字。
 * FormData.get() 的型別是 string | File | null（檔案欄位會是 File、沒有這個欄位是 null），
 * 文字欄位用這個讀，沒有值就回空字串。
 */
export function formText(formData: FormData, name: string): string {
    const value = formData.get(name);
    return typeof value === 'string' ? value : '';
}
