import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  db: {
    getHistory: () => ipcRenderer.invoke('db:getHistory'),
    addHistory: (item: any) => ipcRenderer.invoke('db:addHistory', item),
    deleteHistory: (id: number) => ipcRenderer.invoke('db:deleteHistory', id),
    clearHistory: () => ipcRenderer.invoke('db:clearHistory'),
    
    getPresets: () => ipcRenderer.invoke('db:getPresets'),
    savePreset: (preset: any) => ipcRenderer.invoke('db:savePreset', preset),
    deletePreset: (id: number) => ipcRenderer.invoke('db:deletePreset', id),
    
    getSettings: () => ipcRenderer.invoke('db:getSettings'),
    updateSettings: (config: any) => ipcRenderer.invoke('db:updateSettings', config)
  },
  dialog: {
    openDirectory: () => ipcRenderer.invoke('dialog:openDirectory')
  },
  shell: {
    openPath: (path: string) => ipcRenderer.invoke('shell:openPath', path),
    openExternal: (url: string) => ipcRenderer.invoke('shell:openExternal', url)
  },
  batch: {
    process: (data: any[], config: any) => ipcRenderer.invoke('batch:process', { data, config }),
    onProgress: (callback: (data: { success: number, failed: number }) => void) => {
      const listener = (_event: any, data: any) => callback(data)
      ipcRenderer.on('batch:progress', listener)
      return () => ipcRenderer.removeListener('batch:progress', listener)
    }
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore
  window.electron = electronAPI
  // @ts-ignore
  window.api = api
}
