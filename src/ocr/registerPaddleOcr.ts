import {
  AcApDocManager,
  AcApI18n,
  AcApProgress,
  AcApTextRecognitionService,
  type AcApTextBatchRecognitionRequest,
  type AcApTextRecognitionRequest
} from '@mlightcad/cad-simple-viewer'

/** 与服务包一致的识别器 id。 */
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
 * 延迟显示加载遮罩：缓存命中时 OCR 很快完成，避免只闪一下。
 * 覆盖引擎脚本、ONNX WASM、模型下载与初始化阶段。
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
    // 先确保引擎（远程 ESM、Worker、WASM、模型）就绪，再切到识别阶段。
    await module.acapPaddleOcrEnsureEngine(locale, signal)
    progress.setMessage(AcApI18n.t(I18N_KEYS.progressRecognize))
    return await work(module)
  } finally {
    progress.dispose()
  }
}

export interface RegisterLazyPaddleOcrOptions {
  /** 兼容编辑器传入的本地 WASM 路径；远程适配器会使用 CDN 地址。 */
  wasmPaths?: string
}

/**
 * 本应用的 PaddleOCR 注册入口。
 *
 * 替代 `@mlightcad/cad-paddleocr-plugin/register`：识别期间显示加载遮罩，
 * 让用户知道首次联网下载 WASM/模型不是卡死。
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
