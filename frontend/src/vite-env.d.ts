/// <reference types="vite/client" />

/** .env 裡 VITE_ 開頭的環境變數（firebase.js 使用） */
interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string;      // Firebase API 金鑰
  readonly VITE_FIREBASE_AUTH_DOMAIN: string;  // Firebase 登入網域
  readonly VITE_FIREBASE_PROJECT_ID: string;   // Firebase 專案 ID
  readonly VITE_FIREBASE_APP_ID: string;       // Firebase App ID
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** plotly.js-dist-min 是 plotly.js 的打包版，沿用 @types/plotly.js 的型別 */
declare module 'plotly.js-dist-min' {
  import Plotly from 'plotly.js';
  export default Plotly;
}
