import { create } from 'zustand'

interface BatchState {
  isProcessing: boolean
  progress: number
  total: number
  success: number
  failed: number
  currentFileName: string | null
  importedData: any[] | null
  columns: string[]
  
  // Config for the current session
  sessionConfig: {
    type: 'QR' | 'BARCODE'
    dataColumn: string
    fileNamePattern: string
    exportFolder: string
    style: any
  } | null

  // Actions
  setImportedData: (data: any[], columns: string[], fileName: string) => void
  resetBatch: () => void
  startProcessing: (config: any) => void
  updateProgress: (success: number, failed: number) => void
  stopProcessing: () => void
}

export const useBatchStore = create<BatchState>((set) => ({
  isProcessing: false,
  progress: 0,
  total: 0,
  success: 0,
  failed: 0,
  currentFileName: null,
  importedData: null,
  columns: [],
  sessionConfig: null,

  setImportedData: (data, columns, fileName) => set({ 
    importedData: data, 
    columns, 
    total: data.length,
    currentFileName: fileName 
  }),
  
  resetBatch: () => set({ 
    isProcessing: false, 
    progress: 0, 
    success: 0, 
    failed: 0, 
    importedData: null, 
    columns: [],
    sessionConfig: null,
    currentFileName: null
  }),

  startProcessing: (config) => set({ 
    isProcessing: true, 
    sessionConfig: config,
    success: 0,
    failed: 0,
    progress: 0
  }),

  updateProgress: (success, failed) => set((state) => ({
    success,
    failed,
    progress: ((success + failed) / state.total) * 100
  })),

  stopProcessing: () => set({ isProcessing: false })
}))
