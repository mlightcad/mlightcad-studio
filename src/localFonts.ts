import { reactive } from 'vue'

import { readDir, readFile } from '@tauri-apps/plugin-fs'

import { isTauri } from './desktop/platform'
import { hostT } from './i18n'

/**
 * Base URL of the shared CAD data repository (fonts, templates, examples).
 *
 * Kept in one place so the viewer and the local-font interceptor always agree
 * on which font URLs belong to the remote catalog.
 */
export const CAD_DATA_BASE_URL =
  'https://cdn.jsdelivr.net/gh/mlightcad/cad-data@main/'

const FONTS_BASE_URL = `${CAD_DATA_BASE_URL}fonts/`

/**
 * Font formats the CAD renderer understands. WOFF2 is deliberately excluded:
 * the renderer's OpenType parser has no Brotli decompressor and rejects it.
 */
const FONT_EXTENSIONS = new Set(['shx', 'ttf', 'otf', 'woff'])

/** Safety limits so a misconfigured root (e.g. `C:\`) cannot stall startup. */
const MAX_SCAN_DEPTH = 8
const MAX_SCAN_FILES = 5000

const STORE_FILE = 'font-library.json'
const STORE_KEY = 'folder'

const REMOTE_CATALOG_TTL_MS = 5 * 60 * 1000
const REMOTE_CATALOG_TIMEOUT_MS = 8000
const CATALOG_CACHE_KEY = 'mlightcad.font-catalog.v1'

export interface LocalFontFile {
  /** File name with extension (used as the catalog `file` value). */
  file: string
  /** File name without extension. */
  name: string
  /** Path relative to the configured root, using `/` separators. */
  relativePath: string
  /** Absolute path used for reading bytes. */
  absolutePath: string
  type: 'shx' | 'mesh'
}

/**
 * Reactive state shared by the settings UI and the request interceptor.
 *
 * `path` is the configured root folder. `files` holds the last scan result:
 * a rejected folder change keeps the previous library, while a failed rescan
 * of the applied folder clears it and surfaces `error`.
 */
export const localFontState = reactive<{
  path: string | null
  files: LocalFontFile[]
  scanning: boolean
  error: string | null
}>({
  path: null,
  files: [],
  scanning: false,
  error: null
})

let localByRelative = new Map<string, LocalFontFile>()
let localByBasename = new Map<string, LocalFontFile>()

let originalFetch: typeof window.fetch | null = null

/**
 * Pristine `fetch` that bypasses the local-font interceptor. Font downloads
 * must always reach the network, even while a local folder is configured and
 * the interceptor would serve those URLs from disk.
 */
export const getPristineFetch = (): typeof window.fetch =>
  originalFetch ?? window.fetch.bind(window)

let remoteCatalog: RemoteFontEntry[] | null = null
let remoteCatalogAt = 0
let remoteRefresh: Promise<RemoteFontEntry[]> | null = null

interface RemoteFontEntry {
  file: string
  name: string[]
  type: 'mesh' | 'shx'
  encoding?: string
}

const extensionOf = (name: string): string => {
  const index = name.lastIndexOf('.')
  return index > 0 ? name.slice(index + 1).toLowerCase() : ''
}

const stemOf = (name: string): string => {
  const index = name.lastIndexOf('.')
  return index > 0 ? name.slice(0, index) : name
}

/** Cross-platform join that accepts both `/` and `\` roots. */
const joinPath = (dir: string, name: string): string => {
  const separator = dir.includes('\\') && !dir.includes('/') ? '\\' : '/'
  return dir.endsWith('/') || dir.endsWith('\\')
    ? `${dir}${name}`
    : `${dir}${separator}${name}`
}

const rebuildIndex = (files: LocalFontFile[]) => {
  localByRelative = new Map()
  localByBasename = new Map()
  for (const font of files) {
    localByRelative.set(font.relativePath.toLowerCase(), font)
    const key = font.file.toLowerCase()
    if (!localByBasename.has(key)) localByBasename.set(key, font)
  }
}

/** Scans an arbitrary folder (not necessarily the configured one) for fonts. */
export const listFontFiles = (path: string): Promise<LocalFontFile[]> =>
  scanFontFolder(path)

