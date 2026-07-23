'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Search, Filter, Download, Check, AlertCircle, Image } from 'lucide-react'

interface Work {
  id: string
  title: string
  titleSource: 'ai_suggested' | 'user_confirmed' | 'embedded'
  status: 'needs_review' | 'cataloged' | 'approved'
  thumbnailUrl?: string
  pixelWidth: number
  pixelHeight: number
  megapixels: number
  printStatus: 'print_ready' | 'conditionally_ready' | 'not_recommended'
  printSizes: string[]
  dominantColors: string[]
  tags: string[]
  classification: 'unique' | 'exact_duplicate' | 'near_duplicate'
  ingestedAt: string
}

// Mock data
const mockWorks: Work[] = [
  {
    id: 'ART-2026-0001',
    title: 'Blue Forms at Dusk',
    titleSource: 'ai_suggested',
    status: 'needs_review',
    pixelWidth: 6000,
    pixelHeight: 4000,
    megapixels: 24,
    printStatus: 'print_ready',
    printSizes: ['8x10', '11x14', '16x20', '24x30'],
    dominantColors: ['#203A5F', '#AAB9C9', '#1a1a2e'],
    tags: ['abstract', 'blue', 'geometric'],
    classification: 'unique',
    ingestedAt: '2026-07-23T10:30:00Z'
  },
  {
    id: 'ART-2026-0002',
    title: 'Golden Hour Portrait',
    titleSource: 'ai_suggested',
    status: 'cataloged',
    pixelWidth: 4000,
    pixelHeight: 6000,
    megapixels: 24,
    printStatus: 'print_ready',
    printSizes: ['8x12', '16x24', '20x30'],
    dominantColors: ['#c9a227', '#2d2d2d', '#f5f5dc'],
    tags: ['portrait', 'golden hour', 'warm'],
    classification: 'unique',
    ingestedAt: '2026-07-23T10:31:00Z'
  },
  {
    id: 'ART-2026-0003',
    title: 'IMG_4521.jpg',
    titleSource: 'embedded',
    status: 'needs_review',
    pixelWidth: 2000,
    pixelHeight: 1500,
    megapixels: 3,
    printStatus: 'not_recommended',
    printSizes: ['5x7'],
    dominantColors: ['#333', '#666', '#999'],
    tags: ['unknown'],
    classification: 'exact_duplicate',
    ingestedAt: '2026-07-23T10:32:00Z'
  },
]

export default function CatalogPage() {
  const [works, setWorks] = useState<Work[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    // Load works (mock for now)
    setWorks(mockWorks)
  }, [])

  const filteredWorks = works.filter(work => {
    const matchesSearch = work.title.toLowerCase().includes(search.toLowerCase()) ||
                          work.id.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || work.status === statusFilter
    return matchesSearch && matchesStatus
  })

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
            <Link href="/catalog" className="text-[#c9a227]">Catalog</Link>
            <Link href="/export" className="text-zinc-400 hover:text-white">Export</Link>
          </nav>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Catalog</h1>
            <p className="text-zinc-400">{works.length} works cataloged</p>
          </div>
          <Link
            href="/export"
            className="px-4 py-2 rounded-lg bg-[#c9a227] text-black font-medium hover:bg-[#d4af37] flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export
          </Link>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search by title or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#c9a227] outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 outline-none"
          >
            <option value="all">All Status</option>
            <option value="needs_review">Needs Review</option>
            <option value="cataloged">Cataloged</option>
            <option value="approved">Approved</option>
          </select>
        </div>

        {/* Works grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWorks.map(work => (
            <WorkCard key={work.id} work={work} />
          ))}
        </div>

        {filteredWorks.length === 0 && (
          <div className="text-center py-16 text-zinc-500">
            <p>No works found</p>
          </div>
        )}
      </div>
    </main>
  )
}

function WorkCard({ work }: { work: Work }) {
  return (
    <div className="rounded-xl bg-zinc-900/50 border border-zinc-800 overflow-hidden hover:border-[#c9a227]/30 transition-colors">
      {/* Thumbnail */}
      <div className="aspect-[4/3] bg-zinc-800 relative">
        {work.thumbnailUrl ? (
          <img src={work.thumbnailUrl} alt={work.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Image className="w-12 h-12 text-zinc-600" />
          </div>
        )}
        
        {/* Status badge */}
        <div className="absolute top-3 left-3">
          <StatusBadge status={work.status} />
        </div>

        {/* Classification badge */}
        {work.classification !== 'unique' && (
          <div className="absolute top-3 right-3">
            <span className="px-2 py-1 text-xs rounded bg-orange-500/20 text-orange-400">
              {work.classification.replace('_', ' ')}
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold truncate">{work.title}</h3>
          {work.titleSource === 'ai_suggested' && (
            <span className="text-xs text-[#c9a227] shrink-0">AI</span>
          )}
        </div>

        <p className="text-xs text-zinc-500 mb-3">{work.id}</p>

        {/* Colors */}
        <div className="flex gap-1 mb-3">
          {work.dominantColors.map((color, i) => (
            <div
              key={i}
              className="w-6 h-6 rounded"
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>

        {/* Meta */}
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>{work.pixelWidth}×{work.pixelHeight} ({work.megapixels}MP)</span>
          <PrintBadge status={work.printStatus} />
        </div>

        {/* Print sizes */}
        {work.printStatus === 'print_ready' && (
          <div className="mt-3 pt-3 border-t border-zinc-800">
            <p className="text-xs text-zinc-500 mb-2">Print sizes:</p>
            <div className="flex flex-wrap gap-1">
              {work.printSizes.map(size => (
                <span key={size} className="px-2 py-0.5 text-xs rounded bg-zinc-800">
                  {size}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: Work['status'] }) {
  switch (status) {
    case 'needs_review':
      return (
        <span className="px-2 py-1 text-xs rounded bg-yellow-500/20 text-yellow-400 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          Review
        </span>
      )
    case 'cataloged':
      return (
        <span className="px-2 py-1 text-xs rounded bg-blue-500/20 text-blue-400">
          Cataloged
        </span>
      )
    case 'approved':
      return (
        <span className="px-2 py-1 text-xs rounded bg-green-500/20 text-green-400 flex items-center gap-1">
          <Check className="w-3 h-3" />
          Approved
        </span>
      )
  }
}

function PrintBadge({ status }: { status: Work['printStatus'] }) {
  switch (status) {
    case 'print_ready':
      return <span className="text-green-400">🖨️ Print ready</span>
    case 'conditionally_ready':
      return <span className="text-yellow-400">⚠️ Conditional</span>
    case 'not_recommended':
      return <span className="text-red-400">❌ Low res</span>
  }
}
