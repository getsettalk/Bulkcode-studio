import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync } from 'fs'

const isDev = !app.isPackaged
const dbPath = isDev 
  ? join(process.cwd(), 'bulkcode.db')
  : join(app.getPath('userData'), 'bulkcode.db')

if (!isDev && !existsSync(app.getPath('userData'))) {
  mkdirSync(app.getPath('userData'), { recursive: true })
}

const db = new Database(dbPath)
db.pragma('journal_mode = WAL')

// Initialize Tables
export function initDb() {
  // History Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fileName TEXT,
      rowCount INTEGER,
      successCount INTEGER,
      failedCount INTEGER,
      exportFolder TEXT,
      type TEXT, -- QR or BARCODE
      settings JSON,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Presets Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS presets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      type TEXT, -- QR or BARCODE
      config JSON,
      isDefault INTEGER DEFAULT 0,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Settings Table (Single row for global settings)
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      config JSON,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Insert default settings if not exists
  const hasSettings = db.prepare('SELECT id FROM settings WHERE id = 1').get()
  if (!hasSettings) {
    db.prepare('INSERT INTO settings (id, config) VALUES (1, ?)').run(
      JSON.stringify({
        defaultExportFolder: app.getPath('downloads'),
        theme: 'system',
        autoOverwrite: false,
        performanceMode: false
      })
    )
  }
}

export const dbService = {
  // History
  getHistory: () => db.prepare('SELECT * FROM history ORDER BY createdAt DESC').all(),
  addHistory: (item: any) => {
    const stmt = db.prepare(`
      INSERT INTO history (fileName, rowCount, successCount, failedCount, exportFolder, type, settings)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    return stmt.run(
      item.fileName,
      item.rowCount,
      item.successCount,
      item.failedCount,
      item.exportFolder,
      item.type,
      JSON.stringify(item.settings)
    )
  },
  deleteHistory: (id: number) => db.prepare('DELETE FROM history WHERE id = ?').run(id),
  clearHistory: () => db.prepare('DELETE FROM history').run(),

  // Presets
  getPresets: () => db.prepare('SELECT * FROM presets ORDER BY updatedAt DESC').all(),
  savePreset: (preset: any) => {
    const stmt = db.prepare(`
      INSERT INTO presets (name, type, config, isDefault)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(name) DO UPDATE SET
        type = excluded.type,
        config = excluded.config,
        isDefault = excluded.isDefault,
        updatedAt = CURRENT_TIMESTAMP
    `)
    return stmt.run(preset.name, preset.type, JSON.stringify(preset.config), preset.isDefault ? 1 : 0)
  },
  deletePreset: (id: number) => db.prepare('DELETE FROM presets WHERE id = ?').run(id),

  // Settings
  getSettings: () => {
    const row = db.prepare('SELECT config FROM settings WHERE id = 1').get() as any
    return row ? JSON.parse(row.config) : null
  },
  updateSettings: (config: any) => {
    return db.prepare('UPDATE settings SET config = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = 1').run(
      JSON.stringify(config)
    )
  }
}
