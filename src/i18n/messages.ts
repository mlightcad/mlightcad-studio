export interface NavMessages {
  home: string
  fonts: string
  about: string
}

export interface FontsMessages {
  pageTitle: string
  intro: string
  folderLabel: string
  placeholder: string
  choose: string
  apply: string
  rescan: string
  clear: string
  notConfigured: string
  desktopOnly: string
  localBenefit: string
  scanning: string
  noFonts: string
  fontsFound: string
  shxCount: string
  meshCount: string
  detected: string
  applyHint: string
  getFonts: string
  scanFailed: string
  dlTitle: string
  dlDesc: string
  dlStart: string
  dlPreparing: string
  dlSummary: string
  dlNone: string
  dlDone: string
  dlCancelled: string
  dlFailed: string
  dlNetworkHint: string
  dlRetry: string
  dlCancelDownload: string
  dlClose: string
  dlUseFolder: string
}

export interface WelcomeMessages {
  subtitle: string
  open: string
  newDrawing: string
  recent: string
  noRecent: string
  noRecentHint: string
  clearRecent: string
  more: string
  remove: string
  copyPath: string
  copied: string
}

export interface AboutMessages {
  pageTitle: string
  tagline: string
  description: string
  badgeOpenSource: string
  badgeBrowserNative: string
  badgeDataSafe: string
  advantages: string
  advantageNoServer: string
  advantageNoServerDesc: string
  advantageLocalData: string
  advantageLocalDataDesc: string
  advantageReady: string
  advantageReadyDesc: string
  ecosystem: string
  productViewer: string
  productViewerDesc: string
  productEditor: string
  productEditorDesc: string
  productSdk: string
  productSdkDesc: string
  productEngine: string
  productEngineDesc: string
  website: string
  docs: string
  github: string
  copyright: string
}

export interface MenuMessages {
  file: string
  open: string
  newDrawing: string
  closeDrawing: string
  openRecent: string
  noRecent: string
  clearRecent: string
  view: string
  reload: string
  fullscreen: string
  help: string
  homepage: string
  guide: string
  about: string
}

export interface DialogMessages {
  cadDrawings: string
  loadViewerFailed: string
  unsupportedFileType: string
  openFailed: string
  aboutDescription: string
  aboutDwg: string
}

export interface SidebarMessages {
  hide: string
  show: string
}

export interface HostMessages {
  language: string
  footTagline: string
  sidebar: SidebarMessages
  nav: NavMessages
  welcome: WelcomeMessages
  fonts: FontsMessages
  about: AboutMessages
  preparing: string
  menu: MenuMessages
  dialog: DialogMessages
}

export type AppLocale = 'en' | 'zh' | 'ja' | 'ko' | 'tr' | 'cs' | 'ar'

/** Native language names, aligned with cad-viewer's LOCALE_OPTIONS. */
export const LOCALE_OPTIONS: ReadonlyArray<{
  locale: AppLocale
  label: string
}> = [
  { locale: 'en', label: 'English' },
  { locale: 'zh', label: '简体中文' },
  { locale: 'ja', label: '日本語' },
  { locale: 'ko', label: '한국어' },
  { locale: 'tr', label: 'Türkçe' },
  { locale: 'cs', label: 'Čeština' },
  { locale: 'ar', label: 'العربية' }
]