const scanFontFolder = async (root: string): Promise<LocalFontFile[]> => {
  const files: LocalFontFile[] = []
  const seenBasenames = new Set<string>()

  const walk = async (dir: string, relative: string, depth: number) => {
    if (depth > MAX_SCAN_DEPTH || files.length >= MAX_SCAN_FILES) return

    const entries = await readDir(dir)
    entries.sort((a, b) => a.name.localeCompare(b.name))

    for (const entry of entries) {
      if (files.length >= MAX_SCAN_FILES) return
      if (entry.isSymlink) continue
      if (entry.isDirectory) {
        // Hidden folders are almost always metadata (.git) or machine-local caches.
        if (entry.name.startsWith('.')) continue
        const childRelative = relative ? `${relative}/${entry.name}` : entry.name
        // An unreadable subfolder must not discard the whole library.
        try {
          await walk(joinPath(dir, entry.name), childRelative, depth + 1)
        } catch {
          // Skip this subfolder and continue with its siblings.
        }
        continue
      }
      if (!entry.isFile) continue

      const extension = extensionOf(entry.name)
      if (!FONT_EXTENSIONS.has(extension)) continue

      const basenameKey = entry.name.toLowerCase()
      if (seenBasenames.has(basenameKey)) continue
      seenBasenames.add(basenameKey)

      files.push({
        file: entry.name,
        name: stemOf(entry.name),
        relativePath: relative ? `${relative}/${entry.name}` : entry.name,
        absolutePath: joinPath(dir, entry.name),
        type: extension === 'shx' ? 'shx' : 'mesh'
      })
    }
  }

  await walk(root, '', 0)
  return files
}

const scanIntoState = async (path: string): Promise<boolean> => {
  localFontState.scanning = true
  try {
    const files = await scanFontFolder(path)
    localFontState.files = files
    rebuildIndex(files)
    localFontState.error = null
    lastScanAt = Date.now()
    return true
  } catch (error) {
    localFontState.files = []
    rebuildIndex([])
    localFontState.error =
      error instanceof Error ? error.message : String(error)
    return false
  } finally {
    localFontState.scanning = false
  }
}

let lastScanAt = 0

/**
 * Refreshes the index before a catalog request so fonts copied into the folder
 * while the app is running are visible the next time a drawing is opened.
 * Throttled because one catalog request can arrive per viewer instance.
 */
const refreshIndexIfStale = async (): Promise<void> => {
  if (!localFontState.path) return
  if (Date.now() - lastScanAt < 2000) return
  lastScanAt = Date.now()
  try {
    const files = await scanFontFolder(localFontState.path)
    localFontState.files = files
    rebuildIndex(files)
    localFontState.error = null
  } catch {
    // Keep the last known-good index; browsing must not fail on a transient error.
  }
}

/* -------------------------------------------------------------------------- */
/* Persistence                                                                */
/* -------------------------------------------------------------------------- */

let storePromise: Promise<import('@tauri-apps/plugin-store').Store> | null =
  null

const getStore = async () => {
  if (!storePromise) {
    const { load } = await import('@tauri-apps/plugin-store')
    storePromise = load(STORE_FILE, { autoSave: 200 })
  }
  return storePromise
}

const readStoredFolder = async (): Promise<string | null> => {
  try {
    const store = await getStore()
    const value = await store.get<string>(STORE_KEY)
    return typeof value === 'string' && value.trim() ? value : null
  } catch {
    return null
  }
}

const writeStoredFolder = async (path: string | null): Promise<void> => {
  try {
    const store = await getStore()
    await store.set(STORE_KEY, path ?? '')
    await store.save()
  } catch {
    // A failed save must not break font loading for the current session.
  }
}

/* -------------------------------------------------------------------------- */
/* Remote catalog                                                             */
/* -------------------------------------------------------------------------- */

const persistCatalog = (entries: RemoteFontEntry[]) => {
  try {
    localStorage.setItem(
      CATALOG_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), entries })
    )
  } catch {
    // Storage can be unavailable or full; the in-memory copy is enough.
  }
}

