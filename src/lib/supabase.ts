import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface DbWork {
  id: string
  user_id: string
  work_id: string
  title: string
  title_source: 'embedded' | 'user_confirmed' | 'ai_suggested' | 'unknown'
  title_confidence: number | null
  title_approved: boolean
  status: 'needs_review' | 'cataloged' | 'approved' | 'published'
  description_short: string | null
  description_long: string | null
  style_tags: string[]
  subject_tags: string[]
  dominant_colors: string[]
  alt_text: string | null
  orientation: 'portrait' | 'landscape' | 'square'
  classification: 'unique' | 'exact_duplicate' | 'near_duplicate' | 'variant'
  print_status: 'print_ready' | 'conditionally_ready' | 'needs_master_file' | 'not_recommended'
  print_sizes: string[]
  print_warnings: string[]
  run_id: string
  created_at: string
  updated_at: string
}

export interface DbAsset {
  id: string
  work_id: string
  asset_id: string
  role: 'master' | 'alternate' | 'detail' | 'preview'
  filename: string
  sha256: string
  perceptual_hash: string | null
  source_path: string
  storage_path: string
  thumbnail_path: string | null
  pixel_width: number
  pixel_height: number
  megapixels: number
  mime_type: string
  file_size: number
  color_profile: string | null
  exif_capture_date: string | null
  created_at: string
}

// Storage helpers
export async function uploadToStorage(
  bucket: string,
  path: string,
  file: File | Blob
): Promise<string> {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { upsert: true })

  if (error) throw error
  
  const { data: urlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(path)
  
  return urlData.publicUrl
}

export async function getStorageUrl(bucket: string, path: string): Promise<string> {
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path)
  
  return data.publicUrl
}
