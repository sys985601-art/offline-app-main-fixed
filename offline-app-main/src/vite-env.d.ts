/// <reference types="vite/client" />

declare module '@tauri-apps/plugin-sql' {
  export interface Database {
    execute(query: string, bindValues?: unknown[]): Promise<void>;
    select<T>(query: string, bindValues?: unknown[]): Promise<T>;
  }

  export default class {
    static load(path: string): Promise<Database>;
  }
}
