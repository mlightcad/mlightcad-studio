<template>
  <section class="page">
    <header class="page-head">
      <span class="head-icon">
        <AppIcon name="font" :size="20" />
      </span>
      <div class="head-copy">
        <h1>{{ t.fonts.pageTitle }}</h1>
        <p>{{ t.fonts.intro }}</p>
      </div>
    </header>

    <section class="panel">
      <div v-if="!desktop" class="notice">{{ t.fonts.desktopOnly }}</div>

      <template v-else>
        <div class="benefit">
          <span class="benefit-icon">
            <AppIcon name="bolt" :size="16" />
          </span>
          <span>{{ t.fonts.localBenefit }}</span>
        </div>

        <label class="field-label" for="font-folder-input">
          {{ t.fonts.folderLabel }}
        </label>
        <div class="field-row">
          <input
            id="font-folder-input"
            v-model="draft"
            class="field-input"
            type="text"
            spellcheck="false"
            dir="ltr"
            :placeholder="t.fonts.placeholder"
            :disabled="busy"
            @keydown.enter="onApply"
          />
          <button type="button" class="btn" :disabled="busy" @click="onChoose">
            <AppIcon name="folder" :size="16" />
            <span>{{ t.fonts.choose }}</span>
          </button>
          <button type="button" class="btn primary" :disabled="busy" @click="onApply">
            {{ t.fonts.apply }}
          </button>
          <button
            v-if="localFontState.path"
            type="button"
            class="btn"
            :disabled="busy"
            @click="onRescan"
          >
            {{ t.fonts.rescan }}
          </button>
          <button
            v-if="localFontState.path"
            type="button"
            class="btn ghost"
            :disabled="busy"
            @click="onClear"
          >
            {{ t.fonts.clear }}
          </button>
        </div>

        <p v-if="busy" class="status">{{ t.fonts.scanning }}</p>
        <p v-else-if="localFontState.error" class="status error">
          {{ t.fonts.scanFailed }} {{ localFontState.error }}
        </p>
        <template v-else-if="localFontState.path">
          <p class="status">
            <span class="status-strong">{{ foundText }}</span>
            <span class="status-sep">·</span>
            <span>{{ shxText }}</span>
            <span class="status-sep">·</span>
            <span>{{ meshText }}</span>
          </p>
          <p v-if="localFontState.files.length === 0" class="status">
            {{ t.fonts.noFonts }}
          </p>
        </template>
        <p v-else class="status">{{ t.fonts.notConfigured }}</p>

        <p class="hint">{{ t.fonts.applyHint }}</p>
        <button type="button" class="link" @click="downloadOpen = true">
          <AppIcon name="github" :size="15" />
          <span>{{ t.fonts.getFonts }}</span>
        </button>

        <div v-if="localFontState.files.length" class="detected">
          <div class="detected-head">
            <span>{{ t.fonts.detected }}</span>
            <span class="count">{{ localFontState.files.length }}</span>
          </div>
          <ul class="font-list">
            <li v-for="font in localFontState.files" :key="font.relativePath">
              <span class="font-name" :title="font.relativePath">
                {{ font.name }}
              </span>
              <span class="badge" :class="font.type">
                {{ font.file.slice(font.file.lastIndexOf('.') + 1).toUpperCase() }}
              </span>
            </li>
          </ul>
        </div>
      </template>
    </section>

    <PageFooter />

    <FontDownloadDialog v-model:open="downloadOpen" />
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { isTauri } from '../desktop/platform'
import { hostMessages } from '../i18n'
import {
  applyLocalFontFolder,
  chooseLocalFontFolder,
  clearLocalFontFolder,
  localFontState,
  refreshLocalFontLibrary
} from '../localFonts'
import AppIcon from './AppIcon.vue'
import FontDownloadDialog from './FontDownloadDialog.vue'
import PageFooter from './PageFooter.vue'

const t = hostMessages
const desktop = isTauri()

const downloadOpen = ref(false)

const draft = ref(localFontState.path ?? '')

watch(
  () => localFontState.path,
  path => {
    draft.value = path ?? ''
  }
)

