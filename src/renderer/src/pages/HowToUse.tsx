import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { HelpCircle, FileText, Settings, PlayCircle, CheckCircle2, AlertCircle } from 'lucide-react'
import { motion } from 'framer-motion'

export default function HowToUse() {
  const steps = [
    {
      title: 'Prepare Your Data',
      icon: FileText,
      description: 'Create an Excel (.xlsx) or CSV file. Ensure you have a column containing the data you want to convert into codes (e.g., URLs, Serial Numbers, or Product IDs).',
      details: [
        'Supported formats: .xlsx, .csv',
        'First row should be the header (Column Names)',
        'No empty rows in between data'
      ]
    },
    {
      title: 'Import & Configure',
      icon: Settings,
      description: 'Go to "Bulk Export" and upload your file. Select the column that contains the data and choose between QR Code or Barcode.',
      details: [
        'Customize colors (Foreground/Background)',
        'Set dimensions (Size/Height)',
        'Enable Transparency if needed'
      ]
    },
    {
      title: 'Naming & Destination',
      icon: HelpCircle,
      description: 'Define how your files should be named and where they should be saved.',
      details: [
        'Use ${ColumnName} for dynamic naming',
        'Use {row} for sequential numbering',
        'Select an empty export folder for better organization'
      ]
    },
    {
      title: 'Generate',
      icon: PlayCircle,
      description: 'Click "Generate All" to start the process. Monitor the live progress indicator.',
      details: [
        'Do not close the app during processing',
        'Check for failures in the result summary',
        'View export history for past records'
      ]
    }
  ]

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">How to Use</h2>
        <p className="text-muted-foreground">Learn how to generate bulk codes efficiently.</p>
      </div>

      <div className="grid gap-6">
        {steps.map((step, i) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="overflow-hidden border-none bg-card/50 backdrop-blur-xl">
              <div className="flex flex-col md:flex-row">
                <div className="p-6 bg-primary/5 flex items-center justify-center md:w-48">
                  <div className="p-4 rounded-2xl bg-primary/10 text-primary">
                    <step.icon className="w-8 h-8" />
                  </div>
                </div>
                <div className="p-6 flex-1">
                  <CardHeader className="p-0 mb-2">
                    <div className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Step {i + 1}</div>
                    <CardTitle className="text-xl">{step.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 space-y-4">
                    <p className="text-muted-foreground">{step.description}</p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {step.details.map((detail, index) => (
                        <li key={index} className="flex items-center gap-2 text-sm text-foreground/80">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="border-dashed bg-accent/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-amber-500">
            <AlertCircle className="w-5 h-5" />
            Important Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2 text-muted-foreground">
          <p>• For high-quality prints, use a minimum size of 300px for QR codes.</p>
          <p>• Transparent backgrounds are great for design work but ensure the foreground color has high contrast against the material it's printed on.</p>
          <p>• Avoid using special characters (/, \, :, *, ?, ", &lt;, &gt;, |) in Filename Patterns as they are not allowed by Windows/macOS.</p>
        </CardContent>
      </Card>
    </div>
  )
}