const en: HostMessages = {
  language: 'Language',
  footTagline: 'Built for CAD Developers',
  sidebar: {
    hide: 'Hide sidebar',
    show: 'Show sidebar'
  },
  nav: {
    home: 'Home',
    fonts: 'Local Fonts',
    about: 'About'
  },
  fonts: {
    pageTitle: 'Local Fonts',
    intro:
      'Load SHX and TrueType fonts from a folder on this computer. Local files are used before the online font repository.',
    folderLabel: 'Font folder',
    placeholder: 'Choose a folder or paste its full path',
    choose: 'Choose folder…',
    apply: 'Apply',
    rescan: 'Rescan',
    clear: 'Use online fonts only',
    notConfigured:
      'No local font folder configured. Fonts are loaded from the online repository.',
    desktopOnly:
      'A local font folder is only available in the desktop app.',
    localBenefit:
      'Local fonts open drawings faster and work fully offline. Without them, the required fonts are downloaded on demand over the network.',
    scanning: 'Scanning folder…',
    noFonts: 'No supported font files were found in this folder.',
    fontsFound: '{count} font files found',
    shxCount: 'SHX: {count}',
    meshCount: 'TrueType/OpenType: {count}',
    detected: 'Detected fonts',
    applyHint:
      'Fonts added to the folder are picked up the next time you open or create a drawing.',
    getFonts: 'Download fonts from GitHub',
    scanFailed: 'Could not read this folder:',
    dlTitle: 'Download Fonts',
    dlDesc:
      'Download fonts from the online repository (GitHub) into a folder on this computer so drawings render even when offline.',
    dlStart: 'Start download',
    dlPreparing: 'Fetching font list…',
    dlSummary:
      '{count} font file(s) to download · {skipped} already in the folder',
    dlNone: 'All fonts from the online catalog already exist in this folder.',
    dlDone: 'Downloaded {count} font file(s) · {skipped} skipped',
    dlCancelled: 'Download cancelled — {count} file(s) completed',
    dlFailed: '{count} file(s) failed to download:',
    dlNetworkHint:
      'Could not reach the font repository (GitHub / jsDelivr). Check your internet connection or VPN/proxy settings, then try again.',
    dlRetry: 'Retry',
    dlCancelDownload: 'Cancel download',
    dlClose: 'Close',
    dlUseFolder: 'Use this folder'
  },
  welcome: {
    subtitle: 'Open a DWG or DXF drawing and start efficient CAD work',
    open: 'Open Drawing…',
    newDrawing: 'New Drawing',
    recent: 'Recent',
    noRecent: 'No recent drawings',
    noRecentHint: 'Drawings you open will appear here.',
    clearRecent: 'Clear',
    more: 'More actions',
    remove: 'Remove from list',
    copyPath: 'Copy path',
    copied: 'Copied'
  },
  about: {
    pageTitle: 'About MLightCAD Studio',
    tagline: 'Web CAD Infrastructure for DWG & DXF',
    description: 'An open CAD platform for developers and professionals.',
    badgeOpenSource: 'OPEN SOURCE',
    badgeBrowserNative: 'BROWSER-NATIVE',
    badgeDataSafe: 'DATA SAFE',
    advantages: 'Highlights',
    advantageNoServer: 'No CAD server',
    advantageNoServerDesc: 'DWG/DXF is parsed and rendered locally.',
    advantageLocalData: 'Drawings stay on-device',
    advantageLocalDataDesc: 'Nothing is uploaded — design data stays private.',
    advantageReady: 'Ready out of the box',
    advantageReadyDesc: 'No extra CAD software to install.',
    ecosystem: 'Product ecosystem',
    productViewer: 'CAD Viewer',
    productViewerDesc: 'View and review',
    productEditor: 'CAD Editor',
    productEditorDesc: 'Edit in the browser',
    productSdk: 'CAD SDK',
    productSdkDesc: 'Embed into your product',
    productEngine: 'DWG Engine',
    productEngineDesc: 'Commercial-grade DWG engine',
    website: 'Website',
    docs: 'Documentation',
    github: 'GitHub',
    copyright: '© MLightCAD · Built for CAD developers'
  },
  preparing: 'Preparing viewer…',
  menu: {
    file: 'File',
    open: 'Open…',
    newDrawing: 'New Drawing',
    closeDrawing: 'Close Drawing',
    openRecent: 'Open Recent',
    noRecent: 'No Recent Drawings',
    clearRecent: 'Clear Recent Drawings',
    view: 'View',
    reload: 'Reload',
    fullscreen: 'Toggle Fullscreen',
    help: 'Help',
    homepage: 'Project Homepage',
    guide: 'User Guide',
    about: 'About'
  },
  dialog: {
    cadDrawings: 'CAD Drawings',
    loadViewerFailed: 'Failed to load the CAD viewer module.',
    unsupportedFileType: 'Unsupported file type:',
    openFailed: 'Failed to open drawing:',
    aboutDescription:
      'Desktop edition of MLightCAD — a fully offline DWG/DXF viewer and editor powered by a browser rendering engine.',
    aboutDwg: 'DWG support is provided by LibreDWG (GPL).'
  }
}

const zh: HostMessages = {
  language: '语言',
  footTagline: '为 CAD 开发者而生',
  sidebar: {
    hide: '隐藏侧边栏',
    show: '显示侧边栏'
  },
  nav: {
    home: '首页',
    fonts: '本地字体',
    about: '关于'
  },
  fonts: {
    pageTitle: '本地字体库',
    intro:
      '从本机文件夹加载 SHX 与 TrueType 字体。本地字体优先于在线字体仓库使用。',
    folderLabel: '字体文件夹',
    placeholder: '选择文件夹，或粘贴完整路径',
    choose: '选择文件夹…',
    apply: '应用',
    rescan: '重新扫描',
    clear: '仅使用在线字体',
    notConfigured: '尚未配置本地字体文件夹，字体将从在线仓库加载。',
    desktopOnly: '本地字体文件夹仅在桌面版中可用。',
    localBenefit:
      '使用本地字体可以更快地打开图纸，而且完全无需联网；否则将需要联网，按需下载所需字体。',
    scanning: '正在扫描文件夹…',
    noFonts: '该文件夹中没有找到受支持的字体文件。',
    fontsFound: '共找到 {count} 个字体文件',
    shxCount: 'SHX：{count}',
    meshCount: 'TrueType/OpenType：{count}',
    detected: '已识别的字体',
    applyHint: '向该文件夹添加字体后，下次打开或新建图纸时即可使用。',
    getFonts: '从 GitHub 下载字体',
    scanFailed: '无法读取该文件夹：',
    dlTitle: '下载字体',
    dlDesc: '将在线字体仓库（GitHub）中的字体下载到本机文件夹，离线时也能正常显示文字。',
    dlStart: '开始下载',
    dlPreparing: '正在获取字体列表…',
    dlSummary: '待下载 {count} 个字体文件 · 已存在 {skipped} 个',
    dlNone: '在线字体库中的字体已全部存在于该文件夹。',
    dlDone: '已下载 {count} 个字体文件 · 跳过 {skipped} 个',
    dlCancelled: '下载已取消 — 已完成 {count} 个文件',
    dlFailed: '{count} 个文件下载失败：',
    dlNetworkHint:
      '无法访问字体仓库（GitHub / jsDelivr）。请检查网络连接或 VPN/代理设置后重试。',
    dlRetry: '重试',
    dlCancelDownload: '取消下载',
    dlClose: '关闭',
    dlUseFolder: '使用该文件夹'
  },
  welcome: {
    subtitle: '打开 DWG 或 DXF 图纸，开始高效的 CAD 工作',
    open: '打开图纸…',
    newDrawing: '新建图纸',
    recent: '最近打开',
    noRecent: '暂无最近打开的图纸',
    noRecentHint: '打开图纸后，将显示在这里。',
    clearRecent: '清空记录',
    more: '更多操作',
    remove: '从列表中移除',
    copyPath: '复制路径',
    copied: '已复制'
  },
  about: {
    pageTitle: '关于 MLightCAD Studio',
    tagline: '面向 DWG 与 DXF 的 Web CAD 基础设施',
    description: '面向开发者与专业用户的开放式 CAD 技术平台',
    badgeOpenSource: '开源',
    badgeBrowserNative: '浏览器原生',
    badgeDataSafe: '数据安全',
    advantages: '核心优势',
    advantageNoServer: '无需 CAD 服务器',
    advantageNoServerDesc: 'DWG/DXF 在本地解析与渲染',
    advantageLocalData: '图纸数据留在本机',
    advantageLocalDataDesc: '无需上传，保护设计数据',
    advantageReady: '开箱即用',
    advantageReadyDesc: '无需安装额外 CAD 软件',
    ecosystem: '产品生态',
    productViewer: 'CAD Viewer',
    productViewerDesc: '浏览与审阅',
    productEditor: 'CAD Editor',
    productEditorDesc: '在线编辑',
    productSdk: 'CAD SDK',
    productSdkDesc: '集成到自己的产品',
    productEngine: 'DWG Engine',
    productEngineDesc: '商业级 DWG 引擎',
    website: '官方网站',
    docs: '文档中心',
    github: 'GitHub',
    copyright: '© MLightCAD · 为 CAD 开发者而生'
  },
  preparing: '正在准备查看器…',
  menu: {
    file: '文件',
    open: '打开…',
    newDrawing: '新建图纸',
    closeDrawing: '关闭图纸',
    openRecent: '打开最近文件',
    noRecent: '没有最近打开的图纸',
    clearRecent: '清空最近打开',
    view: '视图',
    reload: '重新加载',
    fullscreen: '切换全屏',
    help: '帮助',
    homepage: '项目主页',
    guide: '用户指南',
    about: '关于'
  },
  dialog: {
    cadDrawings: 'CAD 图纸',
    loadViewerFailed: '无法加载 CAD 查看器模块。',
    unsupportedFileType: '不支持的文件类型：',
    openFailed: '无法打开图纸：',
    aboutDescription:
      'MLightCAD 桌面版——基于浏览器渲染引擎、完全离线运行的 DWG/DXF 查看与编辑工具。',
    aboutDwg: 'DWG 支持由 LibreDWG（GPL）提供。'
  }
}

