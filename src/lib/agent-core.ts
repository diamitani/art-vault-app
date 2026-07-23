/**
 * ROSTR Agent Core — Art Vault Integration
 * 
 * PAL (Prompt Abstraction Layer) + NPAO (Navigate, Prioritize, Allocate, Orchestrate)
 * for the Monarch Art Vault skill.
 */

import { anthropic } from '@ai-sdk/anthropic'
import { generateText, generateObject } from 'ai'
import { z } from 'zod'

// ============================================================================
// Types
// ============================================================================

export interface WorkRecord {
  work_id: string
  status: 'needs_review' | 'cataloged' | 'approved'
  title: ProvenancedValue<string>
  artist?: ProvenancedValue<string>
  creation_date?: {
    value: string | null
    precision: 'day' | 'month' | 'year' | 'unknown'
    source: string
    approved: boolean
  }
  description: {
    short: string
    long: string
  }
  classification: {
    type: 'original_artwork' | 'photograph' | 'scan' | 'unknown'
    medium: string[]
    style_tags: string[]
    subject_tags: string[]
  }
  visual: {
    orientation: 'portrait' | 'landscape' | 'square'
    dominant_colors: string[]
    alt_text: string
  }
  assets: Asset[]
  print_readiness: PrintReadiness
  provenance: {
    run_id: string
    ingested_at: string
  }
}

export interface Asset {
  asset_id: string
  role: 'master' | 'alternate' | 'detail' | 'preview'
  sha256: string
  perceptual_hash?: string
  source_path: string
  managed_path?: string
  pixel_width: number
  pixel_height: number
  color_profile?: string
  exif_capture_date?: string
}

export interface ProvenancedValue<T> {
  value: T
  source: 'embedded' | 'user_confirmed' | 'ai_suggested' | 'ocr_unverified' | 'unknown'
  confidence?: number
  approved: boolean
}

export interface PrintReadiness {
  status: 'print_ready' | 'conditionally_ready' | 'needs_master_file' | 'not_recommended'
  recommended_sizes_inches: string[]
  warnings: string[]
}

// ============================================================================
// PAL: Prompt Abstraction Layer
// ============================================================================

const catalogSchema = z.object({
  title: z.object({
    value: z.string(),
    confidence: z.number().min(0).max(1),
  }),
  description_short: z.string().max(200),
  description_long: z.string().max(1000),
  style_tags: z.array(z.string()).max(10),
  subject_tags: z.array(z.string()).max(10),
  dominant_colors: z.array(z.string().regex(/^#[0-9A-Fa-f]{6}$/)).max(5),
  alt_text: z.string().max(200),
  medium_guess: z.array(z.string()).max(3),
  orientation: z.enum(['portrait', 'landscape', 'square']),
})

export async function catalogAssetWithAI(
  imageBase64: string,
  existingMetadata: Record<string, unknown> = {}
): Promise<z.infer<typeof catalogSchema>> {
  const { object } = await generateObject({
    model: anthropic('claude-sonnet-4-20250514'),
    schema: catalogSchema,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            image: imageBase64,
          },
          {
            type: 'text',
            text: `You are Monarch Art Vault, an art cataloging assistant.

Analyze this artwork image and generate catalog metadata:
- Title: A descriptive, evocative title (NOT the filename)
- Description: Both short (1-2 sentences) and long (1 paragraph) versions
- Style tags: Artistic styles (e.g., abstract, impressionist, minimalist)
- Subject tags: What's depicted (e.g., landscape, portrait, still life)
- Dominant colors: Up to 5 hex codes of the most prominent colors
- Alt text: Accessibility description for screen readers
- Medium guess: What medium this might be (oil, acrylic, photography, digital)
- Orientation: portrait, landscape, or square

IMPORTANT: These are AI SUGGESTIONS with confidence scores. Do not claim certainty.
If you cannot determine something, use your best guess with lower confidence.

Existing metadata from file: ${JSON.stringify(existingMetadata)}`
          }
        ]
      }
    ]
  })

  return object
}

// ============================================================================
// NPAO: Phase Classification
// ============================================================================

export type Phase = 'intake' | 'inspection' | 'deduplication' | 'cataloging' | 'organization' | 'print_prep' | 'publishing'

