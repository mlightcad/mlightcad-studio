import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync
} from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { visualizer } from 'rollup-plugin-visualizer'
import { defineConfig } from 'vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'

import {
  examplePeerPackageAliases,
  exampleRollupOutput
} from './vite/rollupOutput'

const __dirname = dirname(fileURLToPath(import.meta.url))

/**
 * Absolute path to dayjs's ESM build.
 *
 * dayjs is not a direct dependency of this app, so pnpm does not hoist it to
 * the top-level `node_modules` and `require.resolve` cannot find it from any
 * package context. Locate it on disk instead: either a top-level hoist (non
 * pnpm) or the `dayjs@<version>` directory inside pnpm's `.pnpm` store. Used
 * by the dev-only alias in `resolve.alias` below.
 */
const dayjsEsmDir = (() => {
  const topLevel = resolve(__dirname, 'node_modules/dayjs/esm')
  if (existsSync(resolve(topLevel, 'index.js'))) return topLevel
  try {
    const pnpmDir = resolve(__dirname, 'node_modules/.pnpm')
    const match = readdirSync(pnpmDir).find(name => name.startsWith('dayjs@'))
    if (match) {
      const esm = resolve(pnpmDir, match, 'node_modules/dayjs/esm')
      if (existsSync(resolve(esm, 'index.js'))) return esm
    }
  } catch {
    /* pnpm store not present */
  }
  return undefined
})()

/**
 * Dev-only Vite plugin that resolves bare `dayjs` imports to dayjs's real ESM
 * build. All three of these make a plain alias insufficient:
 *   1. pnpm does not hoist dayjs (it is not a direct dependency), so it is not
 *      resolvable from its consumers (element-plus, the viewer dist).
 *   2. dayjs's `main` entry is a UMD build (`dayjs.min.js`) with no ESM default
 *      export, which throws a SyntaxError when served raw.
 *   3. The ESM build is laid out inconsistently — `index.js` and `locale/*.js`
 *      are files, but each `plugin/*` is a *directory* containing `index.js`.
 * This resolver probes both shapes. Production rollup already resolves and
 * interops dayjs correctly, so the plugin is only registered in serve mode.
 */
const dayjsEsmResolver = (esmDir: string) => ({
  name: 'dayjs-esm-resolver',
  enforce: 'pre' as const,
  resolveId(source: string): string | null {
    if (source === 'dayjs') {
      return resolve(esmDir, 'index.js')
    }
    if (!source.startsWith('dayjs/')) {
      return null
    }
    const rest = source.slice('dayjs/'.length)
    const noExt = rest.endsWith('.js') ? rest.slice(0, -3) : rest
    // `locale/en.js` is a file; `plugin/customParseFormat(.js)` is a directory
    // with an `index.js`. Probe both.
    const candidates = [
      resolve(esmDir, rest),
      resolve(esmDir, noExt, 'index.js')
    ]
    for (const candidate of candidates) {
      if (existsSync(candidate)) return candidate
    }
    return null
  }
})

/**
 * Runtime assets copied verbatim into `dist/assets`.
 *
 * Keep these names aligned with `@mlightcad/cad-simple-viewer`'s
 * `AcApWorkerAssets` and `@mlightcad/libredwg-converter`.
 */
const LIBREDWG_CONVERTER_PACKAGE = '@mlightcad/libredwg-converter'
const LIBREDWG_PARSER_WORKER_FILE = 'libredwg-parser-worker.js'
const LIBREDWG_PARSER_WASM_FILE = 'libredwg-web.wasm'
const MTEXT_RENDERER_WORKER_FILE = 'mtext-renderer-worker.js'
const VIEWER_RUNTIME_FILE = 'viewer-runtime.iife.js'

