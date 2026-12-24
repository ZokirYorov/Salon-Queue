<template>
  <nav
      class="mobile-tabbar fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)] sm:hidden dark:border-slate-700 dark:bg-slate-900/95"
      :aria-label="t('header.navigation')"
  >
    <div class="grid h-16 grid-cols-4">
      <RouterLink
          v-for="tab in tabs"
          :key="tab.to"
          :to="tab.to"
          :aria-current="isActive(tab.to) ? 'page' : undefined"
          class="flex min-w-0 flex-col items-center justify-center gap-1 px-1 transition-colors"
          :class="isActive(tab.to) && !moreOpen
            ? 'text-teal-600 dark:text-teal-400'
            : 'text-slate-500 active:text-teal-600 dark:text-slate-400'"
      >
        <component :is="tab.icon" class="h-5 w-5" :stroke-width="isActive(tab.to) && !moreOpen ? 2.4 : 2" />
        <span
            class="w-full truncate text-center text-[11px] leading-none"
            :class="isActive(tab.to) && !moreOpen ? 'font-bold' : 'font-medium'"
        >
          {{ tab.label }}
        </span>
      </RouterLink>

      <!-- Ko'proq: til, fon va yordam -->
      <button
          type="button"
          aria-haspopup="dialog"
          :aria-expanded="moreOpen"
          :aria-label="supportUnreadCount > 0 ? `${t('header.more')} — ${t('support.unreadAria', { n: supportUnreadCount })}` : undefined"
          class="flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 px-1 transition-colors [-webkit-tap-highlight-color:transparent]"
          :class="moreActive
            ? 'text-teal-600 dark:text-teal-400'
            : 'text-slate-500 active:text-teal-600 dark:text-slate-400'"
          @click="moreOpen = !moreOpen"
      >
        <span class="relative">
          <LayoutGrid class="h-5 w-5" :stroke-width="moreActive ? 2.4 : 2" />
          <!-- Yordam'da yangi javob bor -->
          <span
              v-if="supportUnreadCount > 0"
              class="absolute -top-0.5 -right-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900"
          />
        </span>
        <span
            class="w-full truncate text-center text-[11px] leading-none"
            :class="moreActive ? 'font-bold' : 'font-medium'"
        >
          {{ t('header.more') }}
        </span>
      </button>
    </div>
  </nav>

  <Teleport to="body">
    <Transition
        enter-active-class="transition-opacity duration-200"
        leave-active-class="transition-opacity duration-150"
        enter-from-class="opacity-0"
        leave-to-class="opacity-0"
    >
      <div
          v-if="moreOpen"
          class="fixed inset-0 z-40 bg-slate-900/40 sm:hidden"
          @click="moreOpen = false"
      />
    </Transition>

    <Transition
        enter-active-class="transition duration-200 ease-out"
        leave-active-class="transition duration-150 ease-in"
        enter-from-class="translate-y-full"
        leave-to-class="translate-y-full"
    >
      <section
          v-if="moreOpen"
          role="dialog"
          aria-modal="true"
          aria-labelledby="more-sheet-title"
          class="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl border-t border-slate-200 bg-white px-4 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl sm:hidden dark:border-slate-700 dark:bg-slate-900"
      >
        <div class="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-600" aria-hidden="true" />

        <div class="mb-4 flex items-center justify-between">
          <h2 id="more-sheet-title" class="text-base font-bold text-slate-900 dark:text-white">
            {{ t('header.settings') }}
          </h2>
          <button
              ref="closeBtn"
              type="button"
              :aria-label="t('common.close')"
              class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              @click="moreOpen = false"
          >
            <X class="h-5 w-5" />
          </button>
        </div>

        <!-- Til -->
        <p class="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Globe class="h-3.5 w-3.5" /> {{ t('language.label') }}
        </p>
        <div class="grid grid-cols-2 gap-2">
          <button
              v-for="loc in SUPPORTED_LOCALES"
              :key="loc.code"
              type="button"
              :aria-pressed="loc.code === locale"
              class="flex h-11 cursor-pointer items-center justify-between rounded-xl border px-3 text-sm font-medium transition-colors"
              :class="loc.code === locale
                ? 'border-teal-500 bg-teal-50 text-teal-700 dark:border-teal-400 dark:bg-teal-500/15 dark:text-teal-300'
                : 'border-slate-200 text-slate-700 active:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:active:bg-slate-800'"
              @click="setLocale(loc.code)"
          >
            {{ loc.label }}
            <Check v-if="loc.code === locale" class="h-4 w-4" />
          </button>
        </div>

        <!-- Fon -->
        <p class="mt-5 mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Palette class="h-3.5 w-3.5" /> {{ t('header.appearance') }}
        </p>
        <div class="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
              v-for="opt in themeOptions"
              :key="opt.value"
              type="button"
              :aria-pressed="theme === opt.value"
              class="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-semibold transition"
              :class="theme === opt.value
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                : 'text-slate-500 dark:text-slate-400'"
              @click="theme !== opt.value && toggleTheme()"
          >
            <component :is="opt.icon" class="h-4 w-4" />
            {{ opt.label }}
          </button>
        </div>

        <!-- Yordam -->
        <RouterLink
            to="/client/support"
            class="mt-5 flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-3 transition-colors active:bg-slate-50 dark:border-slate-700 dark:active:bg-slate-800"
            @click="moreOpen = false"
        >
          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
            <CircleHelp class="h-5 w-5" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-semibold text-slate-800 dark:text-slate-100">{{ t('header.help') }}</span>
            <span class="block truncate text-xs text-slate-500 dark:text-slate-400">{{ t('header.helpDesc') }}</span>
          </span>
          <span
              v-if="supportUnreadCount > 0"
              class="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-bold text-white"
              :aria-label="t('support.unreadAria', { n: supportUnreadCount })"
          >
            {{ supportUnreadCount > 99 ? '99+' : supportUnreadCount }}
          </span>
          <ChevronRight class="h-4 w-4 shrink-0 text-slate-400" />
        </RouterLink>
      </section>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import {
  CalendarCheck, CalendarDays, Check, ChevronRight, CircleHelp, Globe, House, LayoutGrid, Moon, Palette, Sun, X,
} from 'lucide-vue-next';
import { SUPPORTED_LOCALES, setLocale } from '@/i18n';
import { useTheme } from '@/composables/useTheme';
import { supportUnreadCount } from '@/composables/useSupportUnread';

