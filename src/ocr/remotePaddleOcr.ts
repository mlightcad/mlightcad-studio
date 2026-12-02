const PADDLE_OCR_MODULE_URL =
  'https://cdn.jsdelivr.net/npm/@paddleocr/paddleocr-js@0.4.2/+esm'
const PADDLE_OCR_WORKER_URL =
  'https://cdn.jsdelivr.net/npm/@paddleocr/paddleocr-js@0.4.2/dist/assets/worker-entry-C9UNuyOJ.js'
// 已发布的 Worker 内嵌 ORT 1.24.3，因此使用与之匹配的 WASM。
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
  // Blob 模块可绕过 new Worker(cdnUrl) 的跨域限制。
  // 被导入的 Worker 仍保留指向 CDN 的 import.meta.url。
  const source = `import ${JSON.stringify(PADDLE_OCR_WORKER_URL)};`
  const url = URL.createObjectURL(
    new Blob([source], { type: 'text/javascript' })
  )
  const worker = new Worker(url, { type: 'module' })
  // 不能在构造后立刻 revoke：部分 WebView 尚未开始拉取脚本就会失败。
  // Worker 成功发出消息或报错后再释放 Blob URL。
  const release = () => URL.revokeObjectURL(url)
  worker.addEventListener('message', release, { once: true })
  worker.addEventListener('error', release, { once: true })
  return worker
}

/** 供 cad-paddleocr-plugin 动态导入引擎时使用的最小适配接口。 */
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
