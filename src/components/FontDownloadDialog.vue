<template>
  <Teleport to="body">
    <div v-if="props.open" class="dl-overlay" @click.self="onOverlayClick">
      <div class="dl-dialog" role="dialog" aria-modal="true">
        <header class="dl-head">
          <span class="head-icon">
            <AppIcon name="github" :size="18" />
          </span>
          <div class="head-copy">
            <h2>{{ t.fonts.dlTitle }}</h2>
            <p>{{ t.fonts.dlDesc }}</p>
          </div>
          <button
            type="button"
            class="dl-close"
            :disabled="phase === 'downloading'"
            :title="t.fonts.dlClose"
            @click="close"
          >
            ×
          </button>
        </header>

        <div class="dl-body">
          <label class="dl-label">{{ t.fonts.folderLabel }}</label>
          <div class="dl-folder-row" dir="ltr">
            <span class="dl-folder-path" :title="folder">
              {{ folder || t.fonts.placeholder }}
            </span>
            <button
              type="button"
              class="btn"
              :disabled="busy || phase === 'downloading'"
              @click="chooseFolder"
            >
              <AppIcon name="folder" :size="15" />
              <span>{{ t.fonts.choose }}</span>
            </button>
          </div>

          <p v-if="phase === 'preparing'" class="dl-status">
            {{ t.fonts.dlPreparing }}
          </p>

          <template v-else-if="phase === 'error'">
            <p class="dl-status error">{{ t.fonts.dlNetworkHint }}</p>
          </template>

          <template v-else-if="phase === 'ready'">
            <p v-if="pending.length === 0" class="dl-status">
              {{ t.fonts.dlNone }}
            </p>
            <p v-else class="dl-status">
              {{ fill(t.fonts.dlSummary, pending.length, skipped) }}
            </p>
          </template>

          <template v-else-if="phase === 'downloading'">
            <div class="dl-progress-track">
              <div class="dl-progress-bar" :style="{ width: `${percent}%` }" />
            </div>
            <p class="dl-status">
              <span class="status-strong">{{ percent }}%</span>
              <span class="status-sep">·</span>
              <span>{{ doneCount }} / {{ pending.length }}</span>
            </p>
            <p class="dl-current" :title="currentFile">
              {{ currentFile }}
              <span v-if="currentTotal" class="dl-bytes">
                {{ megabytes(currentReceived) }} / {{ megabytes(currentTotal) }} MB
              </span>
              <span v-else class="dl-bytes">{{ megabytes(currentReceived) }} MB</span>
            </p>
          </template>

          <template v-else-if="phase === 'done'">
            <p class="dl-status">
              <span class="status-strong">
                {{ fill(t.fonts.dlDone, doneCount, skipped) }}
              </span>
            </p>
            <p class="dl-status">{{ t.fonts.applyHint }}</p>
            <button
              v-if="folder !== localFontState.path"
              type="button"
              class="btn primary"
              @click="applyFolder"
            >
              {{ t.fonts.dlUseFolder }}
            </button>
          </template>

          <template v-else-if="phase === 'cancelled'">
            <p class="dl-status">
              {{ fillCount(t.fonts.dlCancelled, doneCount) }}
            </p>
          </template>

          <template v-else-if="phase === 'failed'">
            <p class="dl-status error">
              {{ fillCount(t.fonts.dlFailed, failed.length) }}
            </p>
            <ul class="dl-failed">
              <li v-for="item in failed" :key="item.file" :title="item.message">
                {{ item.file }}
              </li>
            </ul>
            <p class="dl-status error">{{ t.fonts.dlNetworkHint }}</p>
            <p v-if="doneCount > 0" class="dl-status">
              {{ fill(t.fonts.dlDone, doneCount, skipped) }}
            </p>
          </template>
        </div>

        <footer class="dl-foot">
          <button
            v-if="phase === 'downloading'"
            type="button"
            class="btn"
            @click="cancelDownload"
          >
            {{ t.fonts.dlCancelDownload }}
          </button>
          <template v-else-if="phase === 'failed' || phase === 'error'">
            <button type="button" class="btn" @click="retry">
              {{ t.fonts.dlRetry }}
            </button>
            <button type="button" class="btn primary" @click="close">
              {{ t.fonts.dlClose }}
            </button>
          </template>
          <template v-else-if="phase === 'done'">
            <button type="button" class="btn primary" @click="close">
              {{ t.fonts.dlClose }}
            </button>
          </template>
          <template v-else-if="phase === 'ready' && pending.length > 0">
            <button type="button" class="btn" @click="close">
              {{ t.fonts.dlClose }}
            </button>
            <button
              type="button"
              class="btn primary"
              :disabled="!folder"
              @click="start"
            >
              {{ t.fonts.dlStart }}
            </button>
          </template>
          <template v-else>
            <button type="button" class="btn" @click="close">
              {{ t.fonts.dlClose }}
            </button>
          </template>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { open } from '@tauri-apps/plugin-dialog'

