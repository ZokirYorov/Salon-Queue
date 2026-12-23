<template>
  <div class="relative" v-click-outside="() => (open = false)">
    <button
      type="button"
      :aria-label="t('language.label')"
      :title="t('language.label')"
      class="flex h-9 cursor-pointer items-center gap-1 rounded-lg px-2 text-sm font-semibold text-slate-500 dark:text-slate-300 transition duration-200 ease-out hover:bg-slate-900/[.06] hover:ring-1 hover:ring-slate-900/10 dark:hover:bg-white/10 dark:hover:ring-white/15 active:scale-95 active:bg-slate-900/[.06] active:ring-1 active:ring-slate-900/10 dark:active:bg-white/10 dark:active:ring-white/15 [-webkit-tap-highlight-color:transparent]"
      :class="open && 'bg-slate-900/[.06] ring-1 ring-slate-900/10 dark:bg-white/10 dark:ring-white/15'"
      @click="open = !open"
    >
      <Globe class="h-5 w-5" />
      <span>{{ currentShort }}</span>
    </button>

    <div
      v-if="open"
      class="absolute right-0 top-full z-50 mt-2 w-36 rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-800"
    >
      <button
        v-for="loc in SUPPORTED_LOCALES"
        :key="loc.code"
        type="button"
        class="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
        @click="select(loc.code)"
      >
        <span>{{ loc.label }}</span>
        <Check v-if="loc.code === locale" class="h-4 w-4 text-teal-600 dark:text-teal-400" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Globe, Check } from 'lucide-vue-next'
import { SUPPORTED_LOCALES, setLocale, type SupportedLocale } from '@/i18n'

const { t, locale } = useI18n()
const open = ref(false)

const currentShort = computed(
  () => SUPPORTED_LOCALES.find((l) => l.code === locale.value)?.short ?? 'ÖZ'
)

function select(code: SupportedLocale) {
  setLocale(code)
  open.value = false
}
</script>
