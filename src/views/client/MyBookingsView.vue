<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="text-xl font-black text-slate-900 dark:text-white">{{ t('bookings.title') }}</h2>
        <p
            class="text-sm font-semibold text-slate-500 dark:text-slate-400"
        >
          {{ t('bookings.subtitle') }}
        </p>
      </div>
      <RouterLink to="/businesses" class="w-fit rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-black text-white transition hover:bg-teal-700">{{ t('bookings.newBooking') }}</RouterLink>
    </div>

    <div
        v-if="loading"
        class="space-y-3"
    >
      <div
          v-for="i in 3"
          :key="i"
          class="flex animate-pulse items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
      >
        <div class="h-12 w-12 flex-shrink-0 rounded-2xl bg-slate-100 dark:bg-slate-700" />
        <div class="flex-1 space-y-2">
          <div class="h-3.5 w-1/3 rounded bg-slate-100 dark:bg-slate-700" />
          <div class="h-3 w-1/2 rounded bg-slate-100 dark:bg-slate-700" />
        </div>
      </div>
    </div>

    <div
        v-else-if="bookings.length === 0"
        class="rounded-3xl border border-dashed border-slate-200 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-800"
    >
      <div class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-teal-50 dark:bg-teal-500/10">
        <svg class="h-7 w-7 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
      <p class="text-sm font-semibold text-slate-500 dark:text-slate-400">{{ t('bookings.empty') }}</p>
      <RouterLink
          to="/businesses"
          class="mt-3 inline-block text-sm font-black text-teal-600 transition hover:underline dark:text-teal-300"
      >
        {{ t('bookings.book') }}
      </RouterLink>
    </div>

    <template v-else>
      <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          v-for="card in summaryCards"
          :key="card.key"
          type="button"
          class="rounded-2xl border p-4 text-left transition border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-slate-600"
        >
          <p class="text-xs font-bold text-slate-400">{{ card.label }}</p>
          <p
              class="mt-1 text-2xl font-black text-slate-900 dark:text-white"
          >
            {{ card.count }}
          </p>
        </button>
      </div>

      <section
          v-if="nextBooking"
          class="rounded-3xl border border-teal-200 bg-teal-50 p-5 dark:border-teal-500/30 dark:bg-teal-500/10"
      >
        <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div class="flex min-w-0 items-center gap-4">
            <div class="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-lg font-black text-white">
              {{ bookingInitial(nextBooking) }}
            </div>
            <div class="min-w-0">
              <p
                  class="text-xs font-black uppercase tracking-wide text-teal-700 dark:text-teal-300"
              >
                {{ t('bookings.next') }}
              </p>
              <h3
                  class="mt-1 truncate text-lg font-black text-slate-700 dark:text-white"
              >
                {{ nextBooking.offeredServiceName || t('common.service') }}
              </h3>
              <p
                  class="flex flex-col mt-1 truncate text-sm font-semibold text-slate-500 dark:text-slate-300"
              >
                <span>
                <Building2 class="w-4 h-4 inline mr-1.5" />
                {{ nextBooking.businessName }}
              </span>
                <span class="flex items-center">
                  <img
                      v-if="nextBooking.avatarUrl"
                      :src="getAvatarUrl(nextBooking?.avatarUrl)"
                      class="w-6 h-6"
                      alt=""
                  >
                  <User v-else class="w-3 h-3 inline mr-1.5" />-
                {{ nextBooking.staffLastName }} {{nextBooking.staffFirstName}}
              </span>
              </p>
              <p class="mt-1 text-sm font-bold text-slate-700 dark:text-slate-200">
                <i class="fa-regular fa-calendar-check"></i>
                {{ formatDateTime(nextBooking.startAt) }} - {{ formatTime(nextBooking.endAt) }}
              </p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span
                class="rounded-full px-3 py-1.5 text-xs font-black"
                :class="statusClass(nextBooking.status)"
            >
              {{ statusLabel(nextBooking.status) }}
            </span>
            <SmsReminderChip :booking="nextBooking" />
            <RouterLink
                :to="`/business/${nextBooking.businessId}`"
                class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-slate-700 transition hover:border-teal-400 hover:text-teal-700 dark:border-slate-600 dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300"
            >
              {{ t('bookings.businessPage', { name: nextBooking.businessName }) }}
            </RouterLink>
            <button
              v-if="canCancel(nextBooking.status)"
              @click="cancelTarget = nextBooking"
              class="rounded-xl cursor-pointer bg-red-50 px-3 py-2 text-xs font-black text-red-600 transition hover:bg-red-100 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20"
            >
              {{ t('common.cancel') }}
            </button>
          </div>
        </div>
      </section>

      <div
          ref="tabsEl"
          role="tablist"
          class="relative flex w-full gap-1 rounded-2xl border border-slate-200 bg-slate-100 p-1 lg:inline-flex lg:w-auto dark:border-slate-700 dark:bg-slate-800"
      >
        <span
            aria-hidden="true"
            class="pointer-events-none absolute top-1 bottom-1 left-0 rounded-xl bg-white shadow-sm dark:bg-slate-700 motion-reduce:transition-none"
            :class="indicatorReady ? 'transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]' : ''"
            :style="indicatorStyle"
        />
        <button
          v-for="tab in filterTabs"
          :key="tab.key"
          :ref="(el) => setTabRef(tab.key, el)"
          type="button"
          role="tab"
          :aria-selected="activeFilter === tab.key"
          :title="tab.label"
          @click="activeFilter = tab.key"
          class="relative z-10 min-w-0 flex-auto cursor-pointer truncate whitespace-nowrap rounded-xl px-2 py-2 text-[11px] font-black transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 sm:px-3 sm:text-xs lg:flex-none lg:px-4"
          :class="activeFilter === tab.key
          ? 'text-teal-700 dark:text-teal-300'
          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'"
        >
          {{ tab.label }}
        </button>
      </div>

      <section class="space-y-3">
        <div
            v-if="filteredBookings.length === 0"
            class="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800"
        >
          <p
              class="text-sm font-semibold text-slate-500 dark:text-slate-400"
          >
            {{ t('bookings.filterEmpty') }}
          </p>
        </div>
        <div
          v-for="b in filteredBookings"
          :key="b.id"
          :class="[
              'flex flex-col gap-3 rounded-2xl border border-l-4 border-slate-200 bg-white p-3 transition dark:border-slate-700 dark:bg-slate-800 sm:flex-row sm:items-center',
              statusBorderClass(b.status)
           ]"
        >
          <div
              class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-sm font-black text-slate-500 dark:bg-slate-700 dark:text-slate-300"
          >
            {{ bookingInitial(b) }}
          </div>
          <div class="min-w-0 flex-1 flex flex-col gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <h4
                  class="truncate text-sm font-black text-slate-900 dark:text-white"
              >
                {{ b.offeredServiceName || t('common.service') }}
              </h4>
              <span
                  class="rounded-full px-2.5 py-1 text-xs font-bold"
                  :class="statusClass(b.status)"
              >
                {{ statusLabel(b.status) }}
              </span>
              <SmsReminderChip :booking="b" compact />
            </div>
            <p class="flex flex-col gap-1 mt-1 truncate text-xs text-slate-500 dark:text-slate-200">
              <span>
                <Building2 class="w-4 h-4 inline mr-1.5" />
                {{ b.businessName }}
              </span>
              <span class="flex items-center">
                <img
                    v-if="b.avatarUrl"
                    :src="getAvatarUrl(b.avatarUrl)"
                    class="w-6 h-6"
                    alt=""
                >
                <User v-else class="w-4 h-4 inline mr-1.5" />-
                {{ b.staffLastName }} {{b.staffFirstName}}
              </span>
            </p>
            <p class="mt-1 flex items-center gap-1 text-xs text-slate-400">
              <i class="fa-regular fa-calendar-check"></i>
              {{ bookingTimeRange(b) }}
            </p>

            <!-- Bekor qilish sababi: faqat backend cancellationReason qaytarsa va u bo'sh bo'lmasa chiqadi -->
            <p
                v-if="b.status === 'CANCELLED_BY_BUSINESS' && b.cancellationReason?.trim()"
                class="mt-1 rounded-xl border border-red-100 bg-red-50/70 px-3 py-2 text-xs leading-relaxed text-slate-600 wrap-break-word dark:border-red-500/20 dark:bg-red-500/5 dark:text-slate-300"
            >
              <span class="font-bold text-red-700 dark:text-red-300">{{ t('bookings.cancelReason') }}:</span>
              {{ b.cancellationReason }}
            </p>

            <div
                v-if="myReviews[b.id]"
                class="mt-1 rounded-xl border border-amber-100 bg-amber-50/60 px-3 py-2 dark:border-amber-500/20 dark:bg-amber-500/5"
            >
              <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span
                    class="inline-flex items-center gap-0.5"
                    role="img"
                    :aria-label="`${myReviews[b.id].stars} / 5`"
                >
                  <svg
                      v-for="star in 5"
                      :key="star"
                      class="h-4 w-4"
                      :class="star <= myReviews[b.id].stars ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </span>
                <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {{ t('bookings.yourReview') }}
                </span>
                <span class="text-[11px] text-slate-400">
                  {{ formatDateTime(myReviews[b.id].createdAt) }}
                </span>
              </div>
              <p
                  v-if="myReviews[b.id].comment"
                  class="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3 break-words"
              >
                {{ myReviews[b.id].comment }}
              </p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <RouterLink
                :to="`/business/${b.businessId}`"
                class="rounded-lg px-2.5 py-1.5 text-sm font-black text-slate-500 transition hover:text-teal-600 dark:text-slate-300 dark:hover:text-teal-300"
            >
              {{ t('bookings.businessPage', { name: b.businessName }) }}
            </RouterLink>
            <!-- Biznes bekor qilgan bronda: biznesga qo'ng'iroq qilish -->
            <a
              v-if="b.status === 'CANCELLED_BY_BUSINESS' && businessPhones[b.businessId]"
              :href="phoneHref(businessPhones[b.businessId])"
              :aria-label="`${t('book.call')}: ${formatPhone(businessPhones[b.businessId])}`"
              class="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-2.5 py-1.5 text-xs font-black text-white transition hover:bg-teal-700"
            >
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              {{ t('book.call') }}
            </a>
            <button
              v-if="canCancel(b.status)"
              @click="cancelTarget = b"
              class="rounded-lg cursor-pointer px-2.5 py-1.5 text-xs font-black text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
            >
              {{ t('common.cancel') }}
            </button>
            <button
              v-if="b.status === 'COMPLETED' && !myReviews[b.id] && reviewsLoaded"
              @click="openReview(b)"
              class="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-black text-teal-600 transition hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-teal-500/10"
            >
              {{ t('bookings.leaveReview') }}
            </button>
          </div>
        </div>
      </section>
    </template>

    <div
        v-if="cancelTarget"
        @click.self="cancelTarget = null"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div class="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800">
        <div class="flex items-center justify-between gap-3">
          <h3
              class="text-lg font-black text-slate-700 dark:text-white"
          >
            {{ t('bookings.cancelTitle') }}
          </h3>
          <button
              @click="cancelTarget = null"
              class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <p class="text-sm text-slate-500 dark:text-slate-400">
          <i18n-t keypath="bookings.cancelConfirm" scope="global">
            <template #service>
              <strong>{{ cancelTarget.offeredServiceName || t('common.service') }}</strong>
            </template>
            <template #date>{{ formatDateTime(cancelTarget.startAt) }}</template>
          </i18n-t>
        </p>
        <div class="grid grid-cols-2 gap-2">
          <button
              @click="cancelTarget = null"
              class="rounded-lg cursor-pointer bg-slate-100 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
          >
            {{ t('common.no') }}
          </button>
          <button
              @click="confirmCancel"
              :disabled="cancelling"
              class="rounded-lg cursor-pointer bg-red-600 py-2 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {{ cancelling ? t('bookings.cancelling') : t('bookings.yesCancel') }}
          </button>
        </div>
      </div>
    </div>

    <div
        v-if="reviewTarget"
        @click.self="reviewTarget = null"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div
          class="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800"
      >
        <div class="flex items-center justify-between gap-3">
          <h3 class="text-lg font-black text-slate-700 dark:text-white">{{ t('bookings.leaveReview') }}</h3>
          <button
              @click="reviewTarget = null"
              class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="flex items-center gap-3 rounded-2xl bg-slate-100 p-3 dark:bg-slate-900/30">
          <div class="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-teal-50 text-sm font-black text-teal-600 dark:bg-teal-500/10 dark:text-teal-300">
            {{ bookingInitial(reviewTarget) }}
          </div>
          <div class="min-w-0">
            <p
                class="truncate mb-1 text-sm font-black text-slate-900 dark:text-white"
            >
              <span class="flex items-center gap-2">
                <Building2 class="w-4 h-4"/>
                {{ reviewTarget.businessName }}
              </span>
            </p>
            <p
                class="truncate text-xs font-semibold text-slate-400"
            >
              <span class="flex items-center gap-2">
                <User class="w-4 h-4"/>
                {{ bookingStaffName(reviewTarget) }}
              </span>
            </p>
          </div>
        </div>
        <div
            class="flex flex-col items-center border-b border-gray-200 dark:border-gray-500 justify-center gap-2"
        >
          <div class="grid w-75 grid-cols-5 text-center">
            <button
              v-for="n in 5"
              :key="n"
              type="button"
              :title="starLabels(n)"
              @click="setRating(n)"
              class="text-2xl cursor-pointer transition hover:scale-110"
              :class="n <= reviewForm.stars
              ? 'text-amber-400'
              : 'text-slate-200 dark:text-slate-600'"
            >
              ★
            </button>
          </div>
          <div class="w-75 grid grid-cols-5 pb-4 text-center text-xs text-slate-400">
            <span v-for="n in 5" :key="n">{{ starLabels(n) }}</span>
          </div>
        </div>
        <label class="block">
          <span
              class="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-200"
          >
            {{ t('bookings.reviewLabel') }}
          </span>
          <textarea
              v-model="reviewForm.comment"
              rows="3"
              class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-white"
              :placeholder="t('bookings.reviewPlaceholder')"
          />
        </label>
        <p
            v-if="reviewError"
            class="text-sm text-red-600 dark:text-red-400"
        >
          {{ reviewError }}
        </p>
        <div class="grid grid-cols-2 gap-2">
          <button
              @click="reviewTarget = null"
              class="rounded-lg cursor-pointer bg-slate-100 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
          >
            {{ t('common.cancel') }}
          </button>
          <button
              @click="submitReview"
              :disabled="submittingReview"
              class="rounded-lg cursor-pointer bg-teal-600 py-2 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-60"
          >
            {{ submittingReview ? t('common.sending') : t('common.send') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {ref, computed, onMounted, onBeforeUnmount, reactive, watch, nextTick} from 'vue';
import { RouterLink } from 'vue-router';
import { useToast } from 'vue-toastification';
import { useI18n } from 'vue-i18n';
import { bookingsApi } from '@/api/bookings';
import { reviewsApi } from '@/api/reviews';
import { useAuthStore } from '@/stores/auth';
import type { Booking, BookingStatus, Review } from '@/types/api';
import { statusLabel, statusClass, statusBorderClass, formatPhone, phoneHref } from '@/utils/format';
import { businessesApi } from '@/api/businesses';
import { apiErrorMessage } from '@/utils/apiError';
import { Building2, User } from 'lucide-vue-next';
import SmsReminderChip from '@/components/SmsReminderChip.vue';
import { bookingStaffName } from '@/utils/names';
import { dateLocale } from '@/i18n';
import { trackEvent } from '@/analytics';

type BookingFilter = 'all' | 'upcoming' | 'completed' | 'cancelled';

const authStore = useAuthStore();
const toast = useToast();
const { t } = useI18n();
const bookings = ref<Booking[]>([]);
const loading = ref(false);
/** Mijozning o'z sharhlari, bookingId bo'yicha. Har bir bronga bitta sharh. */
const myReviews = ref<Record<string, Review>>({});
const reviewsLoaded = ref(false);
const activeFilter = ref<BookingFilter>('all');

const reviewTarget = ref<Booking | null>(null);
const reviewForm = reactive({
  stars: 5,
  comment: ''
});
const reviewError = ref('');
const submittingReview = ref(false);

const cancelTarget = ref<Booking | null>(null);
const cancelling = ref(false);

const PAST_STATUSES: BookingStatus[] = ['COMPLETED', 'CANCELLED_BY_CUSTOMER', 'CANCELLED_BY_BUSINESS', 'NO_SHOW'];
const CANCELLED_STATUSES: BookingStatus[] = ['CANCELLED_BY_CUSTOMER', 'CANCELLED_BY_BUSINESS', 'NO_SHOW'];

const upcoming = computed(() => bookings.value.filter((b) => !PAST_STATUSES.includes(b.status)));
const completed = computed(() => bookings.value.filter((b) => b.status === 'COMPLETED'));
const cancelled = computed(() => bookings.value.filter((b) => CANCELLED_STATUSES.includes(b.status)));
const nextBooking = computed(() => [...upcoming.value].sort((a, b) => a.startAt.localeCompare(b.startAt))[0] ?? null);

const starLabels = (star: number): string => {
  return star >= 1 && star <= 5 ? t(`bookings.stars.${star}`) : ''
}

const setRating = (star: number) => {
  reviewForm.stars = star;
}

const summaryCards = computed(() => [
  { key: 'all' as const, label: t('bookings.summary.all'), count: bookings.value.length },
  { key: 'upcoming' as const, label: t('bookings.summary.upcoming'), count: upcoming.value.length },
  { key: 'completed' as const, label: t('bookings.summary.completed'), count: completed.value.length },
  { key: 'cancelled' as const, label: t('bookings.summary.cancelled'), count: cancelled.value.length },
]);

const filterTabs = computed(() => [
  { key: 'all' as const, label: t('bookings.tabs.all') },
  { key: 'upcoming' as const, label: t('bookings.tabs.upcoming') },
  { key: 'completed' as const, label: t('bookings.tabs.completed') },
  { key: 'cancelled' as const, label: t('bookings.tabs.cancelled') },
]);

const filteredBookings = computed(() => {
  if (activeFilter.value === 'upcoming') return upcoming.value;
  if (activeFilter.value === 'completed') return completed.value;
  if (activeFilter.value === 'cancelled') return cancelled.value;
  return bookings.value;
});

const BASE_URL = (import.meta.env.VITE_BASE_API as string)
    .replace(/\/api\/v1\/?$/, '');

const getAvatarUrl = (url: string | undefined): string => {
  if (!url) return "";
  if (url.startsWith("https") || url.startsWith("http")) return url;
  return `${BASE_URL}${url}`;
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(dateLocale(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(dateLocale(), { hour: '2-digit', minute: '2-digit' });
}

function bookingTimeRange(booking: Booking): string {
  return `${formatDateTime(booking.startAt)} - ${formatTime(booking.endAt)}`;
}

function bookingInitial(booking: Booking): string {
  return (booking.businessName || 'N').trim().charAt(0).toUpperCase();
}

function canCancel(status: string): boolean {
  return status === 'PENDING' || status === 'CONFIRMED';
}

async function loadBookings() {
  if (!authStore.user) return;
  loading.value = true;
  try {
    const { data } = await bookingsApi.getAll({ customerAccountId: authStore.user.userId, size: 100 });
    bookings.value = data.content.sort((a, b) => b.startAt.localeCompare(a.startAt));
  } catch (e) {
    toast.error(apiErrorMessage(e, t('bookings.loadError')));
  } finally {
    loading.value = false;
  }
  loadMyReviews();
  loadBusinessPhones();
}

/** Bron javobida biznes raqami yo'q: biznes bekor qilgan bronlar uchun alohida olamiz. */
const businessPhones = ref<Record<string, string>>({});

async function loadBusinessPhones() {
  const ids = [...new Set(
    bookings.value
      .filter((b) => b.status === 'CANCELLED_BY_BUSINESS' && !(b.businessId in businessPhones.value))
      .map((b) => b.businessId)
  )];
  await Promise.all(
    ids.map(async (id) => {
      try {
        const { data } = await businessesApi.getById(id);
        if (data.contactPhone?.trim()) {
          businessPhones.value = { ...businessPhones.value, [id]: data.contactPhone.trim() };
        }
      } catch {
        // raqam olinmasa tugma chiqmaydi
      }
    })
  );
}

// Mijoz bo'yicha sharh filtri API'da yo'q: bajarilgan bronlardagi bizneslarning
// sharhlarini olib, bookingId bo'yicha o'zimiznikini ajratamiz.
async function loadMyReviews() {
  const completed = bookings.value.filter((b) => b.status === 'COMPLETED');
  const myBookingIds = new Set(completed.map((b) => b.id));
  const businessIds = [...new Set(completed.map((b) => b.businessId))];
  const found: Record<string, Review> = {};
  await Promise.all(
    businessIds.map(async (businessId) => {
      try {
        const { data } = await reviewsApi.getAll({ businessId });
        for (const r of data) {
          if (!myBookingIds.has(r.bookingId)) continue;
          // Backend hozircha bir bronga bir nechta sharhni qabul qiladi: eng oxirgisini olamiz
          const prev = found[r.bookingId];
          if (!prev || r.createdAt > prev.createdAt) found[r.bookingId] = r;
        }
      } catch {
        // sharhlar yuklanmasa jim o'tkazamiz
      }
    })
  );
  myReviews.value = found;
  reviewsLoaded.value = true;
}

async function confirmCancel() {
  if (!cancelTarget.value) return;
  cancelling.value = true;
  try {
    await bookingsApi.update(cancelTarget.value.id, { status: 'CANCELLED_BY_CUSTOMER' });
    cancelTarget.value = null;
    trackEvent('booking_cancelled', { by: 'client' });
    toast.success(t('bookings.cancelled'));
    await loadBookings();
  } catch (e) {
    toast.error(apiErrorMessage(e, t('bookings.cancelError')));
  } finally {
    cancelling.value = false;
  }
}

function openReview(b: Booking) {
  reviewTarget.value = b;
  reviewForm.stars = 5;
  reviewForm.comment = '';
  reviewError.value = '';
}

async function submitReview() {
  if (!reviewTarget.value) return;
  submittingReview.value = true;
  reviewError.value = '';
  try {
    const bookingId = reviewTarget.value.id;
    const comment = reviewForm.comment.trim();
    const { data } = await reviewsApi.create({
      bookingId,
      stars: reviewForm.stars,
      comment: comment || undefined
    });
    // Javob bo'sh kelsa ham kartada darhol ko'rsatamiz
    myReviews.value = {
      ...myReviews.value,
      [bookingId]: data?.bookingId
        ? data
        : ({ id: '', bookingId, businessId: null, staffId: null, staffFirstName: null, staffLastName: null,
             stars: reviewForm.stars, comment, createdAt: new Date().toISOString() } as Review),
    };
    reviewTarget.value = null;
    toast.success(t('bookings.reviewSent'));
  } catch (e) {
    reviewError.value = apiErrorMessage(e, t('bookings.reviewError'));
  } finally {
    submittingReview.value = false;
  }
}

onMounted(loadBookings);

// --- Filtr tablari ostidagi suzib yuruvchi fon ---
const tabsEl = ref<HTMLElement | null>(null);
const tabRefs = new Map<string, HTMLElement>();
const indicatorStyle = ref<Record<string, string>>({ width: '0px', opacity: '0' });
const indicatorReady = ref(false);
let tabsObserver: ResizeObserver | null = null;

function setTabRef(key: string, el: unknown) {
  if (el instanceof HTMLElement) tabRefs.set(key, el);
  else tabRefs.delete(key);
}

function updateIndicator() {
  const el = tabRefs.get(activeFilter.value);
  if (!el) return;
  indicatorStyle.value = {
    width: `${el.offsetWidth}px`,
    transform: `translateX(${el.offsetLeft}px)`,
    opacity: '1',
  };
}

watch(activeFilter, () => nextTick(updateIndicator));

// Tablar yuklanishdan keyin paydo bo'ladi: ref o'rnatilganda o'lchaymiz va o'lcham o'zgarishini kuzatamiz
// (ekran eni, til almashishi). Birinchi o'lchovdan keyingina animatsiyani yoqamiz.
watch(tabsEl, (el) => {
  tabsObserver?.disconnect();
  tabsObserver = null;
  indicatorReady.value = false;
  if (!el) return;
  nextTick(() => {
    updateIndicator();
    requestAnimationFrame(() => { indicatorReady.value = true; });
    if (typeof ResizeObserver !== 'undefined') {
      tabsObserver = new ResizeObserver(() => updateIndicator());
      tabsObserver.observe(el);
      tabRefs.forEach((btn) => tabsObserver!.observe(btn));
    }
  });
});

onBeforeUnmount(() => tabsObserver?.disconnect());

</script>