const MTEXT_WORKER_SRC = `./node_modules/@mlightcad/cad-simple-viewer/dist/${MTEXT_RENDERER_WORKER_FILE}`
const LIBREDWG_DIST = `./node_modules/${LIBREDWG_CONVERTER_PACKAGE}/dist`
const LIBREDWG_WORKER_SRC = `${LIBREDWG_DIST}/${LIBREDWG_PARSER_WORKER_FILE}`
const LIBREDWG_WASM_SRC = `${LIBREDWG_DIST}/${LIBREDWG_PARSER_WASM_FILE}`
const VIEWER_RUNTIME_SRC = `./node_modules/@mlightcad/cad-html-plugin/dist/${VIEWER_RUNTIME_FILE}`

/**
 * ONNX Runtime WASM files loaded by PaddleOCR (via
 * `@mlightcad/cad-paddleocr-plugin`) on the first OCR use.
 *
 * The plugin points ORT at `./vendor/onnxruntime/`, so these must be copied
 * next to the app bundle. Only the `.jsep` pair is needed: the ORT build that
 * PaddleOCR.js loads references that wasm variant.
 */
const ORT_WASM_FILES = [
  'ort-wasm-simd-threaded.jsep.mjs',
  'ort-wasm-simd-threaded.jsep.wasm'
] as const

/**
 * Locates `onnxruntime-web/dist` from the installed paddleocr plugin so the
 * copied WASM matches the SDK version the plugin imports. `onnxruntime-web`
 * is not a direct dependency, so resolve from the plugin's (real) package
 * path — pnpm nests it beside the junction target, not beside the wish path.
 */
const onnxRuntimeDist = (() => {
  try {
    const pluginPkg = realpathSync(
      resolve(__dirname, 'node_modules/@mlightcad/cad-paddleocr-plugin/package.json')
    )
    const requireFromPlugin = createRequire(pluginPkg)
    const dir = dirname(requireFromPlugin.resolve('onnxruntime-web'))
    if (existsSync(resolve(dir, ORT_WASM_FILES[0]))) {
      return dir.replace(/\\/g, '/')
    }
  } catch {
    /* optional: OCR stays unavailable without the wasm assets */
  }
  return undefined
})()

/**
 * Real path of the PaddleOCR.js ESM entry (`@paddleocr/paddleocr-js`).
 *
 * It is a nested dependency, so it is absent from the top-level
 * `node_modules`. Dev mode aliases it to this real path so that the worker
 * entry it creates via `new URL('./assets/…', import.meta.url)` is served by
 * Vite's asset pipeline instead of resolving under `.vite/deps`.
 */
const paddleOcrJsEntry = (() => {
  try {
    const pluginPkg = realpathSync(
      resolve(__dirname, 'node_modules/@mlightcad/cad-paddleocr-plugin/package.json')
    )
    // pnpm places the plugin's dependencies beside the real package dir.
    const candidates = [
      resolve(dirname(pluginPkg), '../../@paddleocr/paddleocr-js/dist/index.mjs'),
      resolve(__dirname, 'node_modules/@paddleocr/paddleocr-js/dist/index.mjs')
    ]
    for (const candidate of candidates) {
      if (existsSync(candidate)) return realpathSync(candidate)
    }
  } catch {
    /* optional peer: OCR stays unavailable in dev */
  }
  return undefined
})()

const PDF_PLUGIN_ENTRY =
  './node_modules/@mlightcad/cad-pdf-plugin/dist/cad-pdf-plugin.js'
const PDF_WORKER_FILE = 'pdf.worker.mjs'
const PDF_WORKER_SRC = `./node_modules/.cache/mlightcad-studio/${PDF_WORKER_FILE}`

/**
 * cad-pdf-plugin 1.8.0 publishes PDF.js's worker as an inline data: URL.
 * WebView2 cannot dynamically import that URL, making PDF.js fall back to its
 * fake worker and report an error. Extract the shipped worker into a regular
 * same-origin asset and point the plugin's worker URL at it, leaving the
 * dependency untouched on disk.
 */
