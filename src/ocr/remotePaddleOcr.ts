const PADDLE_OCR_MODULE_URL =
  'https://cdn.jsdelivr.net/npm/@paddleocr/paddleocr-js@0.4.2/+esm'
const PADDLE_OCR_WORKER_URL =
  'https://cdn.jsdelivr.net/npm/@paddleocr/paddleocr-js@0.4.2/dist/assets/worker-entry-C9UNuyOJ.js'
// The published worker embeds ORT 1.24.3, so use the matching WASM build.
const ORT_WASM_PATHS =
  'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.24.3/dist/'

interface PaddleOcrCreateOptions {
  worker?: boolean | { createWorker?: () => Worker }
  ortOptions?: Record<string, unknown>
  [key: string]: unknown
}

interface RemotePaddleOcrModule {
  PaddleOCR: {
    create(options: PaddleOcrCreateOptions): Promise<unknown>
  }
}

let remoteModulePromise: Promise<RemotePaddleOcrModule> | undefined

function loadRemotePaddleOcr(): Promise<RemotePaddleOcrModule> {
  if (!remoteModulePromise) {
    remoteModulePromise = import(/* @vite-ignore */ PADDLE_OCR_MODULE_URL)
      .then(module => module as RemotePaddleOcrModule)
      .catch(error => {
        remoteModulePromise = undefined
        throw error
      })
  }
  return remoteModulePromise
}

function createRemoteWorker(): Worker {
  // A blob module bypasses the cross-origin restriction on new Worker(cdnUrl).
  // The imported worker keeps its own import.meta.url pointing at the CDN.
  const source = `import ${JSON.stringify(PADDLE_OCR_WORKER_URL)};`
  const url = URL.createObjectURL(
    new Blob([source], { type: 'text/javascript' })
  )
  const worker = new Worker(url, { type: 'module' })
  // Do not revoke right after construction: some WebViews fail before they
  // start fetching the script. Release the blob URL once the worker posts a
  // message or errors.
  const release = () => URL.revokeObjectURL(url)
  worker.addEventListener('message', release, { once: true })
  worker.addEventListener('error', release, { once: true })
  return worker
}

/** Minimal adapter shape for cad-paddleocr-plugin's dynamic engine import. */
export const PaddleOCR = {
  async create(options: PaddleOcrCreateOptions = {}): Promise<unknown> {
    const { PaddleOCR: RemotePaddleOCR } = await loadRemotePaddleOcr()
    return RemotePaddleOCR.create({
      ...options,
      worker: { createWorker: createRemoteWorker },
      ortOptions: {
        ...(options.ortOptions ?? {}),
        wasmPaths: ORT_WASM_PATHS
      }
    })
  }
}
