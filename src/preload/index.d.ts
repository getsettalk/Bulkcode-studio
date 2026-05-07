import { ElectronAPI } from '@electron-toolkit/preload'

export interface Api {
  db: {
    getHistory: () => Promise<any[]>
    addHistory: (item: any) => Promise<any>
    deleteHistory: (id: number) => Promise<any>
    clearHistory: () => Promise<any>
    getPresets: () => Promise<any[]>
    savePreset: (preset: any) => Promise<any>
    deletePreset: (id: number) => Promise<any>
    getSettings: () => Promise<any>
    updateSettings: (config: any) => Promise<any>
  }
  dialog: {
    openDirectory: () => Promise<string | undefined>
  }
  shell: {
    openPath: (path: string) => Promise<void>
    openExternal: (url: string) => Promise<void>
  }
  batch: {
    process: (data: any[], config: any) => Promise<{ success: number, failed: number }>
    onProgress: (callback: (data: { success: number, failed: number }) => void) => () => void
  }
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: Api
  }
}
