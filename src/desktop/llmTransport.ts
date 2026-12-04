import { isTauri } from './platform'

/**
 * Adapts the native plugin to callers that pass a Request without RequestInit.
 * An empty Origin tells the Rust plugin (with `unsafe-headers`) to omit it.
 */
export const createNativeLlmFetch = (
  nativeFetch: typeof fetch
): typeof fetch => {
  return async (input, init) => {
    const request = input instanceof Request ? input : undefined
    const headers = new Headers(init?.headers ?? request?.headers)
    headers.set('Origin', '')

    return nativeFetch(input, {
      ...init,
      headers,
      signal: init?.signal ?? request?.signal
    })
  }
}

/** Uses Rust HTTP for LLM traffic only; the web edition keeps browser fetch. */
export const installNativeLlmTransport = async (): Promise<void> => {
  if (!isTauri()) return

  try {
    const [{ fetch: nativeFetch }, { acapLlmSetHttpTransport }] =
      await Promise.all([
        import('@tauri-apps/plugin-http'),
        import('@mlightcad/cad-llm-plugin')
      ])
    acapLlmSetHttpTransport(createNativeLlmFetch(nativeFetch))
  } catch (error) {
    // LLM traffic falls back to the WebView fetch; never block the viewer.
    console.warn('Failed to install the native LLM transport', error)
  }
}