const pdfWorker = (() => {
  const entryPath = resolve(__dirname, PDF_PLUGIN_ENTRY)
  if (!existsSync(entryPath)) return undefined
  const entry = readFileSync(entryPath, 'utf8')
  const chunkName = entry.match(
    /from "(\.\/cad-pdf-plugin-cad-pdf-plugin-[^"]+\.js)"/
  )?.[1]

  const chunkPath = chunkName
    ? realpathSync(resolve(dirname(entryPath), chunkName))
    : ''
  const chunk = chunkPath ? readFileSync(chunkPath, 'utf8') : ''
  const inlineWorker = chunk.match(
    /const ([\w$]+) = new URL\("data:text\/javascript;base64,([^"]+)", import\.meta\.url\)/
  )
  if (!chunkPath || !inlineWorker) {
    console.warn(
      '[mlightcad-studio] Could not extract the cad-pdf-plugin worker; ' +
        'PDF import keeps using the inline data: URL and may fail in WebView2.'
    )
    return undefined
  }

  const outputPath = resolve(__dirname, PDF_WORKER_SRC)
  mkdirSync(dirname(outputPath), { recursive: true })
  writeFileSync(outputPath, Buffer.from(inlineWorker[2], 'base64'))
  return { chunkPath, declaration: inlineWorker[0], urlVariable: inlineWorker[1] }
})()

const pdfWorkerUrlPlugin = {
  name: 'pdf-worker-url',
  enforce: 'pre' as const,
  transform(code: string, id: string) {
    if (!pdfWorker || resolve(id) !== pdfWorker.chunkPath) return null

    // Rewrite the declaration itself rather than only the later
    // `workerSrc = <var>.href` assignment: dropping the multi-megabyte base64
    // literal entirely avoids leaving it in the bundle as dead code.
    const declaration = `const ${pdfWorker.urlVariable} = new URL("./assets/${PDF_WORKER_FILE}", document.baseURI)`
    if (!code.includes(pdfWorker.declaration)) return null
    return { code: code.replace(pdfWorker.declaration, declaration), map: null }
  }
}

/**
 * Packages that the viewer loads lazily through dynamic `import()`.
 *
 * They are listed in `optimizeDeps.exclude` so dev mode serves them as-is
 * instead of pre-bundling every vendor chunk up front.
 */
const LAZY_VIEWER_PACKAGES = [
  '@mlightcad/cad-agent-plugin',
  '@mlightcad/cad-editor',
  '@mlightcad/cad-html-plugin',
  '@mlightcad/cad-pdf-plugin',
  '@mlightcad/cad-simple-viewer',
  '@mlightcad/cad-svg-plugin',
  '@mlightcad/pdf-renderer',
  '@mlightcad/three-renderer'
]

