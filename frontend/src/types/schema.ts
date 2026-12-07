import type { components } from './api';

/**
 * 後端 DTO 型別的捷徑（型別來源是自動產生的 api.d.ts，不要手改那個檔）。
 * 用法：type Result = Schema<'TempPasswordResponse'>;
 */
export type Schema<K extends keyof components['schemas']> = components['schemas'][K];
