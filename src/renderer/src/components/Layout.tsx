import { ReactNode } from 'react'
import { LayoutDashboard, FileUp, Settings, History, Heart, ExternalLink, Share2, HelpCircle } from 'lucide-react'
import { cn } from '../lib/utils'
import { TooltipProvider } from './ui/tooltip'
import logo from '../assets/logo.png'

interface LayoutProps {
  children: ReactNode
  activeTab: string
  setActiveTab: (tab: string) => void
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'import', label: 'Bulk Export', icon: FileUp },
  { id: 'history', label: 'History', icon: History },
  { id: 'how-to-use', label: 'How to Use', icon: HelpCircle },
  { id: 'settings', label: 'Settings', icon: Settings }
]

export default function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  return (
    <TooltipProvider>
      <div className="flex h-screen bg-background text-foreground overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 border-r bg-card flex flex-col">
          <div className="p-6 border-b flex items-center gap-3">
            <img src={logo} alt="BulkCode Studio" className="w-10 h-10 object-contain" />
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              BulkCode
            </h1>
          </div>


          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  activeTab === item.id 
                    ? "bg-primary text-primary-foreground" 
                    : "hover:bg-accent text-muted-foreground hover:text-accent-foreground"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t space-y-3">
            <button
              onClick={() => window.api.shell.openExternal('https://github.com/getsettalk/Bulkcode-studio')}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-accent text-muted-foreground hover:text-accent-foreground border border-dashed"
            >
              <Share2 className="w-4 h-4" />
              Share Software
            </button>
            <div className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground/50 px-3">
              Version 1.0.0
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto relative">
          <div className="container pt-8 pb-2 max-w-5xl flex flex-col min-h-full">
            <div className="flex-1">
              {children}
            </div>

            {/* Global Footer */}
            <footer className="mt-4 pt-2 border-t text-center">
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <span>Made with</span>
                  <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
                  <span>In India</span>
                  <span className="mx-1">•</span>
                  <a 
                    href="#" 
                    className="flex items-center gap-1 text-primary hover:underline group"
                    onClick={(e) => {
                      e.preventDefault()
                      window.api.shell.openExternal('https://github.com/getsettalk/Bulkcode-studio')
                    }}
                  >
                    @getsettalk
                    <ExternalLink className="w-2 h-2" />
                  </a>
                </div>
                <div className="text-[10px] text-muted-foreground opacity-50">
                  {today}
                </div>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </TooltipProvider>
  )
}