const busy = computed(() => localFontState.scanning)

const shxCount = computed(
  () => localFontState.files.filter(font => font.type === 'shx').length
)
const meshCount = computed(() => localFontState.files.length - shxCount.value)

const fill = (template: string, count: number): string =>
  template.replace('{count}', String(count))

const foundText = computed(() =>
  fill(t.value.fonts.fontsFound, localFontState.files.length)
)
const shxText = computed(() => fill(t.value.fonts.shxCount, shxCount.value))
const meshText = computed(() => fill(t.value.fonts.meshCount, meshCount.value))

const onChoose = async () => {
  await chooseLocalFontFolder()
}

const onApply = async () => {
  await applyLocalFontFolder(draft.value)
}

const onRescan = async () => {
  await refreshLocalFontLibrary()
}

const onClear = async () => {
  await clearLocalFontFolder()
}
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.page-head {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 4px 2px 0;
}

.head-icon {
  width: 42px;
  height: 42px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: rgba(59, 130, 246, 0.14);
  color: #7fb0ff;
}

.head-copy h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: var(--text);
}

.head-copy p {
  margin: 6px 0 0;
  max-width: 720px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-dim);
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: linear-gradient(
    180deg,
    rgba(20, 31, 51, 0.72),
    rgba(10, 17, 30, 0.82)
  );
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.38);
  backdrop-filter: blur(10px);
}

.field-label {
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--text-dim);
}

.field-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.field-input {
  flex: 1 1 320px;
  min-width: 0;
  height: 38px;
  padding-inline: 12px;
  border: 1px solid rgba(140, 175, 230, 0.22);
  border-radius: 9px;
  background: rgba(0, 0, 0, 0.24);
  color: var(--text);
  font-family: inherit;
  font-size: 12.5px;
}

.field-input::placeholder {
  color: var(--text-faint);
}

.field-input:focus-visible {
  outline: none;
  border-color: rgba(122, 168, 240, 0.6);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.16);
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding-inline: 14px;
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

.btn.ghost {
  color: var(--text-dim);
}

.btn:disabled,
.field-input:disabled {
  opacity: 0.55;
  cursor: default;
}

.notice,
.status {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-dim);
}

.notice {
  padding: 12px 14px;
  border: 1px dashed rgba(120, 160, 220, 0.24);
  border-radius: 10px;
}

.benefit {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 12px 14px;
  border: 1px solid rgba(96, 165, 250, 0.38);
  border-radius: 10px;
  background: linear-gradient(
    180deg,
    rgba(59, 130, 246, 0.16),
    rgba(59, 130, 246, 0.07)
  );
  color: #b9d4fc;
  font-size: 12.5px;
  line-height: 1.6;
}

.benefit-icon {
  flex: none;
  margin-top: 2px;
  color: #7fb0ff;
}

.status.error {
  color: #f48a8a;
}

.status-strong {
  color: var(--text);
}

.status-sep {
  margin-inline: 8px;
  color: var(--text-faint);
}

.hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-faint);
}

.link {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 0;
  border: 0;
  background: transparent;
  color: #7fb0ff;
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
}

.link:hover {
  color: #a7ccff;
}

.detected {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 6px;
  border-top: 1px solid rgba(120, 160, 220, 0.12);
}

.detected-head {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: var(--text-dim);
}

.count {
  padding: 1px 8px;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.18);
  color: #a7ccff;
  font-size: 11.5px;
}

.font-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-height: 220px;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  list-style: none;
}

.font-list li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 240px;
  padding: 5px 8px;
  border: 1px solid rgba(120, 160, 220, 0.14);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.03);
}

.font-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: var(--text-dim);
}

.badge {
  flex: none;
  padding: 1px 5px;
  border-radius: 5px;
  font-size: 9.5px;
  letter-spacing: 0.04em;
  color: #a7ccff;
  background: rgba(59, 130, 246, 0.16);
}

.badge.mesh {
  color: #ffd18a;
  background: rgba(245, 158, 11, 0.14);
}
</style>
