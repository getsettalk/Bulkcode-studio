import { useState, useEffect } from 'react'
import { FileUp, QrCode, Barcode, Trash2, FolderOpen, ChevronRight, Check, Info } from 'lucide-react'
import { parseExcelFile } from '../lib/excel'
import { useBatchStore } from '../store/useBatchStore'
import { useAppStore } from '../store/useAppStore'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Progress } from '../components/ui/progress'
import { motion, AnimatePresence } from 'framer-motion'

export default function BulkExport() {
  const { 
    importedData, 
    columns, 
    setImportedData, 
    isProcessing, 
    progress, 
    success, 
    failed, 
    total,
    currentFileName,
    startProcessing,
    updateProgress,
    stopProcessing,
    resetBatch
  } = useBatchStore()

  const { settings, addHistory } = useAppStore()

  const [type, setType] = useState<'QR' | 'BARCODE'>('QR')
  const [dataColumn, setDataColumn] = useState('')
  const [fileNamePattern, setFileNamePattern] = useState('${row}')
  const [exportFolder, setExportFolder] = useState('')
  
  // Style State
  const [fgColor, setFgColor] = useState('#000000')
  const [bgColor, setBgColor] = useState('#ffffff')
  const [transparent, setTransparent] = useState(false)
  const [qrSize, setQrSize] = useState(300)
  const [qrPadding, setQrPadding] = useState(4)
  const [bcHeight, setBcHeight] = useState(10)

  useEffect(() => {
    if (settings?.defaultExportFolder) {
      setExportFolder(settings.defaultExportFolder)
    }
  }, [settings])

  // Update filename pattern automatically when data column changes
  useEffect(() => {
    if (dataColumn) {
      setFileNamePattern(`\${${dataColumn}}`)
    }
  }, [dataColumn])

  useEffect(() => {
    const unsub = window.api.batch.onProgress((data) => {
      updateProgress(data.success, data.failed)
    })
    return () => unsub()
  }, [])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      try {
        const { data, columns } = await parseExcelFile(file)
        setImportedData(data, columns, file.name)
        if (columns.length > 0) setDataColumn(columns[0])
      } catch (err) {
        console.error('Failed to parse file:', err)
      }
    }
  }

  const handleSelectFolder = async () => {
    const folder = await window.api.dialog.openDirectory()
    if (folder) setExportFolder(folder)
  }

  const handleStart = async () => {
    if (!importedData || !dataColumn || !exportFolder) return

    const summary = `
Current Settings:
- Total Items: ${total}
- Format: ${type}
- Data Column: ${dataColumn}
- Filename Pattern: ${fileNamePattern}
- Transparent Background: ${transparent ? 'Yes' : 'No'}
- Foreground Color: ${fgColor}
${!transparent ? `- Background Color: ${bgColor}` : ''}
- ${type === 'QR' ? `Size: ${qrSize}px, Padding: ${qrPadding}` : `Height: ${bcHeight}`}

Are you sure you want to proceed?
    `

    if (!confirm(summary)) return

    const config = {
      type,
      dataColumn,
      fileNamePattern,
      exportFolder,
      style: type === 'QR' ? {
        width: qrSize,
        padding: qrPadding,
        foregroundColor: fgColor,
        backgroundColor: bgColor,
        transparent
      } : {
        height: bcHeight,
        scale: 3,
        includeText: true,
        foregroundColor: fgColor,
        backgroundColor: bgColor,
        transparent
      }
    }

    startProcessing(config)
    const result = await window.api.batch.process(importedData, config)
    stopProcessing()
    
    addHistory({
      fileName: currentFileName || 'Bulk Export',
      rowCount: total,
      successCount: result.success,
      failedCount: result.failed,
      exportFolder,
      type,
      settings: config
    })

    alert(`Successfully generated ${result.success} files! ${result.failed > 0 ? `${result.failed} files failed.` : ''}`)
  }

  const handleReset = () => {
    if (confirm('Are you sure you want to discard this data and start over?')) {
      resetBatch()
    }
  }

  const showNamingGuide = () => {
    alert(`
Filename Naming Guide:
----------------------
\${column_name} : Uses data from a specific column (e.g. \${Name}).
{row} : Sequential number (1, 2, 3...) based on the row position.
{timestamp} : Current unique time code.

Example: QR_\${Name}_{row} -> QR_John_1.png
    `)
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Bulk Export</h2>
          <p className="text-muted-foreground">Professional batch code generation system.</p>
        </div>
        {currentFileName && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20">
            <Check className="w-4 h-4" />
            <span className="text-sm font-semibold">{currentFileName}</span>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!importedData ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <Card className="border-dashed border-2 bg-accent/5 hover:bg-accent/10 transition-all group cursor-pointer overflow-hidden relative">
              <input
                type="file"
                accept=".xlsx,.csv"
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                onChange={handleFileUpload}
              />
              <CardContent className="flex flex-col items-center justify-center py-24 space-y-6">
                <div className="p-6 rounded-3xl bg-primary/10 text-primary group-hover:scale-110 transition-transform duration-500">
                  <FileUp className="w-12 h-12" />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-2xl font-bold tracking-tight">Import your dataset</h3>
                  <p className="text-muted-foreground max-w-xs mx-auto">
                    Drag and drop your Excel or CSV file here, or click to browse.
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-8 lg:grid-cols-12"
          >
            {/* Left: Configuration */}
            <div className="lg:col-span-8 space-y-6">
              <Card className="shadow-lg border-none bg-card/50 backdrop-blur-xl">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">Configuration</CardTitle>
                  <CardDescription>Configure your generation parameters.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  {/* Data Mapping Section */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                      <div className="w-1 h-4 bg-primary rounded-full" />
                      Data Mapping
                    </h4>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Code Type</Label>
                        <Select value={type} onValueChange={(v: any) => setType(v)}>
                          <SelectTrigger className="bg-background/50">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="QR">QR Code</SelectItem>
                            <SelectItem value="BARCODE">Barcode</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Data Column</Label>
                        <Select value={dataColumn} onValueChange={setDataColumn}>
                          <SelectTrigger className="bg-background/50">
                            <SelectValue placeholder="Select column" />
                          </SelectTrigger>
                          <SelectContent>
                            {columns.map(col => (
                              <SelectItem key={col} value={col}>{col}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Visual Style Section */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                      <div className="w-1 h-4 bg-primary rounded-full" />
                      Visual Style
                    </h4>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Foreground Color</Label>
                        <div className="flex gap-2">
                          <Input 
                            type="color" 
                            value={fgColor} 
                            onChange={(e) => setFgColor(e.target.value)}
                            className="w-12 h-9 p-1 bg-background/50"
                          />
                          <Input 
                            value={fgColor} 
                            onChange={(e) => setFgColor(e.target.value)}
                            className="bg-background/50 font-mono text-xs uppercase"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold">Background</Label>
                          <div className="flex items-center gap-2">
                            <Label htmlFor="transparent" className="text-[10px] text-muted-foreground">Transparent</Label>
                            <input 
                              id="transparent"
                              type="checkbox" 
                              checked={transparent}
                              onChange={(e) => setTransparent(e.target.checked)}
                              className="h-3 w-3"
                            />
                          </div>
                        </div>
                        <div className={`flex gap-2 transition-opacity duration-300 ${transparent ? 'opacity-30 pointer-events-none' : ''}`}>
                          <Input 
                            type="color" 
                            value={bgColor} 
                            onChange={(e) => setBgColor(e.target.value)}
                            className="w-12 h-9 p-1 bg-background/50"
                          />
                          <Input 
                            value={bgColor} 
                            onChange={(e) => setBgColor(e.target.value)}
                            className="bg-background/50 font-mono text-xs uppercase"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold">
                          {type === 'QR' ? 'QR Size (px)' : 'Barcode Height'}
                        </Label>
                        <Input 
                          type="number" 
                          value={type === 'QR' ? qrSize : bcHeight}
                          onChange={(e) => type === 'QR' ? setQrSize(Number(e.target.value)) : setBcHeight(Number(e.target.value))}
                          className="bg-background/50"
                        />
                      </div>
                      {type === 'QR' && (
                        <div className="space-y-2">
                          <Label className="text-xs font-bold">QR Padding (Margin)</Label>
                          <Input 
                            type="number" 
                            value={qrPadding}
                            onChange={(e) => setQrPadding(Number(e.target.value))}
                            className="bg-background/50"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Output Section */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                      <div className="w-1 h-4 bg-primary rounded-full" />
                      Output Settings
                    </h4>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label className="text-xs font-bold">Filename Pattern</Label>
                          <button onClick={showNamingGuide} className="text-primary hover:text-primary/80 transition-colors">
                            <Info className="w-3 h-3" />
                          </button>
                        </div>
                        <Input 
                          value={fileNamePattern} 
                          onChange={(e) => setFileNamePattern(e.target.value)}
                          placeholder="e.g. ${product_id}_QR"
                          className="bg-background/50"
                        />
                        <div className="flex flex-wrap gap-2 pt-1">
                          {columns.slice(0, 3).map(col => (
                            <button 
                              key={col}
                              onClick={() => setFileNamePattern(p => p + `\${${col}}`)}
                              className="text-[10px] bg-accent px-2 py-0.5 rounded hover:bg-accent/80 transition-colors"
                            >
                              + {col}
                            </button>
                          ))}
                          <button 
                            onClick={() => setFileNamePattern(p => p + '{row}')}
                            className="text-[10px] bg-accent px-2 py-0.5 rounded hover:bg-accent/80 transition-colors"
                          >
                            + row
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Export Folder</Label>
                        <div className="flex gap-2">
                          <Input value={exportFolder} readOnly placeholder="Select a folder..." className="bg-background/50" />
                          <Button variant="outline" size="icon" onClick={handleSelectFolder}>
                            <FolderOpen className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Progress Overlay */}
              {isProcessing && (
                <Card className="border-none bg-primary/10 backdrop-blur-md">
                  <CardContent className="py-8 space-y-6">
                    <div className="flex justify-between items-end">
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold">Generating codes...</h3>
                        <p className="text-xs text-muted-foreground">Please do not close the application.</p>
                      </div>
                      <div className="text-3xl font-black">{Math.round(progress)}%</div>
                    </div>
                    <Progress value={progress} className="h-3" />
                    <div className="grid grid-cols-3 gap-6 pt-2">
                      <div className="p-4 rounded-2xl bg-background/50 border">
                        <div className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Success</div>
                        <div className="text-2xl font-black text-emerald-500">{success}</div>
                      </div>
                      <div className="p-4 rounded-2xl bg-background/50 border">
                        <div className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Failed</div>
                        <div className="text-2xl font-black text-rose-500">{failed}</div>
                      </div>
                      <div className="p-4 rounded-2xl bg-background/50 border">
                        <div className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Total</div>
                        <div className="text-2xl font-black">{total}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right: Summary & Preview */}
            <div className="lg:col-span-4 space-y-6">
              <Card className="shadow-lg border-none bg-secondary text-secondary-foreground overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-lg">Ready to Process</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span className="opacity-70">Batch Size</span>
                      <span className="font-bold text-lg">{total.toLocaleString()} rows</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="opacity-70">Format</span>
                      <span className="font-bold">{type}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-3 pt-4">
                    <Button 
                      className="w-full bg-primary text-primary-foreground hover:opacity-90 font-bold h-12 shadow-xl" 
                      onClick={handleStart} 
                      disabled={isProcessing || !dataColumn || !exportFolder}
                    >
                      {isProcessing ? 'Processing...' : 'Generate All'}
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="w-full hover:bg-accent hover:text-accent-foreground text-xs h-10 text-muted-foreground" 
                      onClick={handleReset}
                      disabled={isProcessing}
                    >
                      <Trash2 className="w-3 h-3 mr-2" />
                      Discard and Start Over
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-none">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Style Preview</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center p-8 bg-accent/20 rounded-2xl mx-6 mb-6">
                  <div 
                    className="p-4 rounded-xl shadow-2xl transition-all duration-500 overflow-hidden"
                    style={{ 
                      backgroundColor: transparent ? 'transparent' : bgColor,
                      border: transparent ? '2px dashed hsl(var(--muted-foreground))' : 'none',
                      width: 'fit-content'
                    }}
                  >
                    {type === 'QR' ? (
                      <QrCode className="w-32 h-32 transition-all" style={{ color: fgColor, margin: qrPadding }} />
                    ) : (
                      <Barcode className="w-32 h-32 transition-all" style={{ color: fgColor }} />
                    )}
                  </div>
                  <p className="mt-6 text-[10px] text-muted-foreground font-medium uppercase tracking-widest italic text-center">
                    {transparent ? 'Transparent Preview' : 'Live Dynamic Preview'}
                    <br />
                    <span className="text-[8px] opacity-50 mt-1 block">Reflects Padding & Color instantly</span>
                  </p>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