const ja: HostMessages = {
  language: '言語',
  footTagline: '高速 · 高機能 · オープン',
  sidebar: {
    hide: 'サイドバーを隠す',
    show: 'サイドバーを表示'
  },
  nav: {
    home: 'ホーム',
    fonts: 'ローカルフォント',
    about: '概要'
  },
  fonts: {
    pageTitle: 'ローカルフォント',
    intro:
      'このコンピューターのフォルダーから SHX および TrueType フォントを読み込みます。ローカルファイルはオンラインのフォントリポジトリより優先されます。',
    folderLabel: 'フォントフォルダー',
    placeholder: 'フォルダーを選択するか、フルパスを貼り付けてください',
    choose: 'フォルダーを選択…',
    apply: '適用',
    rescan: '再スキャン',
    clear: 'オンラインフォントのみ使用',
    notConfigured:
      'ローカルフォントフォルダーが設定されていません。フォントはオンラインリポジトリから読み込まれます。',
    desktopOnly: 'ローカルフォントフォルダーはデスクトップ版でのみ使用できます。',
    localBenefit:
      'ローカルフォントを使うと図面をより速く開け、完全にオフラインで動作します。設定しない場合、必要なフォントは都度ネットワークからダウンロードされます。',
    scanning: 'フォルダーをスキャンしています…',
    noFonts: 'このフォルダーには対応するフォントファイルがありません。',
    fontsFound: '{count} 個のフォントファイルが見つかりました',
    shxCount: 'SHX：{count}',
    meshCount: 'TrueType/OpenType：{count}',
    detected: '検出されたフォント',
    applyHint:
      'フォルダーに追加したフォントは、次に図面を開くか新規作成したときに反映されます。',
    getFonts: 'GitHub からフォントをダウンロード',
    scanFailed: 'このフォルダーを読み取れませんでした：',
    dlTitle: 'フォントをダウンロード',
    dlDesc:
      'オンラインフォントリポジトリ（GitHub）からフォントをダウンロードし、オフラインでも図面を正しく表示できるようにします。',
    dlStart: 'ダウンロード開始',
    dlPreparing: 'フォント一覧を取得しています…',
    dlSummary: 'ダウンロード対象 {count} 件 · フォルダーに既存 {skipped} 件',
    dlNone: 'オンラインカタログのフォントはすべてこのフォルダーに存在します。',
    dlDone: '{count} 件のフォントをダウンロードしました · スキップ {skipped} 件',
    dlCancelled: 'ダウンロードをキャンセルしました — {count} 件完了',
    dlFailed: '{count} 件のファイルがダウンロードできませんでした：',
    dlNetworkHint:
      'フォントリポジトリ（GitHub / jsDelivr）に接続できません。ネットワーク接続や VPN・プロキシの設定を確認して、もう一度お試しください。',
    dlRetry: '再試行',
    dlCancelDownload: 'ダウンロードをキャンセル',
    dlClose: '閉じる',
    dlUseFolder: 'このフォルダーを使用'
  },
  welcome: {
    subtitle: 'DWG または DXF 図面を開いて、効率的な CAD 作業を始めましょう',
    open: '図面を開く…',
    newDrawing: '新規図面',
    recent: '最近開いた図面',
    noRecent: '最近開いた図面はありません',
    noRecentHint: '開いた図面がここに表示されます。',
    clearRecent: 'クリア',
    more: 'その他の操作',
    remove: 'リストから削除',
    copyPath: 'パスをコピー',
    copied: 'コピーしました'
  },
  about: {
    pageTitle: 'MLightCAD Studio について',
    tagline: 'DWG・DXF のための Web CAD 基盤',
    description: '開発者とプロフェッショナルのためのオープンな CAD プラットフォームです。',
    badgeOpenSource: 'オープンソース',
    badgeBrowserNative: 'ブラウザネイティブ',
    badgeDataSafe: 'データ安全',
    advantages: '主な特長',
    advantageNoServer: 'CAD サーバー不要',
    advantageNoServerDesc: 'DWG/DXF はローカルで解析・描画されます。',
    advantageLocalData: '図面はデバイス内に保持',
    advantageLocalDataDesc: 'アップロードは不要 — 設計データは保護されます。',
    advantageReady: 'すぐに使える',
    advantageReadyDesc: '追加の CAD ソフトウェアは不要です。',
    ecosystem: '製品エコシステム',
    productViewer: 'CAD Viewer',
    productViewerDesc: '表示とレビュー',
    productEditor: 'CAD Editor',
    productEditorDesc: 'ブラウザで編集',
    productSdk: 'CAD SDK',
    productSdkDesc: '自社製品に組み込み',
    productEngine: 'DWG Engine',
    productEngineDesc: '商用グレードの DWG エンジン',
    website: '公式サイト',
    docs: 'ドキュメント',
    github: 'GitHub',
    copyright: '© MLightCAD · CAD 開発者のために'
  },
  preparing: 'ビューアを準備しています…',
  menu: {
    file: 'ファイル',
    open: '開く…',
    newDrawing: '新規図面',
    closeDrawing: '図面を閉じる',
    openRecent: '最近使ったファイルを開く',
    noRecent: '最近の図面はありません',
    clearRecent: '最近の図面を消去',
    view: '表示',
    reload: '再読み込み',
    fullscreen: '全画面表示の切り替え',
    help: 'ヘルプ',
    homepage: 'プロジェクトのホームページ',
    guide: 'ユーザーガイド',
    about: '概要'
  },
  dialog: {
    cadDrawings: 'CAD 図面',
    loadViewerFailed: 'CAD ビューアモジュールを読み込めませんでした。',
    unsupportedFileType: 'サポートされていないファイル形式：',
    openFailed: '図面を開けませんでした：',
    aboutDescription:
      'MLightCAD のデスクトップ版 — ブラウザの描画エンジンを採用した、完全オフラインの DWG/DXF ビューア兼エディタです。',
    aboutDwg: 'DWG のサポートは LibreDWG（GPL）により提供されています。'
  }
}

