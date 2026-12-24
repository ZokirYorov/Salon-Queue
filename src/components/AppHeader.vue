<template>
  <header
      class="header-dotted border-b border-slate-200 dark:border-slate-700 sticky top-0 z-30 transition-colors"
  >
    <div class="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
      <RouterLink
          to="/businesses"
          :aria-label="t('header.home')"
          class="header-chip shrink-0 rounded-xl py-1 pl-1 pr-1.5 sm:pr-3"
      >
        <AppLogo size="sm" />
      </RouterLink>
      <div class="flex items-center gap-1 sm:gap-3">
        <template v-if="authStore.user">
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="hidden rounded-lg px-3 py-1.5 text-sm font-medium sm:block transition duration-200 ease-out hover:bg-slate-900/[.06] hover:ring-1 hover:ring-slate-900/10 dark:hover:bg-white/10 dark:hover:ring-white/15 active:scale-95 active:bg-slate-900/[.06] active:ring-1 active:ring-slate-900/10 dark:active:bg-white/10 dark:active:ring-white/15 [-webkit-tap-highlight-color:transparent]"
            :class="isActive(link.to)
            ? 'text-teal-600 dark:text-teal-400 font-semibold'
            : 'text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400'"
          >
            {{ link.label }}
            <!-- Yordam: operator javob yozgan -->
            <span
                v-if="link.to === '/client/support' && supportUnreadCount > 0"
                class="ml-1 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-red-500 px-1 align-[1px] text-[10px] font-bold text-white"
                :aria-label="t('support.unreadAria', { n: supportUnreadCount })"
            >
              {{ supportUnreadCount > 99 ? '99+' : supportUnreadCount }}
            </span>
          </RouterLink>
        </template>

        <!-- Biznes paneliga o'tish (alohida biznes ilovasi) -->
        <a
          :href="`${businessAppUrl}/?from=client`"
          :title="t('switch.toPanelHint')"
          :aria-label="t('switch.toPanelHint')"
          class="group flex h-9 shrink-0 items-center gap-2 rounded-xl pl-1 pr-1 text-left max-sm:pl-1.5 min-[360px]:pr-3 sm:pr-2.5 max-sm:bg-white/70 max-sm:ring-1 max-sm:ring-slate-900/10 dark:max-sm:bg-white/[.04] dark:max-sm:ring-white/15 transition duration-200 ease-out hover:bg-slate-900/[.06] hover:ring-1 hover:ring-slate-900/10 dark:hover:bg-white/10 dark:hover:ring-white/15 active:scale-95 active:bg-slate-900/[.06] active:ring-1 active:ring-slate-900/10 dark:active:bg-white/10 dark:active:ring-white/15 [-webkit-tap-highlight-color:transparent]"
        >
          <span class="relative flex h-7 w-7 items-center justify-center rounded-lg bg-linear-to-br from-blue-500 to-blue-700 text-white shadow-sm shadow-blue-600/30">
            <Store class="h-4 w-4" />
            <span class="absolute -right-1 -bottom-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-teal-500 ring-2 ring-white dark:ring-slate-900">
              <ArrowRight class="h-2.5 w-2.5" :stroke-width="3" />
            </span>
          </span>
          <!-- Telefonda qisqa nom, har so'z alohida qatorda (320px kabi juda tor ekranda faqat ikonka) -->
          <span class="hidden w-min text-[11px] leading-[1.15] font-semibold text-slate-600 group-hover:text-blue-700 min-[360px]:block sm:hidden dark:text-slate-300 dark:group-hover:text-blue-300">{{ t('switch.toPanelShort') }}</span>
          <span class="hidden flex-col leading-none sm:flex">
            <span class="text-[10px] font-medium text-slate-400 dark:text-slate-500">{{ t('switch.forBusinessCaption') }}</span>
            <span class="mt-0.5 text-[13px] font-bold text-slate-800 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-300">{{ t('switch.toPanel') }}</span>
          </span>
        </a>

        <!-- Telefonda til va fon pastki menyuning "Ko'proq" bo'limida -->
        <LanguageSwitcher class="hidden sm:block" />

        <button
          @click="toggleTheme"
          class="hidden sm:flex w-9 h-9 rounded-lg cursor-pointer items-center justify-center text-slate-500 dark:text-slate-300 shrink-0 transition duration-200 ease-out hover:bg-slate-900/[.06] hover:ring-1 hover:ring-slate-900/10 dark:hover:bg-white/10 dark:hover:ring-white/15 active:scale-95 active:bg-slate-900/[.06] active:ring-1 active:ring-slate-900/10 dark:active:bg-white/10 dark:active:ring-white/15 [-webkit-tap-highlight-color:transparent]"
          :title="theme === 'dark' ? t('header.toLight') : t('header.toDark')"
        >
          <svg
              v-if="theme === 'dark'"
              class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <svg
              v-else
              class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        </button>

        <!-- Anonymous: Kirish -->
        <template v-if="!authStore.user">
          <button
            @click="openAuth($event, 'login')"
            class="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-teal-600 px-2.5 sm:px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
          >
            <LogIn class="h-4 w-4" />
            {{ t('header.signIn') }}
          </button>
        </template>

        <!-- Profile dropdown -->
        <div
            v-else
            class="relative"
            v-click-outside="() => (dropdownOpen = false)"
        >
          <button
            @click="dropdownOpen = !dropdownOpen"
            class="flex h-9 items-center cursor-pointer gap-1 text-sm font-semibold rounded-lg px-1 sm:gap-2 sm:px-2 transition duration-200 ease-out hover:bg-slate-900/[.06] hover:ring-1 hover:ring-slate-900/10 dark:hover:bg-white/10 dark:hover:ring-white/15 active:scale-95 active:bg-slate-900/[.06] active:ring-1 active:ring-slate-900/10 dark:active:bg-white/10 dark:active:ring-white/15 [-webkit-tap-highlight-color:transparent]"
            :class="isActive('/profile')
            ? 'bg-teal-100 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300 hover:bg-teal-200 dark:hover:bg-teal-500/30'
            : ['text-slate-700 dark:text-slate-200', dropdownOpen && 'bg-slate-900/[.06] ring-1 ring-slate-900/10 dark:bg-white/10 dark:ring-white/15']"
          >
            <span class="w-7 h-7 rounded-full bg-teal-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 overflow-hidden">
              <img
                  v-if="authStore.user?.avatarUrl"
                  :src="getAvatarUrl(authStore.user?.avatarUrl)!"
                  class="w-full h-full object-cover"
                  alt="avatar"
              />
              <template v-else>{{ firstInitial(authStore.user) }}</template>
            </span>
            <svg
                class="hidden h-3.5 w-3.5 text-slate-400 sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <div
            v-if="dropdownOpen"
            class="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-1 z-50"
          >
            <div class="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-700">
              <span class="w-9 h-9 rounded-full bg-teal-500 text-white text-sm font-bold flex items-center justify-center flex-shrink-0 overflow-hidden">
                <img
                    v-if="authStore.user?.avatarUrl"
                    :src="getAvatarUrl(authStore.user?.avatarUrl)!"
                    class="w-full h-full object-cover" alt="avatar"
                />
                <template v-else>{{ firstInitial(authStore.user) }}</template>
              </span>
              <div class="min-w-0">
                <p
                    class="text-sm font-semibold text-slate-800 dark:text-white truncate"
                >
                  {{ personName(authStore.user) || authStore.user?.login }}
                </p>
                <p
                    class="text-xs text-slate-400 truncate"
                >
                  @{{ authStore.user?.login }}
                </p>
              </div>
            </div>
            <RouterLink
              to="/profile"
              class="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              @click="dropdownOpen = false"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {{ t('header.profile') }}
            </RouterLink>
            <button
                v-if="canInstall"
                type="button"
                :disabled="isInstalling"
                :class="[
              'w-full flex cursor-pointer items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors',
              isInstalling ? 'opacity-60 cursor-not-allowed' : ''
            ]"
                @click="handleInstall"
            >
              <Download class="w-4 h-4" />
              {{ isInstalling ? t('header.installing') : t('header.installApp') }}
            </button>
