import 'element-plus/dist/index.css'

import { createApp } from 'vue'

import App from './App.vue'
import { initHostLocale } from './i18n'
import { initLocalFonts } from './localFonts'

const bootstrap = async () => {
  // Resolve the startup language (OS locale unless the user chose one) before
  // the first render so the window never flashes another language.
  await initHostLocale()
  // Install the local font request interceptor and restore the configured
  // folder before the CAD viewer can request any font.
  await initLocalFonts()

  const app = createApp(App)
  app.mount('#app')

  // Hide the loading spinner
  const loader = document.getElementById('loader')
  if (loader) {
    loader.style.display = 'none'
  }
}

void bootstrap()
