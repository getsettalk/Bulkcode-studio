import { useEffect } from 'react'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import BulkExport from './pages/BulkExport'
import History from './pages/History'
import Settings from './pages/Settings'
import HowToUse from './pages/HowToUse'
import { useAppStore } from './store/useAppStore'

export default function App() {
  const { fetchSettings, fetchHistory, activeTab, setActiveTab, settings } = useAppStore()

  useEffect(() => {
    fetchSettings()
    fetchHistory()
  }, [])

  // Theme Handling
  useEffect(() => {
    if (settings?.theme) {
      const root = window.document.documentElement
      root.classList.remove('light', 'dark')

      if (settings.theme === 'system') {
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
        root.classList.add(systemTheme)
      } else {
        root.classList.add(settings.theme)
      }
    }
  }, [settings?.theme])

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />
      case 'import':
        return <BulkExport />
      case 'history':
        return <History />
      case 'how-to-use':
        return <HowToUse />
      case 'settings':
        return <Settings />
      default:
        return <Dashboard />
    }
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  )
}