const ko: HostMessages = {
  language: '언어',
  footTagline: '빠름 · 강력 · 개방',
  sidebar: {
    hide: '사이드바 숨기기',
    show: '사이드바 표시'
  },
  nav: {
    home: '홈',
    fonts: '로컬 글꼴',
    about: '정보'
  },
  fonts: {
    pageTitle: '로컬 글꼴',
    intro:
      '이 컴퓨터의 폴더에서 SHX 및 TrueType 글꼴을 불러옵니다. 로컬 파일이 온라인 글꼴 저장소보다 우선합니다.',
    folderLabel: '글꼴 폴더',
    placeholder: '폴더를 선택하거나 전체 경로를 붙여넣으세요',
    choose: '폴더 선택…',
    apply: '적용',
    rescan: '다시 검색',
    clear: '온라인 글꼴만 사용',
    notConfigured:
      '로컬 글꼴 폴더가 설정되지 않았습니다. 글꼴은 온라인 저장소에서 불러옵니다.',
    desktopOnly: '로컬 글꼴 폴더는 데스크톱 앱에서만 사용할 수 있습니다.',
    localBenefit:
      '로컬 글꼴을 사용하면 도면이 더 빨리 열리고 완전히 오프라인에서 작동합니다. 설정하지 않으면 필요한 글꼴을 네트워크에서 필요할 때마다 다운로드합니다.',
    scanning: '폴더를 검색하는 중…',
    noFonts: '이 폴더에서 지원되는 글꼴 파일을 찾지 못했습니다.',
    fontsFound: '글꼴 파일 {count}개를 찾았습니다',
    shxCount: 'SHX: {count}',
    meshCount: 'TrueType/OpenType: {count}',
    detected: '감지된 글꼴',
    applyHint:
      '폴더에 추가한 글꼴은 다음에 도면을 열거나 새로 만들 때 적용됩니다.',
    getFonts: 'GitHub에서 글꼴 다운로드',
    scanFailed: '이 폴더를 읽을 수 없습니다:',
    dlTitle: '글꼴 다운로드',
    dlDesc:
      '온라인 글꼴 저장소(GitHub)에서 글꼴을 다운로드하여 오프라인에서도 도면이 올바르게 표시되도록 합니다.',
    dlStart: '다운로드 시작',
    dlPreparing: '글꼴 목록을 가져오는 중…',
    dlSummary: '다운로드할 파일 {count}개 · 이미 있음 {skipped}개',
    dlNone: '온라인 카탈로그의 글꼴이 모두 이 폴더에 있습니다.',
    dlDone: '글꼴 {count}개를 다운로드했습니다 · 건너뜀 {skipped}개',
    dlCancelled: '다운로드가 취소되었습니다 — {count}개 완료',
    dlFailed: '{count}개 파일을 다운로드하지 못했습니다:',
    dlNetworkHint:
      '글꼴 저장소(GitHub / jsDelivr)에 연결할 수 없습니다. 네트워크 연결 또는 VPN/프록시 설정을 확인한 후 다시 시도하세요.',
    dlRetry: '다시 시도',
    dlCancelDownload: '다운로드 취소',
    dlClose: '닫기',
    dlUseFolder: '이 폴더 사용'
  },
  welcome: {
    subtitle: 'DWG 또는 DXF 도면을 열고 효율적인 CAD 작업을 시작하세요',
    open: '도면 열기…',
    newDrawing: '새 도면',
    recent: '최근 도면',
    noRecent: '최근에 연 도면이 없습니다',
    noRecentHint: '연 도면이 여기에 표시됩니다.',
    clearRecent: '지우기',
    more: '추가 작업',
    remove: '목록에서 제거',
    copyPath: '경로 복사',
    copied: '복사됨'
  },
  about: {
    pageTitle: 'MLightCAD Studio 정보',
    tagline: 'DWG 및 DXF를 위한 웹 CAD 인프라',
    description: '개발자와 전문가를 위한 개방형 CAD 플랫폼입니다.',
    badgeOpenSource: '오픈 소스',
    badgeBrowserNative: '브라우저 네이티브',
    badgeDataSafe: '데이터 보호',
    advantages: '주요 특징',
    advantageNoServer: 'CAD 서버 불필요',
    advantageNoServerDesc: 'DWG/DXF를 로컬에서 해석하고 렌더링합니다.',
    advantageLocalData: '도면은 기기에 보관됩니다',
    advantageLocalDataDesc: '업로드가 없으므로 설계 데이터가 안전하게 보호됩니다.',
    advantageReady: '바로 사용 가능',
    advantageReadyDesc: '추가 CAD 소프트웨어를 설치할 필요가 없습니다.',
    ecosystem: '제품 생태계',
    productViewer: 'CAD Viewer',
    productViewerDesc: '보기 및 검토',
    productEditor: 'CAD Editor',
    productEditorDesc: '브라우저에서 편집',
    productSdk: 'CAD SDK',
    productSdkDesc: '제품에 통합',
    productEngine: 'DWG Engine',
    productEngineDesc: '상용급 DWG 엔진',
    website: '공식 웹사이트',
    docs: '문서',
    github: 'GitHub',
    copyright: '© MLightCAD · CAD 개발자를 위해'
  },
  preparing: '뷰어를 준비하는 중…',
  menu: {
    file: '파일',
    open: '열기…',
    newDrawing: '새 도면',
    closeDrawing: '도면 닫기',
    openRecent: '최근 파일 열기',
    noRecent: '최근 도면 없음',
    clearRecent: '최근 도면 지우기',
    view: '보기',
    reload: '새로 고침',
    fullscreen: '전체 화면 전환',
    help: '도움말',
    homepage: '프로젝트 홈페이지',
    guide: '사용자 가이드',
    about: '정보'
  },
  dialog: {
    cadDrawings: 'CAD 도면',
    loadViewerFailed: 'CAD 뷰어 모듈을 불러오지 못했습니다.',
    unsupportedFileType: '지원하지 않는 파일 형식:',
    openFailed: '도면을 열지 못했습니다:',
    aboutDescription:
      'MLightCAD 데스크톱 에디션 — 브라우저 렌더링 엔진으로 구동되는 완전 오프라인 DWG/DXF 뷰어 및 편집기입니다.',
    aboutDwg: 'DWG 지원은 LibreDWG(GPL)에서 제공됩니다.'
  }
}