const loadCachedCatalog = () => {
  try {
    const raw = localStorage.getItem(CATALOG_CACHE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as {
      savedAt?: number
      entries?: RemoteFontEntry[]
    }
    if (!Array.isArray(parsed.entries)) return
    const entries = parsed.entries.filter(
      entry =>
        entry &&
        typeof entry.file === 'string' &&
        Array.isArray(entry.name) &&
        entry.name.every(name => typeof name === 'string')
    )
    if (entries.length === 0) return
    remoteCatalog = entries
    remoteCatalogAt = typeof parsed.savedAt === 'number' ? parsed.savedAt : 0
  } catch {
    // Ignore malformed or inaccessible caches.
  }
}

const requestRemoteCatalog = async (): Promise<RemoteFontEntry[]> => {
  if (!originalFetch) return remoteCatalog ?? []
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return remoteCatalog ?? []
  }

  const controller = new AbortController()
  const timer = window.setTimeout(
    () => controller.abort(),
    REMOTE_CATALOG_TIMEOUT_MS
  )
  try {
    const response = await originalFetch!(`${FONTS_BASE_URL}fonts.json`, {
      cache: 'no-cache',
      signal: controller.signal
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const payload = (await response.json()) as unknown
    if (!Array.isArray(payload)) throw new Error('Invalid font catalog')
    const entries: RemoteFontEntry[] = []
    for (const item of payload) {
      if (!item || typeof item !== 'object') continue
      const entry = item as Partial<RemoteFontEntry>
      if (typeof entry.file !== 'string' || !entry.file) continue
      const names = Array.isArray(entry.name)
        ? entry.name.filter((name): name is string => typeof name === 'string')
        : []
      entries.push({
        file: entry.file,
        name: names.length > 0 ? names : [stemOf(entry.file)],
        type: entry.type === 'shx' ? 'shx' : 'mesh',
        ...(typeof entry.encoding === 'string'
          ? { encoding: entry.encoding }
          : {})
      })
    }
    remoteCatalog = entries
    remoteCatalogAt = Date.now()
    persistCatalog(entries)
    return entries
  } catch {
    // Offline or blocked: keep a stale catalog when one exists, otherwise the
    // viewer still works with locally indexed fonts only. Back off for a while
    // so every drawing open does not retry the request.
    remoteCatalogAt = Date.now()
    return remoteCatalog ?? []
  } finally {
    window.clearTimeout(timer)
  }
}

const fetchRemoteCatalog = (): Promise<RemoteFontEntry[]> => {
  const now = Date.now()
  if (remoteCatalog && now - remoteCatalogAt < REMOTE_CATALOG_TTL_MS) {
    return Promise.resolve(remoteCatalog)
  }

  // A failed first attempt should not block every drawing open for the timeout.
  if (!remoteCatalog && remoteCatalogAt > 0 && now - remoteCatalogAt < 60000) {
    return Promise.resolve([])
  }

  // Serve a cached catalog immediately (so opening a drawing never waits for
  // the network) and refresh it in the background for the next request.
  if (remoteCatalog) {
    if (!remoteRefresh) {
      remoteRefresh = requestRemoteCatalog().finally(() => {
        remoteRefresh = null
      })
    }
    return Promise.resolve(remoteCatalog)
  }

  if (!remoteRefresh) {
    remoteRefresh = requestRemoteCatalog().finally(() => {
      remoteRefresh = null
    })
  }
  return remoteRefresh
}

loadCachedCatalog()

const buildMergedCatalog = async (): Promise<RemoteFontEntry[]> => {
  const remote = await fetchRemoteCatalog()
  const merged: RemoteFontEntry[] = remote.map(entry => ({
    ...entry,
    name: [...entry.name]
  }))

  const byStem = new Map<string, number>()
  merged.forEach((entry, index) => {
    byStem.set(stemOf(entry.file).toLowerCase(), index)
  })

  for (const font of localFontState.files) {
    const stem = font.name.toLowerCase()
    const index = byStem.get(stem)
    if (index == null) {
      merged.push({ file: font.file, name: [font.name], type: font.type })
      byStem.set(stem, merged.length - 1)
      continue
    }

    // Local file replaces the remote face of the same family. Keep the remote
    // aliases/encoding, but point `file` at the local binary and follow its type.
    const entry = merged[index]
    if (entry.file.toLowerCase() === font.file.toLowerCase()) continue
    entry.file = font.file
    if (entry.type !== font.type) {
      entry.type = font.type
      if (font.type !== 'shx') delete entry.encoding
    }
  }

  return merged
}

/* -------------------------------------------------------------------------- */
/* Request interception                                                       */
/* -------------------------------------------------------------------------- */

const requestUrl = (input: RequestInfo | URL): string | null => {
  if (typeof input === 'string') return input
  if (input instanceof URL) return input.href
  if (typeof Request !== 'undefined' && input instanceof Request) {
    return input.url
  }
  return null
}

const decodePath = (value: string): string => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

const findLocalFont = (relativePath: string): LocalFontFile | undefined => {
  const decoded = decodePath(relativePath)
    .split(/[?#]/, 1)[0]
    .replace(/^\/+/, '')
  if (!decoded) return undefined

  const byRelative = localByRelative.get(decoded.toLowerCase())
  if (byRelative) return byRelative

  const match = decoded.match(/([^/]+)$/)
  return match ? localByBasename.get(match[1].toLowerCase()) : undefined
}

const mimeTypeOf = (fileName: string): string => {
  switch (extensionOf(fileName)) {
    case 'ttf':
      return 'font/ttf'
    case 'otf':
      return 'font/otf'
    case 'woff':
      return 'font/woff'
    case 'shx':
    default:
      return 'application/octet-stream'
  }
}

const serveCatalog = async (): Promise<Response> => {
  await refreshIndexIfStale()
  const catalog = await buildMergedCatalog()
  return new Response(JSON.stringify(catalog), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    }
  })
}

const serveFontFile = async (
  relativePath: string
): Promise<Response | null> => {
  const font = findLocalFont(relativePath)
  if (!font) return null
  try {
    const bytes = await readFile(font.absolutePath)
    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': mimeTypeOf(font.file),
        'Content-Length': String(bytes.byteLength),
        'Access-Control-Allow-Origin': '*'
      }
    })
  } catch {
    // The file may have been removed after the last scan; fall back to remote.
    return null
  }
}

