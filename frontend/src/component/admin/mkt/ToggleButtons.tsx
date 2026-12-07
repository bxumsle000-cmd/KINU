/**
 * 一排切換按鈕（期間、排行依據、尺寸組別…都用這個），選中的反黑
 * optionList：[{ key, name }]；currentKey：目前選的 key；onChange：點按鈕時呼叫，傳入 key
 */
/** K 是 key 的型別：一般是 string，也可以是 'amount' | 'buyers' 這種固定幾個值 */
interface ToggleButtonsProps<K extends string> {
    optionList: { key: K; name: string }[];   // 按鈕清單
    currentKey: K;                            // 目前選的 key
    onChange: (key: K) => void;               // 點按鈕，傳入 key
}

function ToggleButtons<K extends string>({ optionList, currentKey, onChange }: ToggleButtonsProps<K>) {
    return (
        <div className="flex flex-wrap border border-line bg-white">
            {optionList.map(option => (
                <button key={option.key} type="button" onClick={() => onChange(option.key)}
                        className={'px-4 py-2 text-[12px] tracking-[.06em] '
                            + (option.key === currentKey ? 'bg-black text-white' : 'text-muted hover:text-[#111]')}>
                    {option.name}
                </button>
            ))}
        </div>
    )
}

export default ToggleButtons;
