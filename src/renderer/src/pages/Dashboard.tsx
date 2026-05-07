import { useAppStore } from '../store/useAppStore'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { QrCode, Barcode, CheckCircle2, AlertCircle, Clock, FileUp } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Dashboard() {
  const { history, setActiveTab } = useAppStore()

  const stats = [
    {
      title: 'Total Generated',
      value: history.reduce((acc, curr) => acc + curr.successCount, 0),
      icon: CheckCircle2,
      color: 'text-emerald-500'
    },
    {
      title: 'Recent Batch',
      value: history[0]?.successCount || 0,
      icon: Clock,
      color: 'text-blue-500'
    },
    {
      title: 'Total Exports',
      value: history.length,
      icon: FileUp,
      color: 'text-purple-500'
    },
    {
      title: 'Failures',
      value: history.reduce((acc, curr) => acc + curr.failedCount, 0),
      icon: AlertCircle,
      color: 'text-rose-500'
    }
  ]

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">Overview of your code generation activity.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value.toLocaleString()}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <button 
              onClick={() => setActiveTab('import')}
              className="flex items-center gap-4 p-4 rounded-xl border hover:bg-accent transition-colors text-left"
            >
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <div className="font-semibold">New Bulk QR Export</div>
                <div className="text-sm text-muted-foreground">Generate codes from CSV/Excel</div>
              </div>
            </button>
            <button 
              onClick={() => setActiveTab('import')}
              className="flex items-center gap-4 p-4 rounded-xl border hover:bg-accent transition-colors text-left"
            >
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Barcode className="w-6 h-6" />
              </div>
              <div>
                <div className="font-semibold">New Bulk Barcode Export</div>
                <div className="text-sm text-muted-foreground">Multiple formats supported</div>
              </div>
            </button>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent History</CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <div className="text-sm text-muted-foreground py-4 text-center">No recent activity</div>
            ) : (
              <div className="space-y-4">
                {history.slice(0, 5).map((item) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">{item.fileName}</div>
                      <div className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div className="text-sm font-semibold">{item.successCount} items</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