export function classifyPhase(action: string): Phase {
  const actionLower = action.toLowerCase()
  
  if (actionLower.includes('upload') || actionLower.includes('ingest')) {
    return 'intake'
  }
  if (actionLower.includes('extract') || actionLower.includes('inspect') || actionLower.includes('metadata')) {
    return 'inspection'
  }
  if (actionLower.includes('duplicate') || actionLower.includes('similar') || actionLower.includes('dedupe')) {
    return 'deduplication'
  }
  if (actionLower.includes('catalog') || actionLower.includes('describe') || actionLower.includes('title')) {
    return 'cataloging'
  }
  if (actionLower.includes('organize') || actionLower.includes('folder') || actionLower.includes('move')) {
    return 'organization'
  }
  if (actionLower.includes('print') || actionLower.includes('size') || actionLower.includes('resolution')) {
    return 'print_prep'
  }
  if (actionLower.includes('publish') || actionLower.includes('list') || actionLower.includes('etsy') || actionLower.includes('shopify')) {
    return 'publishing'
  }
  
  return 'cataloging' // Default
}

// ============================================================================
// Print Readiness Calculator
// ============================================================================

export function calculatePrintReadiness(
  pixelWidth: number,
  pixelHeight: number,
  dpiTargets: number[] = [300, 240, 150]
): PrintReadiness {
  const warnings: string[] = []
  const sizes: string[] = []
  
  const standardSizes = [
    { name: '5x7', w: 5, h: 7 },
    { name: '8x10', w: 8, h: 10 },
    { name: '11x14', w: 11, h: 14 },
    { name: '12x16', w: 12, h: 16 },
    { name: '16x20', w: 16, h: 20 },
    { name: '18x24', w: 18, h: 24 },
    { name: '24x30', w: 24, h: 30 },
    { name: '24x36', w: 24, h: 36 },
  ]
  
  const maxDpi = dpiTargets[0] // 300 DPI default
  const isPortrait = pixelHeight > pixelWidth
  
  for (const size of standardSizes) {
    const [targetW, targetH] = isPortrait ? [size.h, size.w] : [size.w, size.h]
    const requiredWidth = targetW * maxDpi
    const requiredHeight = targetH * maxDpi
    
    if (pixelWidth >= requiredWidth && pixelHeight >= requiredHeight) {
      sizes.push(size.name)
    }
  }
  
  const megapixels = (pixelWidth * pixelHeight) / 1_000_000
  
  if (megapixels < 2) {
    warnings.push('Resolution too low for most print sizes')
    return { status: 'not_recommended', recommended_sizes_inches: [], warnings }
  }
  
  if (megapixels < 8) {
    warnings.push('Limited to small print sizes')
    return { status: 'conditionally_ready', recommended_sizes_inches: sizes.slice(0, 2), warnings }
  }
  
  if (sizes.length === 0) {
    warnings.push('Image dimensions do not match standard print ratios')
    return { status: 'conditionally_ready', recommended_sizes_inches: [], warnings }
  }
  
  return { status: 'print_ready', recommended_sizes_inches: sizes, warnings: [] }
}

// ============================================================================
// Deduplication
// ============================================================================

export interface DuplicateGroup {
  group_id: string
  classification: 'exact_duplicate' | 'near_duplicate' | 'variant' | 'related'
  asset_ids: string[]
  canonical_id?: string
  confidence: number
  reason: string
}

export function findExactDuplicates(assets: Array<{ id: string; sha256: string }>): DuplicateGroup[] {
  const hashMap = new Map<string, string[]>()
  
  for (const asset of assets) {
    const existing = hashMap.get(asset.sha256) || []
    existing.push(asset.id)
    hashMap.set(asset.sha256, existing)
  }
  
  const groups: DuplicateGroup[] = []
  
  for (const [hash, ids] of hashMap.entries()) {
    if (ids.length > 1) {
      groups.push({
        group_id: `DUP-${hash.slice(0, 8)}`,
        classification: 'exact_duplicate',
        asset_ids: ids,
        canonical_id: ids[0], // First one becomes canonical
        confidence: 1.0,
        reason: `Identical SHA-256 hash: ${hash.slice(0, 16)}...`
      })
    }
  }
  
  return groups
}

// ============================================================================
// Run Management
// ============================================================================

export function generateRunId(): string {
  const now = new Date()
  const date = now.toISOString().slice(0, 10).replace(/-/g, '')
  const time = now.toISOString().slice(11, 19).replace(/:/g, '')
  return `RUN-${date}-${time}`
}

export function generateWorkId(year: number = new Date().getFullYear()): string {
  const random = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `ART-${year}-${random}`
}

export function generateAssetId(workId: string, index: number): string {
  return `${workId}-${String.fromCharCode(65 + index)}` // A, B, C...
}