const { t, locale } = useI18n();
const route = useRoute();
const { theme, toggleTheme } = useTheme();

const tabs = computed(() => [
  { to: '/businesses', label: t('header.homeTab'), icon: House },
  { to: '/client/my', label: t('header.myBookings'), icon: CalendarCheck },
  { to: '/client/calendar', label: t('header.calendar'), icon: CalendarDays },
]);

const themeOptions = computed(() => [
  { value: 'light' as const, label: t('header.light'), icon: Sun },
  { value: 'dark' as const, label: t('header.dark'), icon: Moon },
]);

const moreOpen = ref(false);
const closeBtn = ref<HTMLButtonElement | null>(null);
// Yordam sahifasida ham "Ko'proq" faol ko'rinadi (u shu menyu ichida)
const moreActive = computed(() => moreOpen.value || isActive('/client/support'));

function isActive(prefix: string) {
  return route.path.startsWith(prefix);
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') moreOpen.value = false;
}

watch(moreOpen, (open) => {
  if (open) {
    document.addEventListener('keydown', onKeydown);
    nextTick(() => closeBtn.value?.focus());
  } else {
    document.removeEventListener('keydown', onKeydown);
  }
});

// Boshqa sahifaga o'tilganda menyu yopiladi
watch(() => route.fullPath, () => { moreOpen.value = false; });

onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown));
</script>
