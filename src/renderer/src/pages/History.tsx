import { useAppStore } from '../store/useAppStore'
import { Card, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Trash2, FolderOpen, Search, History as HistoryIcon } from 'lucide-react'
import { Input } from '../components/ui/input'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function History() {
  const { history, fetchHistory } = useAppStore()
  const [search, setSearch] = useState('')

  const filteredHistory = history.filter(item => 
    item.fileName.toLowerCase().includes(search.toLowerCase()) ||
    item.exportFolder.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this log entry? This cannot be undone.')) {
      await window.api.db.deleteHistory(id)
      fetchHistory()
    }
  }

  const handleClearAll = async () => {
    if (confirm('Are you sure you want to clear all history? This will delete all records permanently.')) {
      await window.api.db.clearHistory()
      fetchHistory()
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Export History</h2>
          <p className="text-muted-foreground">Manage and review your past bulk generation logs.</p>
        </div>
        <Button variant="destructive" size="sm" onClick={handleClearAll} disabled={history.length === 0}>
          <Trash2 className="w-4 h-4 mr-2" />
          Clear All
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search history..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Source File</th>
                  <th className="text-left p-4 font-medium">Result</th>
                  <th className="text-left p-4 font-medium">Location</th>
                  <th className="text-right p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout">
                  {filteredHistory.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                          <HistoryIcon className="w-8 h-8 opacity-20" />
                          No history found
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredHistory.map((item) => (
                      <motion.tr 
                        key={item.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="border-b hover:bg-accent/5 transition-colors group"
                      >
                        <td className="p-4">
                          <div className="font-semibold text-primary">{item.fileName}</div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(item.createdAt).toLocaleString()} • {item.type}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-4">
                            <div>
                              <div className="text-[10px] text-muted-foreground uppercase">Success</div>
                              <div className="font-bold text-emerald-500">{item.successCount}</div>
                            </div>
                            <div>
                              <div className="text-[10px] text-muted-foreground uppercase">Failed</div>
                              <div className="font-bold text-rose-500">{item.failedCount}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 max-w-xs truncate text-muted-foreground italic">
                          {item.exportFolder}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8"
                              onClick={() => window.api.shell.openPath(item.exportFolder)}
                            >
                              <FolderOpen className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-rose-500 hover:text-rose-600"
                              onClick={() => handleDelete(item.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
