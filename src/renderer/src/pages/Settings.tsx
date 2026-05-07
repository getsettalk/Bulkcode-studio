import { useAppStore } from '../store/useAppStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { FolderOpen, Moon, Sun, Monitor, Save, RotateCcw } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { useState, useEffect } from 'react'

export default function Settings() {
  const { settings, updateSettings } = useAppStore()
  const [localSettings, setLocalSettings] = useState<any>(null)

  useEffect(() => {
    if (settings) {
      setLocalSettings({ ...settings })
    }
  }, [settings])

  const handleSelectFolder = async () => {
    const folder = await window.api.dialog.openDirectory()
    if (folder) {
      setLocalSettings({ ...localSettings, defaultExportFolder: folder })
    }
  }

  const handleSave = async () => {
    await updateSettings(localSettings)
    alert('Settings saved successfully!')
  }

  if (!localSettings) return null

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">Manage your global application preferences.</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
            <CardDescription>Configure the basic behavior of the application.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Default Export Folder</Label>
              <div className="flex gap-2">
                <Input value={localSettings.defaultExportFolder} readOnly />
                <Button variant="outline" size="icon" onClick={handleSelectFolder}>
                  <FolderOpen className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Generated images will be saved here by default.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Appearance</Label>
              <Select 
                value={localSettings.theme} 
                onValueChange={(v) => setLocalSettings({ ...localSettings, theme: v })}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">
                    <div className="flex items-center gap-2">
                      <Sun className="w-4 h-4" /> Light
                    </div>
                  </SelectItem>
                  <SelectItem value="dark">
                    <div className="flex items-center gap-2">
                      <Moon className="w-4 h-4" /> Dark
                    </div>
                  </SelectItem>
                  <SelectItem value="system">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4" /> System
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance & Output</CardTitle>
            <CardDescription>Fine-tune the generation engine.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Auto-Overwrite</Label>
                <p className="text-xs text-muted-foreground">
                  Automatically overwrite existing files with the same name.
                </p>
              </div>
              <input 
                type="checkbox" 
                className="h-4 w-4 rounded border-gray-300"
                checked={localSettings.autoOverwrite}
                onChange={(e) => setLocalSettings({ ...localSettings, autoOverwrite: e.target.checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Performance Mode</Label>
                <p className="text-xs text-muted-foreground">
                  Optimize for speed on large datasets (may use more memory).
                </p>
              </div>
              <input 
                type="checkbox" 
                className="h-4 w-4 rounded border-gray-300"
                checked={localSettings.performanceMode}
                onChange={(e) => setLocalSettings({ ...localSettings, performanceMode: e.target.checked })}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button variant="outline" onClick={() => setLocalSettings({ ...settings })}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  )
}
