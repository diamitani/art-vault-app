'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, Image, Loader2, Check, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

interface UploadedFile {
  id: string
  name: string
  size: number
  status: 'pending' | 'uploading' | 'processing' | 'done' | 'error'
  preview?: string
  error?: string
}

export default function UploadPage() {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [runId, setRunId] = useState<string | null>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: UploadedFile[] = acceptedFiles.map(file => ({
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      status: 'pending',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }))
    setFiles(prev => [...prev, ...newFiles])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.tiff', '.heic', '.raw', '.cr2', '.nef']
    }
  })

  const handleProcess = async () => {
    if (files.length === 0) {
      toast.error('No files to process')
      return
    }

    setIsProcessing(true)
    const newRunId = `RUN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Date.now()).slice(-4)}`
    setRunId(newRunId)

    // Update all files to uploading
    setFiles(prev => prev.map(f => ({ ...f, status: 'uploading' as const })))

    try {
      // Simulate upload and processing (replace with real API calls)
      for (let i = 0; i < files.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 500))
        setFiles(prev => prev.map((f, idx) => 
          idx === i ? { ...f, status: 'processing' as const } : f
        ))
        
        await new Promise(resolve => setTimeout(resolve, 800))
        setFiles(prev => prev.map((f, idx) => 
          idx === i ? { ...f, status: 'done' as const } : f
        ))
      }

      toast.success(`Processed ${files.length} files`, {
        description: `Run ID: ${newRunId}`
      })
    } catch (error) {
      toast.error('Processing failed')
      setFiles(prev => prev.map(f => 
        f.status !== 'done' ? { ...f, status: 'error' as const, error: 'Upload failed' } : f
      ))
    } finally {
      setIsProcessing(false)
    }
  }

  const clearFiles = () => {
    files.forEach(f => f.preview && URL.revokeObjectURL(f.preview))
    setFiles([])
    setRunId(null)
  }

  const completedCount = files.filter(f => f.status === 'done').length
  const allDone = files.length > 0 && completedCount === files.length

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
            <Link href="/upload" className="text-[#c9a227]">Upload</Link>
            <Link href="/catalog" className="text-zinc-400 hover:text-white">Catalog</Link>
            <Link href="/export" className="text-zinc-400 hover:text-white">Export</Link>
          </nav>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Upload Art</h1>
        <p className="text-zinc-400 mb-8">
          Drop your photos here. We'll archive originals, detect duplicates, and catalog everything.
        </p>

        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors
            ${isDragActive 
              ? 'border-[#c9a227] bg-[#c9a227]/5' 
              : 'border-zinc-700 hover:border-zinc-500'
            }
          `}
        >
          <input {...getInputProps()} />
          <Upload className="w-12 h-12 mx-auto mb-4 text-zinc-500" />
          {isDragActive ? (
            <p className="text-lg text-[#c9a227]">Drop files here...</p>
          ) : (
            <>
              <p className="text-lg mb-2">Drag & drop art photos here</p>
              <p className="text-sm text-zinc-500">or click to browse</p>
              <p className="text-xs text-zinc-600 mt-4">
                Supports: JPG, PNG, TIFF, HEIC, RAW, CR2, NEF
              </p>
            </>
          )}
        </div>

        {/* File list */}
        {files.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">
                Files ({completedCount}/{files.length})
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={clearFiles}
                  className="px-4 py-2 text-sm rounded-lg bg-zinc-800 hover:bg-zinc-700"
                >
                  Clear
                </button>
                {!allDone && (
                  <button
                    onClick={handleProcess}
                    disabled={isProcessing}
                    className="px-4 py-2 text-sm rounded-lg bg-[#c9a227] text-black font-medium hover:bg-[#d4af37] disabled:opacity-50 flex items-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        Process {files.length} files
                      </>
                    )}
                  </button>
                )}
                {allDone && (
                  <Link
                    href="/catalog"
                    className="px-4 py-2 text-sm rounded-lg bg-green-600 text-white font-medium hover:bg-green-500 flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    View Catalog
                  </Link>
                )}
              </div>
            </div>

            {runId && (
              <div className="mb-4 px-4 py-2 rounded-lg bg-zinc-800/50 text-sm">
                Run ID: <code className="text-[#c9a227]">{runId}</code>
              </div>
            )}

            <div className="space-y-2">
              {files.map(file => (
                <div
                  key={file.id}
                  className="flex items-center gap-4 p-3 rounded-lg bg-zinc-900/50 border border-zinc-800"
                >
                  {file.preview ? (
                    <img
                      src={file.preview}
                      alt={file.name}
                      className="w-12 h-12 rounded object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded bg-zinc-800 flex items-center justify-center">
                      <Image className="w-6 h-6 text-zinc-500" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{file.name}</p>
                    <p className="text-xs text-zinc-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <StatusBadge status={file.status} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

function StatusBadge({ status }: { status: UploadedFile['status'] }) {
  switch (status) {
    case 'pending':
      return <span className="text-xs text-zinc-500">Pending</span>
    case 'uploading':
      return (
        <span className="flex items-center gap-1 text-xs text-blue-400">
          <Loader2 className="w-3 h-3 animate-spin" />
          Uploading
        </span>
      )
    case 'processing':
      return (
        <span className="flex items-center gap-1 text-xs text-[#c9a227]">
          <Loader2 className="w-3 h-3 animate-spin" />
          Cataloging
        </span>
      )
    case 'done':
      return (
        <span className="flex items-center gap-1 text-xs text-green-400">
          <Check className="w-3 h-3" />
          Done
        </span>
      )
    case 'error':
      return (
        <span className="flex items-center gap-1 text-xs text-red-400">
          <AlertCircle className="w-3 h-3" />
          Error
        </span>
      )
  }
}
