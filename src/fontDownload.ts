import { writeFile } from '@tauri-apps/plugin-fs'
import { join } from '@tauri-apps/api/path'

import { getPristineFetch } from './localFonts'

/**
 * Mirrors of the font repository, tried in order. jsDelivr is the primary CDN;
 * raw.githubusercontent.com is the GitHub fallback for networks where jsDelivr
 * is unreachable.
 */
const FONT_SOURCES = [
  'https://cdn.jsdelivr.net/gh/mlightcad/cad-data@main/fonts/',
  'https://raw.githubusercontent.com/mlightcad/cad-data/main/fonts/'
]

const CATALOG_TIMEOUT_MS = 10_000

export interface FontCatalogEntry {
  /** File name inside the repository `fonts/` folder. */
  file: string
  /** Display names / aliases the font is known by in drawings. */
  name: string[]
  type: 'mesh' | 'shx'
  encoding?: string
}

/** Last path segment, guarding against unexpected separators in catalog data. */
const baseNameOf = (file: string): string =>
  file.split(/[\\/]/).pop() ?? file

/**
 * Fetches the online font catalog (`fonts.json`). Throws on network or
 * payload failure so the caller can surface connectivity problems.
 */
export const fetchFontCatalog = async (): Promise<FontCatalogEntry[]> => {
  const base = getPristineFetch()
  let lastError: unknown = new Error('unreachable')

  for (const source of FONT_SOURCES) {
    // Each mirror gets its own timeout: aborting the first source must not
    // leave the fallback with an already-aborted signal.
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), CATALOG_TIMEOUT_MS)
    try {
      const response = await base(`${source}fonts.json`, {
        cache: 'no-cache',
        signal: controller.signal
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const payload = (await response.json()) as unknown
      if (!Array.isArray(payload)) throw new Error('Invalid font catalog')

      const entries: FontCatalogEntry[] = []
      for (const item of payload) {
        if (!item || typeof item !== 'object') continue
        const entry = item as Partial<FontCatalogEntry>
        if (typeof entry.file !== 'string' || !entry.file) continue
        const names = Array.isArray(entry.name)
          ? entry.name.filter(
              (name): name is string => typeof name === 'string'
            )
          : []
        entries.push({
          file: baseNameOf(entry.file),
          name: names.length > 0 ? names : [],
          type: entry.type === 'shx' ? 'shx' : 'mesh',
          ...(typeof entry.encoding === 'string' ? { encoding: entry.encoding } : {})
        })
      }
      return entries
    } catch (error) {
      lastError = error
    } finally {
      window.clearTimeout(timer)
    }
  }
  throw lastError
}

/**
 * Downloads one font file into `destDir`, streaming the response so progress
 * can be reported while large CJK fonts transfer. The file is written to disk
 * only after the full body has been received, so aborted downloads leave no
 * partial files behind.
 */
export const downloadFontFile = async (
  fileName: string,
  destDir: string,
  onProgress: (received: number, total: number | null) => void,
  signal?: AbortSignal
): Promise<void> => {
  const base = getPristineFetch()
  const safeName = baseNameOf(fileName)

  let lastError: unknown = new Error('unreachable')
  for (const source of FONT_SOURCES) {
    try {
      const response = await base(
        `${source}${encodeURIComponent(safeName)}`,
        { cache: 'no-store', signal }
      )
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      if (!response.body) throw new Error('Empty response body')

      const totalHeader = response.headers.get('Content-Length')
      const total = totalHeader ? Number(totalHeader) : null

      const reader = response.body.getReader()
      const chunks: BlobPart[] = []
      let received = 0
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        if (!value) continue
        chunks.push(value as unknown as BlobPart)
        received += value.byteLength
        onProgress(received, total)
      }

      const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer())
      await writeFile(await join(destDir, safeName), bytes)
      return
    } catch (error) {
      // Cancellation must propagate immediately instead of trying the mirror.
      if (signal?.aborted) throw error
      lastError = error
    }
  }
  throw lastError
}
