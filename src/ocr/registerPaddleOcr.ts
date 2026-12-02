import {
  AcApDocManager,
  AcApI18n,
  AcApProgress,
  AcApTextRecognitionService,
  type AcApTextBatchRecognitionRequest,
  type AcApTextRecognitionRequest
} from '@mlightcad/cad-simple-viewer'

/** Recognizer id that matches the plugin package. */
const PADDLE_OCR_SERVICE_ID = 'paddleocr'
const I18N_KEYS = {
  label: 'main.paddleocr.ocrLabel',
  progressEngine: 'main.paddleocr.progressEngine',
  progressRecognize: 'main.paddleocr.progressRecognize'
} as const

const messages = {
  en: {
    ocrLabel: 'PaddleOCR',
    progressEngine:
      'Loading OCR engine and models (first use needs a network download)…',
    progressRecognize: 'Recognizing text…'
  },
  zh: {
    ocrLabel: 'PaddleOCR',
    progressEngine: '正在加载 OCR 引擎与识别模型（首次使用需联网下载，之后使用缓存）…',
    progressRecognize: '正在识别文字…'
  },
  ja: {
    ocrLabel: 'PaddleOCR',
    progressEngine:
      'OCR エンジンとモデルを読み込み中（初回はネットワークからのダウンロードが必要です）…',
    progressRecognize: '文字を認識中…'
  },
  ko: {
    ocrLabel: 'PaddleOCR',
    progressEngine:
      'OCR 엔진 및 모델 로드 중(첫 사용 시 네트워크 다운로드 필요)…',
    progressRecognize: '텍스트 인식 중…'
  },
  tr: {
    ocrLabel: 'PaddleOCR',
    progressEngine:
      'OCR motoru ve modeller yükleniyor (ilk kullanımda ağdan indirme gerekir)…',
    progressRecognize: 'Metin tanınıyor…'
  },
  cs: {
    ocrLabel: 'PaddleOCR',
    progressEngine:
      'Načítání OCR enginu a modelů (první použití vyžaduje stažení ze sítě)…',
    progressRecognize: 'Rozpoznávání textu…'
  },
  ar: {
    ocrLabel: 'PaddleOCR',
    progressEngine:
      'جارٍ تحميل محرك OCR والنماذج (أول استخدام يتطلب التنزيل من الشبكة)…',
    progressRecognize: 'جارٍ التعرف على النص…'
  }
} as const

let i18nRegistered = false

function registerProgressMessages(): void {
  if (i18nRegistered) return
  i18nRegistered = true
  for (const [locale, text] of Object.entries(messages)) {
    AcApI18n.mergeLocaleMessage(locale as keyof typeof messages, {
      main: { paddleocr: text }
    })
  }
}

/**
 * Shows the loading overlay after a short delay so a cache hit does not make it
 * flash. Covers the engine script, ONNX WASM, and model download/init phases.
 */
function showOcrProgress(): {
  setMessage: (text: string) => void
  dispose: () => void
} {
  const manager = AcApDocManager.tryGetInstance()
  let fallback: AcApProgress | undefined
  let base = AcApI18n.t(I18N_KEYS.progressEngine)
  let visible = false
  const startedAt = Date.now()

  const apply = (text: string) => {
    if (manager) manager.setBusyIndicatorMessage(text)
    else fallback?.setMessage(text)
  }
  const compose = () =>
    `${base} · ${Math.floor((Date.now() - startedAt) / 1000)}s`

  const showTimer = window.setTimeout(() => {
    visible = true
    if (manager) {
      manager.showBusyIndicator(compose())
    } else {
      fallback = new AcApProgress({ host: document.body, message: compose() })
      fallback.show()
    }
  }, 250)

  const ticker = window.setInterval(() => {
    if (visible) apply(compose())
  }, 1000)

  return {
    setMessage(text: string) {
      base = text
      if (visible) apply(compose())
    },
    dispose() {
      window.clearTimeout(showTimer)
      window.clearInterval(ticker)
      if (!visible) return
      if (manager) manager.hideBusyIndicator()
      else {
        fallback?.hide()
        fallback?.destroy()
      }
    }
  }
}

type PaddleOcrModule = typeof import('@mlightcad/cad-paddleocr-plugin')

async function loadPaddleOcrModule(): Promise<PaddleOcrModule> {
  return import('@mlightcad/cad-paddleocr-plugin')
}

async function runWithProgress<T>(
  locale: string | undefined,
  signal: AbortSignal | undefined,
  work: (module: PaddleOcrModule) => Promise<T>
): Promise<T> {
  const progress = showOcrProgress()
  try {
    const module = await loadPaddleOcrModule()
    // Ensure the engine is ready (remote ESM, worker, WASM, models) first.
    await module.acapPaddleOcrEnsureEngine(locale, signal)
    progress.setMessage(AcApI18n.t(I18N_KEYS.progressRecognize))
    return await work(module)
  } finally {
    progress.dispose()
  }
}

export interface RegisterLazyPaddleOcrOptions {
  /** Accepted for the editor's local WASM path; the remote adapter uses the CDN. */
  wasmPaths?: string
}

/**
 * PaddleOCR registration entry point for this app.
 *
 * Replaces `@mlightcad/cad-paddleocr-plugin/register` so a loading overlay is
 * shown during recognition, telling the user that the first-run WASM/model
 * download is not a hang.
 */
export function registerLazyPaddleOcrPlugin(
  _pluginManager: unknown,
  _options: RegisterLazyPaddleOcrOptions = {}
): void {
  registerProgressMessages()
  AcApTextRecognitionService.register({
    id: PADDLE_OCR_SERVICE_ID,
    label: () => AcApI18n.t(I18N_KEYS.label),
    keyword: () => ({
      display: 'PaddleOCR(P)',
      local: 'PaddleOCR',
      global: 'PaddleOcr'
    }),
    isAvailable: () => true,
    recognize: (request: AcApTextRecognitionRequest) =>
      runWithProgress(request.locale, request.signal, module =>
        module.acapPaddleOcrRecognizeText(request)
      ),
    recognizeBatch: (request: AcApTextBatchRecognitionRequest) =>
      runWithProgress(request.locale, request.signal, module =>
        module.acapPaddleOcrRecognizeTextBatch(request)
      )
  })
}