export default defineConfig(({ command, mode }) => {
  const hasViewerRuntime = existsSync(resolve(__dirname, VIEWER_RUNTIME_SRC))
  if (!hasViewerRuntime) {
    console.warn(
      `[mlightcad-studio] ${VIEWER_RUNTIME_FILE} not found — HTML export will be unavailable. ` +
        'Opening DXF/DWG does not require this file.'
    )
  }
  const hasLibreDwgWasm = existsSync(resolve(__dirname, LIBREDWG_WASM_SRC))
  if (!onnxRuntimeDist) {
    console.warn(
      '[mlightcad-studio] onnxruntime-web not found — PaddleOCR wasm will be unavailable. ' +
        'Reinstall @mlightcad/cad-paddleocr-plugin to enable local OCR.'
    )
  }

  const plugins = [
    vue(),
    ...(pdfWorker ? [pdfWorkerUrlPlugin] : []),
    viteStaticCopy({
      targets: [
        ...(pdfWorker
          ? [
              {
                src: PDF_WORKER_SRC,
                dest: 'assets',
                rename: { stripBase: true as const }
              }
            ]
          : []),
        {
          src: MTEXT_WORKER_SRC,
          dest: 'assets',
          rename: { stripBase: true as const }
        },
        {
          src: LIBREDWG_WORKER_SRC,
          dest: 'assets',
          rename: { stripBase: true as const }
        },
        // The wasm file must sit next to the LibreDWG parser worker.
        ...(hasLibreDwgWasm
          ? [
              {
                src: LIBREDWG_WASM_SRC,
                dest: 'assets',
                rename: { stripBase: true as const }
              }
            ]
          : []),
        ...(hasViewerRuntime
          ? [
              {
                src: VIEWER_RUNTIME_SRC,
                dest: 'assets',
                rename: { stripBase: true as const }
              }
            ]
          : []),
        // PaddleOCR resolves `./vendor/onnxruntime/` against the page base.
        ...(onnxRuntimeDist
          ? ORT_WASM_FILES.map(file => ({
              src: `${onnxRuntimeDist}/${file}`,
              dest: 'vendor/onnxruntime',
              rename: { stripBase: true as const }
            }))
          : [])
      ]
    })
  ]

  if (mode === 'analyze') {
    plugins.push(visualizer())
  }

  // Redirect bare `dayjs` imports to the ESM build in dev (see dayjsEsmResolver).
  if (command === 'serve' && dayjsEsmDir) {
    plugins.push(dayjsEsmResolver(dayjsEsmDir))
  }

  return {
    // Relative base keeps worker/asset URLs valid under Tauri's custom protocol.
    base: './',
    clearScreen: false,
    envPrefix: ['VITE_', 'TAURI_ENV_*'],
    resolve: {
      // Resolve `three` / renderer entries from this package so nested imports
      // inside the viewer's prebuilt dist still resolve under pnpm. Bare
      // `dayjs` imports are redirected to the ESM build by the dev-only
      // `dayjsEsmResolver` plugin (registered above) instead of an alias,
      // because the ESM layout mixes files and plugin directories.
      alias: [
        // The published `development` condition of this subpath points at
        // `src/file-open-panel.ts`, which imports files that are not shipped in
        // the npm package. Pin it to the prebuilt bundle so dev mode matches the
        // production resolve (`default` condition).
        {
          find: '@mlightcad/cad-simple-viewer/file-open-panel',
          replacement: resolve(
            __dirname,
            'node_modules/@mlightcad/cad-simple-viewer/dist/cad-simple-viewer-file-open-panel.js'
          )
        },
        ...examplePeerPackageAliases(__dirname),
        ...(command === 'serve' && paddleOcrJsEntry
          ? [{ find: '@paddleocr/paddleocr-js', replacement: paddleOcrJsEntry }]
          : [])
      ]
    },
    optimizeDeps: {
      // Pre-bundle the PDF stack so the first lazy import of the PDF plugin
      // does not trigger a Vite optimizeDeps full-page reload.
      include:
        command === 'serve'
          ? [
              '@mlightcad/pdf-renderer > pdf-lib',
              '@mlightcad/pdf-renderer > @pdf-lib/fontkit',
              '@mlightcad/pdf-renderer > pdf-lib > @pdf-lib/standard-fonts',
              '@mlightcad/pdf-renderer > pdf-lib > @pdf-lib/upng',
              '@mlightcad/pdf-renderer > pako'
            ]
          : [],
      exclude:
        command === 'serve'
          ? [
              ...LAZY_VIEWER_PACKAGES,
              // Served from their real package paths: pre-bundling relocates
              // PaddleOCR.js's `new URL('./assets/worker-entry…')` under
              // `.vite/deps`, where the 11 MB worker file does not exist.
              '@mlightcad/cad-paddleocr-plugin',
              '@paddleocr/paddleocr-js'
            ]
          : []
    },
    server: {
      port: 5173,
      strictPort: true,
      watch: {
        ignored: ['**/src-tauri/**']
      }
    },
    build: {
      outDir: 'dist',
      // Viewer overlays and dialogs must not wait for lazy component CSS.
      // Keep every style in the render-blocking entry stylesheet; JS stays split.
      cssCodeSplit: false,
      modulePreload: false,
      minify: true,
      rollupOptions: {
        input: {
          main: 'index.html'
        },
        output: exampleRollupOutput
      }
    },
    plugins
  }
})