const tr: HostMessages = {
  language: 'Dil',
  footTagline: 'Hızlı · Güçlü · Açık',
  sidebar: {
    hide: 'Kenar çubuğunu gizle',
    show: 'Kenar çubuğunu göster'
  },
  nav: {
    home: 'Ana Sayfa',
    fonts: 'Yerel Yazı Tipleri',
    about: 'Hakkında'
  },
  fonts: {
    pageTitle: 'Yerel Yazı Tipleri',
    intro:
      'Bu bilgisayardaki bir klasörden SHX ve TrueType yazı tiplerini yükleyin. Yerel dosyalar çevrimiçi yazı tipi deposundan önce kullanılır.',
    folderLabel: 'Yazı tipi klasörü',
    placeholder: 'Bir klasör seçin veya tam yolu yapıştırın',
    choose: 'Klasör seç…',
    apply: 'Uygula',
    rescan: 'Yeniden tara',
    clear: 'Yalnızca çevrimiçi yazı tiplerini kullan',
    notConfigured:
      'Yerel yazı tipi klasörü ayarlanmadı. Yazı tipleri çevrimiçi depodan yüklenir.',
    desktopOnly: 'Yerel yazı tipi klasörü yalnızca masaüstü uygulamasında kullanılabilir.',
    localBenefit:
      'Yerel yazı tipleriyle çizimler daha hızlı açılır ve tamamen çevrimdışı çalışır. Aksi halde gereken yazı tipleri ağdan ihtiyaç anında indirilir.',
    scanning: 'Klasör taranıyor…',
    noFonts: 'Bu klasörde desteklenen yazı tipi dosyası bulunamadı.',
    fontsFound: '{count} yazı tipi dosyası bulundu',
    shxCount: 'SHX: {count}',
    meshCount: 'TrueType/OpenType: {count}',
    detected: 'Bulunan yazı tipleri',
    applyHint:
      'Klasöre eklenen yazı tipleri, bir sonraki çizim açma veya oluşturma işleminde kullanılır.',
    getFonts: 'Yazı tiplerini GitHub’dan indir',
    scanFailed: 'Bu klasör okunamadı:',
    dlTitle: 'Yazı tiplerini indir',
    dlDesc:
      'Çevrimiçi yazı tipi deposundaki (GitHub) yazı tiplerini bu bilgisayardaki bir klasöre indirin; çizimler çevrimdışıyken de doğru görüntülensin.',
    dlStart: 'İndirmeyi başlat',
    dlPreparing: 'Yazı tipi listesi alınıyor…',
    dlSummary: 'İndirilecek {count} dosya · klasörde mevcut {skipped}',
    dlNone: 'Çevrimiçi katalogtaki yazı tiplerinin tümü bu klasörde zaten var.',
    dlDone: '{count} yazı tipi dosyası indirildi · {skipped} atlandı',
    dlCancelled: 'İndirme iptal edildi — {count} dosya tamamlandı',
    dlFailed: '{count} dosya indirilemedi:',
    dlNetworkHint:
      'Yazı tipi deposuna (GitHub / jsDelivr) ulaşılamadı. İnternet bağlantınızı veya VPN/proxy ayarlarınızı kontrol edip tekrar deneyin.',
    dlRetry: 'Tekrar dene',
    dlCancelDownload: 'İndirmeyi iptal et',
    dlClose: 'Kapat',
    dlUseFolder: 'Bu klasörü kullan'
  },
  welcome: {
    subtitle: 'Bir DWG veya DXF çizimi açın, verimli CAD çalışmaya başlayın',
    open: 'Çizim Aç…',
    newDrawing: 'Yeni Çizim',
    recent: 'Son açılanlar',
    noRecent: 'Son açılan çizim yok',
    noRecentHint: 'Açtığınız çizimler burada görünür.',
    clearRecent: 'Temizle',
    more: 'Diğer işlemler',
    remove: 'Listeden kaldır',
    copyPath: 'Yolu kopyala',
    copied: 'Kopyalandı'
  },
  about: {
    pageTitle: 'MLightCAD Studio Hakkında',
    tagline: 'DWG ve DXF için Web CAD Altyapısı',
    description: 'Geliştiriciler ve profesyoneller için açık bir CAD platformu.',
    badgeOpenSource: 'AÇIK KAYNAK',
    badgeBrowserNative: 'TARAYICI YERELİ',
    badgeDataSafe: 'VERİ GÜVENLİ',
    advantages: 'Öne çıkanlar',
    advantageNoServer: 'CAD sunucusu gerekmez',
    advantageNoServerDesc: 'DWG/DXF yerel olarak ayrıştırılır ve işlenir.',
    advantageLocalData: 'Çizimler cihazınızda kalır',
    advantageLocalDataDesc: 'Hiçbir şey yüklenmez — tasarım verileriniz gizli kalır.',
    advantageReady: 'Kutudan çıkar çıkmaz çalışır',
    advantageReadyDesc: 'Ek CAD yazılımı kurmanıza gerek yok.',
    ecosystem: 'Ürün ekosistemi',
    productViewer: 'CAD Viewer',
    productViewerDesc: 'Görüntüle ve incele',
    productEditor: 'CAD Editor',
    productEditorDesc: 'Tarayıcıda düzenle',
    productSdk: 'CAD SDK',
    productSdkDesc: 'Ürününüze entegre edin',
    productEngine: 'DWG Engine',
    productEngineDesc: 'Ticari sınıf DWG motoru',
    website: 'Web sitesi',
    docs: 'Belgeler',
    github: 'GitHub',
    copyright: '© MLightCAD · CAD geliştiricileri için'
  },
  preparing: 'Görüntüleyici hazırlanıyor…',
  menu: {
    file: 'Dosya',
    open: 'Aç…',
    newDrawing: 'Yeni Çizim',
    closeDrawing: 'Çizimi Kapat',
    openRecent: 'Son Kullanılanları Aç',
    noRecent: 'Son Çizim Yok',
    clearRecent: 'Son Çizimleri Temizle',
    view: 'Görünüm',
    reload: 'Yeniden Yükle',
    fullscreen: 'Tam Ekranı Aç/Kapat',
    help: 'Yardım',
    homepage: 'Proje Ana Sayfası',
    guide: 'Kullanım Kılavuzu',
    about: 'Hakkında'
  },
  dialog: {
    cadDrawings: 'CAD Çizimleri',
    loadViewerFailed: 'CAD görüntüleyici modülü yüklenemedi.',
    unsupportedFileType: 'Desteklenmeyen dosya türü:',
    openFailed: 'Çizim açılamadı:',
    aboutDescription:
      'MLightCAD masaüstü sürümü — tarayıcı işleme motoruyla çalışan, tamamen çevrimdışı DWG/DXF görüntüleyici ve düzenleyici.',
    aboutDwg: 'DWG desteği LibreDWG (GPL) tarafından sağlanır.'
  }
}

