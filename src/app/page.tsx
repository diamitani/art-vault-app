import Link from 'next/link'
import { Upload, FolderOpen, Download, ShoppingBag } from 'lucide-react'

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a2e] via-[#09090b] to-[#09090b]" />
        <div className="relative max-w-6xl mx-auto px-6 py-24">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#c9a227]/10 border border-[#c9a227]/20 mb-8">
              <span className="text-2xl">🦋</span>
              <span className="text-sm text-[#c9a227] font-medium">Monarch Art Vault</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
              Turn chaos into a<br />
              <span className="text-[#c9a227]">print-ready catalog</span>
            </h1>
            
            <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-12">
              Upload your art photos. AI catalogs, deduplicates, and prepares them for print-on-demand marketplaces.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/upload"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-lg bg-[#c9a227] text-black font-semibold hover:bg-[#d4af37] transition-colors"
              >
                <Upload className="w-5 h-5" />
                Start Uploading
              </Link>
              <Link
                href="/catalog"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-lg bg-zinc-800 text-white font-semibold hover:bg-zinc-700 transition-colors"
              >
                <FolderOpen className="w-5 h-5" />
                View Catalog
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard
            icon={<Upload className="w-8 h-8 text-[#c9a227]" />}
            title="Upload"
            description="Drag & drop photos or connect Google Drive"
          />
          <FeatureCard
            icon={<FolderOpen className="w-8 h-8 text-[#c9a227]" />}
            title="Catalog"
            description="AI generates titles, descriptions, tags"
          />
          <FeatureCard
            icon={<Download className="w-8 h-8 text-[#c9a227]" />}
            title="Export"
            description="CSV, Excel, or sync to Google Sheets"
          />
          <FeatureCard
            icon={<ShoppingBag className="w-8 h-8 text-[#c9a227]" />}
            title="Publish"
            description="Draft listings for Etsy, Shopify, Printful"
          />
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 py-24 border-t border-zinc-800">
        <h2 className="text-3xl font-bold text-center mb-16">How it works</h2>
        <div className="grid md:grid-cols-3 gap-12">
          <Step number={1} title="Upload your art">
            Drag photos into the upload zone or connect your Google Drive folder. 
            We archive originals before any processing.
          </Step>
          <Step number={2} title="AI catalogs everything">
            Duplicates detected, metadata extracted, titles generated. 
            All AI suggestions clearly labeled—nothing assumed.
          </Step>
          <Step number={3} title="Export or publish">
            Download your catalog as a spreadsheet or draft marketplace listings.
            Nothing publishes without your approval.
          </Step>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🦋</span>
            <span className="font-semibold">Art Vault</span>
            <span className="text-zinc-500">by Diamitani Industries</span>
          </div>
          <div className="flex gap-6 text-sm text-zinc-400">
            <a href="https://github.com/diamitani/monarch-art-vault" target="_blank" rel="noopener" className="hover:text-white">
              GitHub
            </a>
            <a href="/privacy" className="hover:text-white">Privacy</a>
            <a href="/terms" className="hover:text-white">Terms</a>
          </div>
        </div>
      </footer>
    </main>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800 hover:border-[#c9a227]/30 transition-colors">
      <div className="mb-4">{icon}</div>
      <h3 className="font-semibold text-lg mb-2">{title}</h3>
      <p className="text-sm text-zinc-400">{description}</p>
    </div>
  )
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <div className="text-center">
      <div className="w-12 h-12 rounded-full bg-[#c9a227] text-black font-bold text-xl flex items-center justify-center mx-auto mb-4">
        {number}
      </div>
      <h3 className="font-semibold text-xl mb-3">{title}</h3>
      <p className="text-zinc-400">{children}</p>
    </div>
  )
}