import { hostMessages } from '../i18n'
import {
  applyLocalFontFolder,
  listFontFiles,
  localFontState,
  refreshLocalFontLibrary
} from '../localFonts'
import { downloadFontFile, fetchFontCatalog } from '../fontDownload'
import AppIcon from './AppIcon.vue'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (event: 'update:open', value: boolean): void }>()

const t = hostMessages

type Phase =
  | 'idle'
  | 'preparing'
  | 'ready'
  | 'downloading'
  | 'done'
  | 'failed'
  | 'cancelled'
  | 'error'

const phase = ref<Phase>('idle')
const folder = ref('')
const pending = ref<{ file: string }[]>([])
const skipped = ref(0)
const doneCount = ref(0)
const failed = ref<{ file: string; message: string }[]>([])
const currentFile = ref('')
const currentReceived = ref(0)
const currentTotal = ref<number | null>(null)

let abort: AbortController | null = null
let prepareRun = 0

const busy = computed(() => phase.value === 'preparing')

const percent = computed(() => {
  const total = pending.value.length || 1
  const fraction =
    currentTotal.value && currentTotal.value > 0
      ? Math.min(currentReceived.value / currentTotal.value, 1)
      : 0
  return Math.min(Math.round(((doneCount.value + fraction) / total) * 100), 100)
})

const fill = (template: string, count: number, skippedCount: number): string =>
  template
    .replace('{count}', String(count))
    .replace('{skipped}', String(skippedCount))

const fillCount = (template: string, count: number): string =>
  template.replace('{count}', String(count))

const megabytes = (bytes: number): string =>
  (bytes / 1048576).toFixed(1)

const samePath = (a: string, b: string | null): boolean =>
  b != null &&
  a.replace(/[\\/]+$/, '').toLowerCase() ===
    b.replace(/[\\/]+$/, '').toLowerCase()

const reset = () => {
  // Invalidate a catalog request still running from the previous dialog session.
  prepareRun++
  phase.value = 'idle'
  folder.value = ''
  pending.value = []
  skipped.value = 0
  doneCount.value = 0
  failed.value = []
  currentFile.value = ''
  currentReceived.value = 0
  currentTotal.value = null
  abort = null
}

watch(
  () => props.open,
  value => {
    if (value) reset()
  }
)

const close = () => {
  emit('update:open', false)
}

const onOverlayClick = () => {
  if (phase.value !== 'downloading') close()
}

const chooseFolder = async () => {
  try {
    const selected = await open({
      directory: true,
      multiple: false,
      title: t.value.fonts.folderLabel
    })
    if (typeof selected !== 'string') return
    folder.value = selected
    await prepare()
  } catch {
    // Native picker cancelled or failed: keep the dialog as-is.
  }
}

const prepare = async (): Promise<boolean> => {
  if (!folder.value) return false
  const run = ++prepareRun
  const targetFolder = folder.value
  phase.value = 'preparing'
  failed.value = []
  try {
    const [catalog, existing] = await Promise.all([
      fetchFontCatalog(),
      listFontFiles(targetFolder)
    ])
    if (run !== prepareRun) return false
    const have = new Set(existing.map(file => file.file.toLowerCase()))
    const seen = new Set<string>()
    const next: { file: string }[] = []
    for (const entry of catalog) {
      const key = entry.file.toLowerCase()
      if (have.has(key) || seen.has(key)) continue
      seen.add(key)
      next.push({ file: entry.file })
    }
    pending.value = next
    skipped.value = catalog.length - next.length
    phase.value = 'ready'
    return true
  } catch {
    if (run !== prepareRun) return false
    pending.value = []
    phase.value = 'error'
    return false
  }
}