const cs: HostMessages = {
  language: 'Jazyk',
  footTagline: 'Rychlý · Výkonný · Otevřený',
  sidebar: {
    hide: 'Skrýt postranní panel',
    show: 'Zobrazit postranní panel'
  },
  nav: {
    home: 'Domů',
    fonts: 'Místní fonty',
    about: 'O aplikaci'
  },
  fonts: {
    pageTitle: 'Místní fonty',
    intro:
      'Načítejte fonty SHX a TrueType z místní složky. Místní soubory mají přednost před online úložištěm fontů.',
    folderLabel: 'Složka fontů',
    placeholder: 'Vyberte složku nebo vložte úplnou cestu',
    choose: 'Vybrat složku…',
    apply: 'Použít',
    rescan: 'Znovu prohledat',
    clear: 'Používat pouze online fonty',
    notConfigured:
      'Není nastavena místní složka fontů. Fonty se načítají z online úložiště.',
    desktopOnly: 'Místní složka fontů je dostupná pouze v desktopové aplikaci.',
    localBenefit:
      'S místními fonty se výkresy otevírají rychleji a fungují zcela offline. V opačném případě se potřebné fonty stahují ze sítě podle potřeby.',
    scanning: 'Prohledávání složky…',
    noFonts: 'V této složce nebyly nalezeny podporované soubory fontů.',
    fontsFound: 'Nalezeno {count} souborů fontů',
    shxCount: 'SHX: {count}',
    meshCount: 'TrueType/OpenType: {count}',
    detected: 'Nalezené fonty',
    applyHint:
      'Fonty přidané do složky se použijí při příštím otevření nebo vytvoření výkresu.',
    getFonts: 'Stáhnout fonty z GitHubu',
    scanFailed: 'Tuto složku nelze přečíst:',
    dlTitle: 'Stáhnout fonty',
    dlDesc:
      'Stáhněte fonty z online úložiště (GitHub) do složky v počítači, aby se výkresy zobrazovaly správně i bez připojení.',
    dlStart: 'Spustit stahování',
    dlPreparing: 'Načítání seznamu fontů…',
    dlSummary: 'Ke stažení {count} souborů · ve složce již existuje {skipped}',
    dlNone: 'Všechny fonty z online katalogu už v této složce jsou.',
    dlDone: 'Staženo {count} souborů fontů · přeskočeno {skipped}',
    dlCancelled: 'Stahování zrušeno — dokončeno {count} souborů',
    dlFailed: '{count} souborů se nepodařilo stáhnout:',
    dlNetworkHint:
      'Úložiště fontů (GitHub / jsDelivr) je nedostupné. Zkontrolujte připojení k internetu nebo nastavení VPN/proxy a zkuste to znovu.',
    dlRetry: 'Zkusit znovu',
    dlCancelDownload: 'Zrušit stahování',
    dlClose: 'Zavřít',
    dlUseFolder: 'Použít tuto složku'
  },
  welcome: {
    subtitle: 'Otevřete výkres DWG nebo DXF a pusťte se do efektivní CAD práce',
    open: 'Otevřít výkres…',
    newDrawing: 'Nový výkres',
    recent: 'Nedávné',
    noRecent: 'Žádné nedávné výkresy',
    noRecentHint: 'Otevřené výkresy se zobrazí zde.',
    clearRecent: 'Vymazat',
    more: 'Další akce',
    remove: 'Odebrat ze seznamu',
    copyPath: 'Kopírovat cestu',
    copied: 'Zkopírováno'
  },
  about: {
    pageTitle: 'O aplikaci MLightCAD Studio',
    tagline: 'Webová CAD infrastruktura pro DWG a DXF',
    description: 'Otevřená CAD platforma pro vývojáře a profesionály.',
    badgeOpenSource: 'OPEN SOURCE',
    badgeBrowserNative: 'NATIVNÍ V PROHLÍŽEČI',
    badgeDataSafe: 'DATA V BEZPEČÍ',
    advantages: 'Přednosti',
    advantageNoServer: 'Bez CAD serveru',
    advantageNoServerDesc: 'DWG/DXF se zpracovává přímo lokálně.',
    advantageLocalData: 'Výkresy zůstávají v zařízení',
    advantageLocalDataDesc: 'Nic se nenahrává — vaše data zůstávají v soukromí.',
    advantageReady: 'Připraveno k použití',
    advantageReadyDesc: 'Není třeba instalovat další CAD software.',
    ecosystem: 'Produktový ekosystém',
    productViewer: 'CAD Viewer',
    productViewerDesc: 'Prohlížení a revize',
    productEditor: 'CAD Editor',
    productEditorDesc: 'Úpravy v prohlížeči',
    productSdk: 'CAD SDK',
    productSdkDesc: 'Vestavte do svého produktu',
    productEngine: 'DWG Engine',
    productEngineDesc: 'Komerční DWG engine',
    website: 'Web',
    docs: 'Dokumentace',
    github: 'GitHub',
    copyright: '© MLightCAD · Pro CAD vývojáře'
  },
  preparing: 'Příprava prohlížeče…',
  menu: {
    file: 'Soubor',
    open: 'Otevřít…',
    newDrawing: 'Nový výkres',
    closeDrawing: 'Zavřít výkres',
    openRecent: 'Otevřít nedávné',
    noRecent: 'Žádné nedávné výkresy',
    clearRecent: 'Vymazat nedávné výkresy',
    view: 'Zobrazení',
    reload: 'Načíst znovu',
    fullscreen: 'Přepnout celou obrazovku',
    help: 'Nápověda',
    homepage: 'Domovská stránka projektu',
    guide: 'Uživatelská příručka',
    about: 'O aplikaci'
  },
  dialog: {
    cadDrawings: 'Výkresy CAD',
    loadViewerFailed: 'Modul prohlížeče CAD se nepodařilo načíst.',
    unsupportedFileType: 'Nepodporovaný typ souboru:',
    openFailed: 'Výkres se nepodařilo otevřít:',
    aboutDescription:
      'Desktopová edice MLightCAD — plně offline prohlížeč a editor DWG/DXF využívající vykreslovací jádro prohlížeče.',
    aboutDwg: 'Podpora DWG je poskytována knihovnou LibreDWG (GPL).'
  }
}

