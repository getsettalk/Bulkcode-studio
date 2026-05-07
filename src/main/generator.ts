import bwipjs from 'bwip-js'
import QRCode from 'qrcode'
import { join } from 'path'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'

export interface GenConfig {
  type: 'QR' | 'BARCODE'
  barcodeType?: string
  style: any
  dataColumn: string
  fileNamePattern: string
  exportFolder: string
}

export async function generateCode(data: string, config: GenConfig): Promise<Buffer> {
  if (config.type === 'QR') {
    return await QRCode.toBuffer(data, {
      errorCorrectionLevel: config.style.errorCorrectionLevel || 'M',
      margin: config.style.padding !== undefined ? config.style.padding : 4,
      width: config.style.width || 300,
      color: {
        dark: config.style.foregroundColor || '#000000',
        light: config.style.transparent ? '#00000000' : (config.style.backgroundColor || '#ffffff')
      }
    })
  } else {
    // Barcode via bwip-js
    const bwipOptions: any = {
      bcid: config.barcodeType || 'code128',
      text: data,
      scale: config.style.scale || 3,
      height: config.style.height || 10,
      includetext: config.style.includeText ?? true,
      textxalign: 'center',
      barcolor: (config.style.foregroundColor || '#000000').replace('#', '')
    }

    if (config.style.transparent) {
      // bwip-js handles transparency by omitting backgroundcolor
    } else {
      bwipOptions.backgroundcolor = (config.style.backgroundColor || '#ffffff').replace('#', '')
    }

    return await bwipjs.toBuffer(bwipOptions)
  }
}

export async function processBatch(
  data: any[],
  config: GenConfig,
  onProgress: (success: number, failed: number) => void
) {
  let success = 0
  let failed = 0

  // Create a subfolder with software name and timestamp
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  const jobFolderName = `BulkCode_Export_${timestamp}`
  const finalExportPath = join(config.exportFolder, jobFolderName)

  if (!existsSync(finalExportPath)) {
    await mkdir(finalExportPath, { recursive: true })
  }

  for (let i = 0; i < data.length; i++) {
    const row = data[i]
    const value = row[config.dataColumn]
    
    if (!value) {
      failed++
      onProgress(success, failed)
      continue
    }

    try {
      const buffer = await generateCode(String(value), config)
      const fileName = parseFileName(config.fileNamePattern, row, i)
      const extension = 'png'
      const filePath = join(finalExportPath, `${fileName}.${extension}`)
      
      await writeFile(filePath, buffer)
      success++
    } catch (error) {
      console.error(`Failed to generate for row ${i}:`, error)
      failed++
    }
    
    onProgress(success, failed)
  }

  return { success, failed }
}

function parseFileName(pattern: string, row: any, index: number): string {
  let name = pattern
  
  // Replace ${column} with row data
  const matches = pattern.match(/\${(.*?)}/g)
  if (matches) {
    matches.forEach((match) => {
      const col = match.slice(2, -1)
      name = name.replace(match, String(row[col] || ''))
    })
  }

  // Replace {row} with index
  name = name.replace(/{row}/g, String(index + 1))
  
  // Replace {timestamp}
  name = name.replace(/{timestamp}/g, String(Date.now()))

  // Sanitize filename
  return name.replace(/[<>:"/\\|?*]/g, '_').trim() || `code_${index + 1}`
}
