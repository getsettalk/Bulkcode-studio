import { create } from 'zustand'

interface AppState {
  settings: any
  presets: any[]
  history: any[]
  activeTab: string
  
  // Actions
  setActiveTab: (tab: string) => void
  fetchSettings: () => Promise<void>
  updateSettings: (config: any) => Promise<void>
  fetchPresets: () => Promise<void>
  savePreset: (preset: any) => Promise<void>
  deletePreset: (id: number) => Promise<void>
  fetchHistory: () => Promise<void>
  addHistory: (item: any) => Promise<void>
}

export const useAppStore = create<AppState>((set) => ({
  settings: null,
  presets: [],
  history: [],
  activeTab: 'dashboard',

  setActiveTab: (tab) => set({ activeTab: tab }),

  fetchSettings: async () => {
    const settings = await window.api.db.getSettings()
    set({ settings })
  },
  
  updateSettings: async (config) => {
    await window.api.db.updateSettings(config)
    set({ settings: config })
  },

  fetchPresets: async () => {
    const presets = await window.api.db.getPresets()
    set({ presets })
  },

  savePreset: async (preset) => {
    await window.api.db.savePreset(preset)
    const presets = await window.api.db.getPresets()
    set({ presets })
  },

  deletePreset: async (id) => {
    await window.api.db.deletePreset(id)
    const presets = await window.api.db.getPresets()
    set({ presets })
  },

  fetchHistory: async () => {
    const history = await window.api.db.getHistory()
    set({ history })
  },

  addHistory: async (item) => {
    await window.api.db.addHistory(item)
    const history = await window.api.db.getHistory()
    set({ history })
  }
}))