const start = async () => {
  if (!folder.value || pending.value.length === 0) return
  phase.value = 'downloading'
  doneCount.value = 0
  failed.value = []
  abort = new AbortController()

  for (const item of pending.value) {
    if (abort.signal.aborted) break
    currentFile.value = item.file
    currentReceived.value = 0
    currentTotal.value = null
    try {
      await downloadFontFile(
        item.file,
        folder.value,
        (received, total) => {
          currentReceived.value = received
          currentTotal.value = total
        },
        abort.signal
      )
      doneCount.value++
    } catch (error) {
      if (abort.signal.aborted) break
      failed.value.push({
        file: item.file,
        message: error instanceof Error ? error.message : String(error)
      })
    }
  }

  const cancelled = abort.signal.aborted
  abort = null

  // Already-configured folder: pick the new files up immediately.
  if (doneCount.value > 0 && samePath(folder.value, localFontState.path)) {
    void refreshLocalFontLibrary()
  }

  phase.value = cancelled
    ? 'cancelled'
    : failed.value.length > 0
      ? 'failed'
      : 'done'
}

const cancelDownload = () => {
  abort?.abort()
}

const retry = async () => {
  const prepared = await prepare()
  if (prepared && pending.value.length > 0) await start()
}

const applyFolder = async () => {
  await applyLocalFontFolder(folder.value)
  close()
}
</script>

<style scoped>
.dl-overlay {
  /* Teleport moves the dialog outside `.shell`, where these theme tokens live. */
  --border: rgba(120, 160, 220, 0.14);
  --text: #e9eefb;
  --text-dim: #93a3bd;
  --text-faint: #64748b;

  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(4, 8, 16, 0.62);
  backdrop-filter: blur(6px);
}

.dl-dialog {
  display: flex;
  flex-direction: column;
  width: min(560px, 100%);
  max-height: calc(100vh - 48px);
  border: 1px solid var(--border);
  border-radius: 16px;
  background: linear-gradient(
    180deg,
    rgba(20, 31, 51, 0.96),
    rgba(10, 17, 30, 0.98)
  );
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.5);
}

.dl-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 18px 18px 0;
}

.head-icon {
  width: 36px;
  height: 36px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: rgba(59, 130, 246, 0.14);
  color: #7fb0ff;
}

.head-copy {
  flex: 1;
  min-width: 0;
}

.head-copy h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text);
}

.head-copy p {
  margin: 4px 0 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-dim);
}

.dl-close {
  flex: none;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text-dim);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.dl-close:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.06);
  color: var(--text);
}

.dl-close:disabled {
  opacity: 0.4;
  cursor: default;
}

.dl-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 18px;
  overflow-y: auto;
}

.dl-label {
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--text-dim);
}

.dl-folder-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dl-folder-path {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 8px 12px;
  border: 1px solid rgba(140, 175, 230, 0.22);
  border-radius: 9px;
  background: rgba(0, 0, 0, 0.24);
  color: var(--text);
  font-size: 12px;
  direction: ltr;
  text-align: left;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding-inline: 13px;
  border: 1px solid rgba(140, 175, 230, 0.24);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.045);
  color: var(--text);
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease,
    opacity 0.16s ease;
}

.btn:hover:not(:disabled) {
  border-color: rgba(96, 165, 250, 0.5);
  background: rgba(59, 130, 246, 0.1);
}

.btn.primary {
  border-color: transparent;
  background: linear-gradient(135deg, #3f8cff, #2563eb);
  color: #fff;
}

.btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #5198ff, #2f6ff0);
}

.btn:disabled {
  opacity: 0.55;
  cursor: default;
}

.dl-status {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-dim);
}

.dl-status.error {
  color: #f48a8a;
}

.status-strong {
  color: var(--text);
}

.status-sep {
  margin-inline: 8px;
  color: var(--text-faint);
}

.dl-progress-track {
  height: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  overflow: hidden;
}

.dl-progress-bar {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(135deg, #3f8cff, #2563eb);
  transition: width 0.2s ease;
}

.dl-current {
  margin: 0;
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
  font-size: 12px;
  color: var(--text-faint);
}

.dl-current > :first-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dl-bytes {
  flex: none;
  color: var(--text-faint);
}

.dl-failed {
  max-height: 120px;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.dl-failed li {
  padding: 4px 8px;
  border: 1px solid rgba(244, 138, 138, 0.3);
  border-radius: 7px;
  background: rgba(244, 138, 138, 0.08);
  color: #f4a2a2;
  font-size: 11.5px;
}

.dl-foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 18px 18px;
  border-top: 1px solid rgba(120, 160, 220, 0.12);
}
</style>