<!--            <button-->
<!--              @click="openBusinessApp"-->
<!--              class="w-full flex cursor-pointer items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"-->
<!--            >-->
<!--              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-3M9 9h1m-1 4h1m-1 4h1" /></svg>-->
<!--              Biznes yaratish-->
<!--            </button>-->
            <button
              @click="dropdownOpen = false;
              showLogoutConfirm = true"
              class="w-full flex items-center cursor-pointer gap-2 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
            >
              <svg
                  class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              {{ t('header.logout') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <div v-if="showLogoutConfirm"
         class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
         @click="showLogoutConfirm = false"
    >
      <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4">
        <div class="flex items-center justify-between gap-3">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">{{ t('header.logout') }}</h3>
          <button
              @click="showLogoutConfirm = false"
              class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700 "
          >
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <p class="text-sm text-slate-500 dark:text-slate-400">{{ t('header.logoutConfirm') }}</p>
        <div class="grid grid-cols-2 gap-2">
          <button
              @click="showLogoutConfirm = false"
              class="text-sm cursor-pointer font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg py-2 transition"
          >
            {{ t('common.cancel') }}
          </button>
          <button
              @click="logout"
              class="text-sm cursor-pointer font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg py-2 transition"
          >
            {{ t('header.logoutButton') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useTheme } from '@/composables/useTheme';
import { useAuthModal } from '@/composables/useAuthModal';
// import { mediaUrl } from '@/utils/media';
import { firstInitial, personName } from '@/utils/names';
import {usePwaInstall} from "@/composables/usePwaInstall";
import { useToast } from 'vue-toastification';
import { Download, Store, ArrowRight, LogIn } from 'lucide-vue-next'
import AppLogo from '@/components/AppLogo.vue'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import { useI18n } from 'vue-i18n'
import { supportUnreadCount } from '@/composables/useSupportUnread'

const { t } = useI18n();

const toast = useToast();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { theme, toggleTheme } = useTheme();
const authModal = useAuthModal();

const dropdownOpen = ref(false);
const showLogoutConfirm = ref(false);
// const businessAppUrl = (import.meta.env.VITE_BUSINESS_APP_URL as string | undefined) || 'http://localhost:5174';

const navLinks = computed(() => [
  { to: '/client/my', label: t('header.myBookings') },
  { to: '/client/calendar', label: t('header.calendar') },
  { to: '/client/support', label: t('header.help') },
]);

function isActive(prefix: string) {
  return route.path.startsWith(prefix);
}

const {
  canInstall,
  install
} = usePwaInstall()

const isInstalling = ref(false)

const handleInstall = async () => {
  if (isInstalling.value) return

  dropdownOpen.value = false
  isInstalling.value = true

  try {
    const installed = await install()

    // Qo'llanma oynasi ochildi (iOS / Android / ilova ichidagi brauzer), natija haqida xabar ko'rsatmaymiz
    if (installed === 'guide') return

    if (installed) {
      toast.success(t('header.installed'))
    } else {
      toast.info(t('header.installCancelled'))
    }
  } catch {
    toast.error(t('header.installFailed'))
  } finally {
    isInstalling.value = false
  }
}

const businessAppUrl = ((import.meta.env.VITE_BUSINESS_APP_URL as string | undefined) || 'https://onetime-managment.netlify.app').replace(/\/$/, '');

function openAuth(event: MouseEvent, mode: 'login' | 'register') {
  authModal.open({ mode, anchorEl: event.currentTarget as HTMLElement });
}

function logout() {
  showLogoutConfirm.value = false;
  authStore.logout();
  router.push('/businesses');
}

const BASE_URL = import.meta.env.VITE_BASE_API as string;

const getAvatarUrl = (url: string | undefined): string => {
  if (!url) return "";
  if (url.startsWith("https")) return url;
  return `${BASE_URL}${url}`;
};

// function openBusinessApp() {
  // dropdownOpen.value = false;
  // window.location.href = businessAppUrl;
// }
</script>
