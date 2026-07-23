'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Download, FileSpreadsheet, Table, Cloud, Loader2, Check } from 'lucide-react'
import { toast } from 'sonner'

type ExportFormat = 'csv' | 'xlsx' | 'gsheets'

export default function ExportPage() {
  const [format, setFormat] = useState<ExportFormat>('csv')
  const [isExporting, setIsExporting] = useState(false)
  const [exportUrl, setExportUrl] = useState<string | null>(null)

  const handleExport = async () => {
    setIsExporting(true)
    setExportUrl(null)

    try {
      // Simulate export (replace with real API call)
      await new Promise(resolve => setTimeout(resolve, 2000))

      if (format === 'gsheets') {
        setExportUrl('https://docs.google.com/spreadsheets/d/example')
        toast.success('Synced to Google Sheets!')
      } else {
        // In production, this would be a download URL from the API
        setExportUrl(`/api/export?format=${format}`)
        toast.success(`Export ready!`, {
          description: `Download your ${format.toUpperCase()} file`
        })
      }
    } catch (error) {
      toast.error('Export failed')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#09090b]">
      {/* Header */}
      <header className="border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl">🦋</span>
            <span className="font-semibold">Art Vault</span>
          </Link>
          <nav className="flex gap-6 text-sm">
            <Link href="/upload" className="text-zinc-400 hover:text-white">Upload</Link>
            <Link href="/catalog" className="text-zinc-400 hover:text-white">Catalog</Link>
            <Link href="/export" className="text-[#c9a227]">Export</Link>
          </nav>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Export Catalog</h1>
        <p className="text-zinc-400 mb-8">
          Download your entire catalog as a spreadsheet or sync to Google Sheets.
        </p>

        {/* Format selection */}
        <div className="space-y-4 mb-8">
          <FormatOption
            format="csv"
            selected={format === 'csv'}
            onSelect={() => setFormat('csv')}
            icon={<Table className="w-6 h-6" />}
            title="CSV"
            description="Universal format, works everywhere"
          />
          <FormatOption
            format="xlsx"
            selected={format === 'xlsx'}
            onSelect={() => setFormat('xlsx')}
            icon={<FileSpreadsheet className="w-6 h-6" />}
            title="Excel (XLSX)"
            description="Formatted workbook with colors and filters"
          />
          <FormatOption
            format="gsheets"
            selected={format === 'gsheets'}
            onSelect={() => setFormat('gsheets')}
            icon={<Cloud className="w-6 h-6" />}
            title="Google Sheets"
            description="Sync directly to your Google account"
          />
        </div>

        {/* What's included */}
        <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800 mb-8">
          <h2 className="font-semibold mb-4">What's included</h2>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-400" />
              Work ID, title, status
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-400" />
              Dimensions, megapixels, aspect ratio
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-400" />
              Print-ready sizes at 300 DPI
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-400" />
              Dominant colors, tags, classification
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-400" />
              AI suggestion source & confidence
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-400" />
              Storage links to archived files
            </li>
          </ul>
        </div>

        {/* Export button */}
        <button
          onClick={handleExport}
          disabled={isExporting}
          className="w-full py-4 rounded-lg bg-[#c9a227] text-black font-semibold hover:bg-[#d4af37] disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isExporting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              {format === 'gsheets' ? 'Syncing...' : 'Generating...'}
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              {format === 'gsheets' ? 'Sync to Google Sheets' : `Download ${format.toUpperCase()}`}
            </>
          )}
        </button>

        {/* Download link */}
        {exportUrl && (
          <div className="mt-6 p-4 rounded-lg bg-green-500/10 border border-green-500/30">
            {format === 'gsheets' ? (
              <a
                href={exportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-400 hover:underline flex items-center gap-2"
              >
                <Cloud className="w-4 h-4" />
                Open in Google Sheets →
              </a>
            ) : (
              <a
                href={exportUrl}
                download={`art-vault-catalog.${format}`}
                className="text-green-400 hover:underline flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download art-vault-catalog.{format}
              </a>
            )}
          </div>
        )}
      </div>
    </main>
  )
}

function FormatOption({
  format,
  selected,
  onSelect,
  icon,
  title,
  description
}: {
  format: ExportFormat
  selected: boolean
  onSelect: () => void
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <button
      onClick={onSelect}
      className={`
        w-full p-4 rounded-xl border text-left flex items-center gap-4 transition-colors
        ${selected 
          ? 'border-[#c9a227] bg-[#c9a227]/5' 
          : 'border-zinc-800 hover:border-zinc-700'
        }
      `}
    >
      <div className={selected ? 'text-[#c9a227]' : 'text-zinc-500'}>
        {icon}
      </div>
      <div className="flex-1">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-zinc-500">{description}</p>
      </div>
      <div className={`
        w-5 h-5 rounded-full border-2 flex items-center justify-center
        ${selected ? 'border-[#c9a227]' : 'border-zinc-600'}
      `}>
        {selected && <div className="w-2.5 h-2.5 rounded-full bg-[#c9a227]" />}
      </div>
    </button>
  )
}