/**
 * Installs a `fetch` interceptor that resolves cad-data font URLs against the
 * configured local folder.
 *
 * Only URLs under `<CAD_DATA_BASE_URL>fonts/` are touched, so templates,
 * examples and every other request keep their normal behavior. When no folder
 * is configured the interceptor is a transparent pass-through.
 */
export const installLocalFontFetch = (): void => {
  if (originalFetch || typeof window === 'undefined') return

  const baseFetch = window.fetch.bind(window)
  originalFetch = baseFetch

  window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const url = requestUrl(input)
    if (!url || !url.startsWith(FONTS_BASE_URL) || !localFontState.path) {
      return baseFetch(input, init)
    }

    const rest = url.slice(FONTS_BASE_URL.length).split(/[?#]/, 1)[0]
    if (rest === 'fonts.json') {
      return serveCatalog()
    }
    if (!rest) return baseFetch(input, init)

    return serveFontFile(rest).then(
      response => response ?? baseFetch(input, init)
    )
  }) as typeof window.fetch
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

/** Loads the persisted folder and prepares the interceptor before first paint. */
export const initLocalFonts = async (): Promise<void> => {
  installLocalFontFetch()
  if (!isTauri()) return

  const stored = await readStoredFolder()
  if (!stored) return

  localFontState.path = stored
  await scanIntoState(stored)
}

/** Validates and applies a folder chosen by the user. Persists on success. */
export const applyLocalFontFolder = async (
  rawPath: string
): Promise<boolean> => {
  if (!isTauri()) return false
  const path = rawPath.trim()
  if (!path) {
    await clearLocalFontFolder()
    return true
  }

  localFontState.scanning = true
  try {
    const files = await scanFontFolder(path)
    localFontState.path = path
    localFontState.files = files
    rebuildIndex(files)
    localFontState.error = null
    lastScanAt = Date.now()
    await writeStoredFolder(path)
    return true
  } catch (error) {
    localFontState.error =
      error instanceof Error ? error.message : String(error)
    return false
  } finally {
    localFontState.scanning = false
  }
}

/** Opens the native folder picker and applies the selection. */
export const chooseLocalFontFolder = async (): Promise<boolean> => {
  if (!isTauri()) return false
  try {
    const { open } = await import('@tauri-apps/plugin-dialog')
    const selected = await open({
      directory: true,
      multiple: false,
      title: hostT().fonts.folderLabel
    })
    if (typeof selected !== 'string') return false
    return applyLocalFontFolder(selected)
  } catch {
    return false
  }
}

/** Stops using a local folder and falls back to the online catalog. */
export const clearLocalFontFolder = async (): Promise<void> => {
  localFontState.path = null
  localFontState.files = []
  localFontState.error = null
  rebuildIndex([])
  if (isTauri()) await writeStoredFolder(null)
}

/** Re-scans the configured folder to pick up added or removed files. */
export const refreshLocalFontLibrary = async (): Promise<void> => {
  if (!isTauri() || !localFontState.path) return
  await scanIntoState(localFontState.path)
}