const ar: HostMessages = {
  language: 'اللغة',
  footTagline: 'سريع · قوي · مفتوح',
  sidebar: {
    hide: 'إخفاء الشريط الجانبي',
    show: 'إظهار الشريط الجانبي'
  },
  nav: {
    home: 'الرئيسية',
    fonts: 'خطوط محلية',
    about: 'حول'
  },
  fonts: {
    pageTitle: 'الخطوط المحلية',
    intro:
      'حمّل خطوط SHX وTrueType من مجلد على هذا الكمبيوتر. تُستخدم الملفات المحلية قبل مستودع الخطوط على الإنترنت.',
    folderLabel: 'مجلد الخطوط',
    placeholder: 'اختر مجلدًا أو الصق مساره الكامل',
    choose: 'اختيار مجلد…',
    apply: 'تطبيق',
    rescan: 'إعادة الفحص',
    clear: 'استخدام الخطوط عبر الإنترنت فقط',
    notConfigured:
      'لم يتم تكوين مجلد خطوط محلي. تُحمّل الخطوط من المستودع على الإنترنت.',
    desktopOnly: 'يتوفر مجلد الخطوط المحلي في تطبيق سطح المكتب فقط.',
    localBenefit:
      'الخطوط المحلية تجعل فتح الرسومات أسرع وتعمل دون اتصال بالإنترنت تمامًا. وبدونها، تُنزَّل الخطوط المطلوبة من الشبكة عند الحاجة.',
    scanning: 'جارٍ فحص المجلد…',
    noFonts: 'لم يتم العثور على ملفات خطوط مدعومة في هذا المجلد.',
    fontsFound: 'تم العثور على {count} ملف خط',
    shxCount: 'SHX: {count}',
    meshCount: 'TrueType/OpenType: {count}',
    detected: 'الخطوط المكتشفة',
    applyHint:
      'تُستخدم الخطوط المضافة إلى المجلد في المرة التالية التي تفتح فيها رسمًا أو تنشئه.',
    getFonts: 'تنزيل الخطوط من GitHub',
    scanFailed: 'تعذرت قراءة هذا المجلد:',
    dlTitle: 'تنزيل الخطوط',
    dlDesc:
      'نزّل الخطوط من المستودع عبر الإنترنت (GitHub) إلى مجلد على هذا الكمبيوتر حتى تُعرض الرسومات بشكل صحيح حتى دون اتصال.',
    dlStart: 'بدء التنزيل',
    dlPreparing: 'جارٍ جلب قائمة الخطوط…',
    dlSummary: '{count} ملف للتنزيل · {skipped} موجودة مسبقًا في المجلد',
    dlNone: 'جميع الخطوط من الكتالوج عبر الإنترنت موجودة بالفعل في هذا المجلد.',
    dlDone: 'تم تنزيل {count} ملف خط · تم تخطي {skipped}',
    dlCancelled: 'تم إلغاء التنزيل — اكتمل {count} ملف',
    dlFailed: 'فشل تنزيل {count} ملف:',
    dlNetworkHint:
      'تعذر الوصول إلى مستودع الخطوط (GitHub / jsDelivr). تحقق من اتصال الإنترنت أو إعدادات VPN/الوكيل ثم أعد المحاولة.',
    dlRetry: 'إعادة المحاولة',
    dlCancelDownload: 'إلغاء التنزيل',
    dlClose: 'إغلاق',
    dlUseFolder: 'استخدام هذا المجلد'
  },
  welcome: {
    subtitle: 'افتح رسم DWG أو DXF وابدأ عمل CAD بكفاءة',
    open: 'فتح رسم…',
    newDrawing: 'رسم جديد',
    recent: 'فتح مؤخرًا',
    noRecent: 'لا توجد رسومات حديثة',
    noRecentHint: 'ستظهر الرسومات التي تفتحها هنا.',
    clearRecent: 'مسح',
    more: 'مزيد من الإجراءات',
    remove: 'إزالة من القائمة',
    copyPath: 'نسخ المسار',
    copied: 'تم النسخ'
  },
  about: {
    pageTitle: 'حول MLightCAD Studio',
    tagline: 'بنية CAD على الويب لملفات DWG و DXF',
    description: 'منصة CAD مفتوحة للمطورين والمحترفين.',
    badgeOpenSource: 'مفتوح المصدر',
    badgeBrowserNative: 'أصلي في المتصفح',
    badgeDataSafe: 'بيانات آمنة',
    advantages: 'المزايا',
    advantageNoServer: 'بدون خادم CAD',
    advantageNoServerDesc: 'تتم معالجة DWG/DXF محليًا.',
    advantageLocalData: 'تبقى الرسومات على جهازك',
    advantageLocalDataDesc: 'لا يتم رفع أي شيء — تبقى بياناتك خاصة.',
    advantageReady: 'جاهز للاستخدام',
    advantageReadyDesc: 'لا حاجة لتثبيت برامج CAD إضافية.',
    ecosystem: 'منظومة المنتجات',
    productViewer: 'CAD Viewer',
    productViewerDesc: 'عرض ومراجعة',
    productEditor: 'CAD Editor',
    productEditorDesc: 'تحرير داخل المتصفح',
    productSdk: 'CAD SDK',
    productSdkDesc: 'دمجه في منتجك',
    productEngine: 'DWG Engine',
    productEngineDesc: 'محرك DWG تجاري',
    website: 'الموقع',
    docs: 'المستندات',
    github: 'GitHub',
    copyright: '© MLightCAD · صُنع لمطوري CAD'
  },
  preparing: 'جارٍ تجهيز العارض…',
  menu: {
    file: 'ملف',
    open: 'فتح…',
    newDrawing: 'رسم جديد',
    closeDrawing: 'إغلاق الرسم',
    openRecent: 'فتح الأخيرة',
    noRecent: 'لا توجد رسومات حديثة',
    clearRecent: 'مسح الرسومات الأخيرة',
    view: 'عرض',
    reload: 'إعادة تحميل',
    fullscreen: 'تبديل ملء الشاشة',
    help: 'تعليمات',
    homepage: 'الصفحة الرئيسية للمشروع',
    guide: 'دليل المستخدم',
    about: 'حول'
  },
  dialog: {
    cadDrawings: 'رسومات CAD',
    loadViewerFailed: 'تعذر تحميل وحدة عارض CAD.',
    unsupportedFileType: 'نوع ملف غير مدعوم:',
    openFailed: 'تعذر فتح الرسم:',
    aboutDescription:
      'إصدار سطح المكتب من MLightCAD — عارض ومحرر DWG/DXF يعمل دون اتصال بالكامل باستخدام محرك عرض المتصفح.',
    aboutDwg: 'يتم توفير دعم DWG بواسطة LibreDWG (GPL).'
  }
}

export const MESSAGES: Record<AppLocale, HostMessages> = {
  en,
  zh,
  ja,
  ko,
  tr,
  cs,
  ar
}
