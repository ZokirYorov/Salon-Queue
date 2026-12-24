<template>
  <div class="min-h-screen bg-slate-50/50 dark:bg-slate-900 transition-colors">
    <AppHeader />

    <main
        class="max-w-6xl mx-auto px-4 sm:px-6 py-6"
        :class="selectedService ? 'pb-28' : 'pb-6'"
    >
      <button
          type="button"
          @click="router.back()"
          class="text-gray-800 rounded-lg cursor-pointer dark:hover:bg-gray-800 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 border border-gray-200 px-2 py-1 mb-2"
      >
        <i class="fa-solid fa-arrow-left"></i>
        {{ t('common.back') }}
      </button>
      <p
          v-if="loadError"
          class="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-md px-3 py-2 mb-6"
      >
        {{ loadError }}
      </p>

      <div
          v-if="!loadingServices && business"
          class="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden mb-5"
      >
        <div class="h-40 bg-slate-950 relative">
          <img
              v-if="businessImage"
              :src="getAvatarUrl(businessImage)"
              :alt="business.name"
              class="absolute inset-0 w-full h-full object-cover opacity-80"
          />
          <div v-else class="absolute inset-0 bg-[linear-gradient(135deg,#0f766e,#f59e0b)]" />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-slate-950/10" />
          <div class="absolute left-4 right-4 bottom-4 flex flex-wrap items-end justify-between gap-3">
            <div class="min-w-0">
              <span
                  class="inline-flex rounded-full bg-white/95 px-3 py-1 text-xs font-black text-slate-900 mb-2"
              >
                {{ categoryLabel(business.category) }}
              </span>
              <h1
                  class="text-2xl sm:text-3xl font-black text-white truncate"
              >
                {{ business.name }}
              </h1>
            </div>
            <span
                class="rounded-full px-3 py-1.5 text-xs font-black shadow-sm"
                :class="todayOpen ? 'bg-teal-500 text-white' : 'bg-amber-400 text-slate-950'"
            >
              {{ todayOpen ? t('book.todayHours', { hours: todayHoursLabel }) : t('book.todayClosed') }}
            </span>
          </div>
        </div>
        <div class="p-4">
          <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <div class="min-w-0">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <h2
                      class="text-sm font-bold text-slate-900 dark:text-white"
                  >
                    {{ t('book.about') }}
                  </h2>
                  <p
                      class="text-xs text-slate-900 dark:text-slate-300 truncate"
                  >
                    {{ t('book.address', { address: business.addressLine || business.city }) }}
                  </p>
                </div>
                <div
                    v-if="businessReviewCount > 0"
                    class="flex-shrink-0 flex items-center gap-1 bg-amber-50 dark:bg-amber-500/10 rounded-full px-2.5 py-1"
                >
                  <span class="text-amber-500 text-sm">⭐</span>
                  <span
                      class="text-xs font-bold text-slate-800 dark:text-white"
                  >
                    {{ businessAvgRating.toFixed(1) }}
                  </span>
                  <span
                      class="text-xs text-slate-500 dark:text-slate-400"
                  >
                    ({{ businessReviewCount }})
                  </span>
                </div>
              </div>
              <p
                  v-if="business.description"
                  class="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-2"
              >
                {{ business.description }}
              </p>
              <div class="mt-4 grid grid-cols-2 gap-3 text-gray-600 dark:text-slate-400 text-xs sm:grid-cols-4">
                <div class="border-l-2 border-teal-500 pl-3">
                  <p class="font-semibold">{{ t('book.rating') }}</p>
                  <p
                      class="mt-1 font-black text-slate-900 dark:text-white"
                  >
                    {{ businessReviewCount > 0 ? businessAvgRating.toFixed(1) : t('common.new') }}
                  </p>
                </div>
                <div class="border-l-2 border-amber-400 pl-3">
                  <p class="font-semibold">{{ t('book.reviews') }}</p>
                  <p
                      class="mt-1 font-black text-slate-900 dark:text-white"
                  >
                    {{ t('book.reviewsCount', { n: businessReviewCount }) }}
                  </p>
                </div>
                <div class="border-l-2 border-indigo-400 pl-3">
                  <p class="font-semibold">{{ t('book.today') }}</p>
                  <p
                      class="mt-1 font-black text-slate-900 dark:text-white"
                  >
                    {{ todayOpen ? todayHoursLabel : t('book.closed') }}
                  </p>
                </div>
                <div class="border-l-2 border-slate-300 pl-3 dark:border-slate-600">
                  <p class="font-semibold">{{ t('book.region') }}</p>
                  <p
                      class="mt-1 truncate font-black text-slate-900 dark:text-white"
                  >
                    {{ business.city || t('book.notSet') }}
                  </p>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-2 mt-4 text-xs">
                <div
                    v-if="business.contactPhone"
                    class="inline-flex items-stretch overflow-hidden rounded-full border border-teal-600 dark:border-teal-500"
                >
                  <a
                      :href="phoneHref(business.contactPhone)"
                      :aria-label="`${t('book.call')}: ${formattedPhone}`"
                      class="inline-flex items-center gap-1.5 bg-teal-600 px-3 py-2 font-black text-white transition hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                  >
                    <svg
                        class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    {{ t('book.call') }}
                  </a>
                  <span
                      class="inline-flex items-center bg-white px-3 py-2 font-bold tabular-nums whitespace-nowrap text-slate-700 select-all dark:bg-slate-800 dark:text-slate-200"
                  >
                    {{ formattedPhone }}
                  </span>
                </div>
                <a
                  v-if="directionsUrl"
                  :href="directionsUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-2 font-black text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-600 dark:text-slate-300 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
                >
                  <svg
                      class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  {{ t('book.directions') }}
                </a>
                <span class="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium">
                  <svg
                      class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <template
                      v-if="todayHours && !todayHours.closed && todayHours.opensAt && todayHours.closesAt"
                  >
                    {{ t('book.todayHours', { hours: `${todayHours.opensAt.slice(0, 5)}–${todayHours.closesAt.slice(0, 5)}` }) }}
                  </template>
                  <template
                      v-else
                  >
                    {{ t('book.todayClosed') }}
                  </template>
                </span>
              </div>
            </div>
            <BusinessMap
              v-if="business.latitude != null && business.longitude != null"
              :latitude="business.latitude"
              :longitude="business.longitude"
              :title="business.name"
              class="z-10"
            />
          </div>
        </div>
      </div>

      <div
          v-if="loadingServices"
          class="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5 animate-pulse space-y-4"
      >
        <div class="h-3.5 w-32 bg-slate-100 dark:bg-slate-700 rounded" />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div class="h-16 bg-slate-100 dark:bg-slate-700 rounded-xl" />
          <div class="h-16 bg-slate-100 dark:bg-slate-700 rounded-xl" />
        </div>
      </div>

      <div v-else class="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 mb-6 shadow-sm overflow-hidden">
        <div class="border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-700 dark:bg-slate-800/70">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 class="text-base font-black text-slate-900 dark:text-white">{{ t('book.title') }}</h2>
              <p class="mt-0.5 text-xs font-semibold text-slate-400">{{ bookingProgressLabel }}</p>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="step in bookingSteps"
                :key="step.key"
                class="rounded-full px-3 py-1.5 text-xs font-black"
                :class="step.done
                ? 'bg-teal-600 text-white'
                : step.active
                ? 'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300'
                : 'bg-white text-slate-400 dark:bg-slate-700 dark:text-slate-400'"
              >
                {{ step.label }}
              </span>
            </div>
          </div>
        </div>
        <div class="step-row">
          <div class="step-rail">
            <span
                class="step-num"
                :class="{ done: step1Done, active: !step1Done }"
            >
              <svg
                  v-if="step1Done"
                  class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
              </svg>
              <template v-else>1</template>
            </span>
            <span class="step-line" />
          </div>
          <div class="step-body">
            <p class="text-sm font-bold text-slate-800 dark:text-white">{{ t('book.chooseService') }}</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
              <button
                v-for="svc in services"
                :key="svc.id"
                type="button"
                @click="selectService(svc)"
                class="flex items-center cursor-pointer gap-3 text-left border rounded-xl p-2.5 transition"
                :class="form.offeredServiceId === svc.id
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20'
                : 'border-slate-200 dark:border-slate-600 hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'"
              >
                <div class="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700 flex-shrink-0 flex items-center justify-center">
                  <img
                      v-if="svc.imageUrl"
                      :src="getAvatarUrl(svc.imageUrl)"
                      :alt="svc.name"
                      class="w-full h-full object-cover"
                  />
                  <span
                      v-else
                      class="text-indigo-400 text-lg font-bold"
                  >
                    {{ svc.name.charAt(0).toUpperCase() }}
                  </span>
                </div>
                <div class="min-w-0">
                  <div
                      class="text-sm font-semibold text-slate-900 dark:text-white truncate"
                  >
                    {{ svc.name }}
                  </div>
                  <div
                      class="text-xs text-slate-500 dark:text-slate-400 mt-0.5"
                  >
                    {{ svc.durationMinutes }} {{ t('common.minutes') }} · {{ formatPrice(svc.basePrice) }}
                  </div>
                </div>
              </button>
            </div>
            <p
                v-if="!loadingServices && services.length === 0"
                class="text-sm text-slate-400 mt-2"
            >
              {{ t('book.noServices') }}
            </p>
            <p
                v-if="selectedService?.description"
                class="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed"
            >
              {{ selectedService.description }}
            </p>
          </div>
        </div>

        <div class="step-row" :class="{ 'step-locked': !step2Reachable }">
          <div class="step-rail">
            <span
                class="step-num"
                :class="{ done: step2Done, active: step2Reachable && !step2Done }"
            >
              <svg
                  v-if="step2Done"
                  class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
              </svg>
              <template v-else>2</template>
            </span>
            <span class="step-line" />
          </div>
          <div class="step-body">
            <p class="text-sm font-bold text-slate-800 dark:text-white">{{ t('book.chooseDate') }}</p>
            <div class="flex flex-wrap items-center gap-2 mt-3">
              <button
                type="button"
                @click="form.date = todayIso()"
                :class="['px-3 py-1.5 cursor-pointer rounded-lg text-xs font-semibold border transition',
                form.date === todayIso()
                ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
                : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                ]"
              >
                {{ t('book.today') }}
              </button>
              <button
                type="button"
                @click="form.date = tomorrowIso()"
                :class="['px-3 py-1.5 cursor-pointer rounded-lg text-xs font-semibold border transition',
                 form.date === tomorrowIso()
                 ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
                 : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                 ]"
              >
                {{ t('book.tomorrow') }}
              </button>
              <DatePicker v-model="form.date" :min="todayIso()" />
            </div>
          </div>
        </div>

        <div
            class="step-row"
            :class="{ 'step-locked': !step3Reachable }"
        >
          <div class="step-rail">
            <span
                class="step-num"
                :class="{ done: step3Done, active: step3Reachable && !step3Done }"
            >
              <svg
                  v-if="step3Done"
                  class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
              </svg>
              <template v-else>3</template>
            </span>
            <span class="step-line" />
          </div>
          <div class="step-body">
            <p class="text-sm font-bold text-slate-800 dark:text-white">{{ t('book.chooseStaff') }}</p>
            <div
                v-if="filteredStaff.length === 0"
                class="text-sm text-slate-400 mt-2"
            >
              {{ t('book.noStaff') }}
            </div>
            <!-- Telefon: 1 ustun · sm–md: karta mazmuniga qarab (kamida 15rem) · lg: 3 ustun -->
            <div class="grid grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] lg:grid-cols-3 gap-2 mt-3">
              <button
                v-for="s in filteredStaff"
                :key="s.id"
                type="button"
                @click="selectStaff(s.id)"
                :aria-pressed="form.staffId === s.id"
                class="relative flex cursor-pointer items-center gap-3 text-left border rounded-xl p-3 transition"
                :class="[
                  form.staffId === s.id
                    ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-600 hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-slate-700/50',
                  staffAvailability[s.id]?.free === 0 && form.staffId !== s.id ? 'opacity-60' : ''
                ]"
              >
                <span class="relative flex-shrink-0">
                  <span class="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-teal-500 text-white text-base font-bold flex items-center justify-center overflow-hidden">
                    <img
                      v-if="s.avatarUrl"
                      :src="getAvatarUrl(s.avatarUrl)"
                      :alt="personName(s)"
                      class="w-full h-full object-cover"
                    />
                    <template v-else>{{ firstInitial(s) }}</template>
                  </span>
                  <span
                      class="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-800"
                      :class="staffAvailability[s.id]?.free ? 'bg-emerald-500' : 'bg-slate-400'"
                  />
                </span>

                <span class="min-w-0 flex-1">
                  <span class="flex items-center gap-2">
                    <span class="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {{ personName(s) }}
                    </span>
                    <span
                        v-if="staffRatings[s.id]"
                        class="flex-shrink-0 inline-flex items-center gap-0.5 text-xs font-bold text-amber-600 dark:text-amber-400"
                    >
                      ⭐ {{ staffRatings[s.id].toFixed(1) }}
                      <span class="font-medium text-slate-400">({{ staffReviewCounts[s.id] }})</span>
                    </span>
                    <span
                        v-else
                        class="flex-shrink-0 rounded-full bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-700 dark:bg-teal-500/10 dark:text-teal-300"
                    >
                      {{ t('common.new') }}
                    </span>
                  </span>

                  <span
                      v-if="staffAvailability[s.id]?.next != null"
                      class="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400"
                  >
                    <svg class="w-3.5 h-3.5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>
                      {{ t('book.staffNextFree') }}
                      <b class="font-bold text-slate-800 dark:text-slate-100 tabular-nums">{{ minutesToLabel(staffAvailability[s.id].next!) }}</b>
                      · {{ t('book.staffFreeCount', { n: staffAvailability[s.id].free }) }}
                    </span>
                  </span>
                  <span
                      v-else-if="possibleStarts.length"
                      class="mt-1 block text-xs font-medium text-slate-400"
                  >
                    {{ t('book.staffFullyBooked') }}
                  </span>
                </span>
                <span
                    class="flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition"
                    :class="form.staffId === s.id ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 dark:border-slate-500'"
                    aria-hidden="true"
                >
                  <svg v-if="form.staffId === s.id" class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              </button>
            </div>
          </div>
        </div>

        <div
            class="step-row"
            :class="{ 'step-locked': !step4Reachable }"
        >
          <div class="step-rail">
            <span
                class="step-num"
                :class="{ done: step4Done, active: step4Reachable && !step4Done }"
            >
              <svg
                  v-if="step4Done"
                  class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
              </svg>
              <template v-else>4</template>
            </span>
            <span class="step-line" />
          </div>
          <div class="step-body">
            <div class="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p class="text-sm font-bold text-slate-800 dark:text-white">{{ t('book.chooseTime') }}</p>
                <p
                    v-if="dayHoursLabel"
                    class="mt-1 text-xs font-semibold text-slate-400"
                >
                  {{ t('book.freeSlots', { hours: dayHoursLabel, n: availableStarts.length }, availableStarts.length) }}
                </p>
              </div>
              <button
                v-if="unavailableStarts.length > 0"
                type="button"
                class="w-fit cursor-pointer rounded-full border border-slate-200 px-3 py-1.5 text-xs font-black text-slate-500 transition hover:border-teal-400 hover:text-teal-700 dark:border-slate-600 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300"
                @click="showUnavailableSlots = !showUnavailableSlots"
              >
                {{ showUnavailableSlots ? t('book.hideBusy') : t('book.showBusy') }}
              </button>
            </div>
            <p
                v-if="dayClosed"
                class="text-sm text-amber-600 dark:text-amber-400 mt-2"
            >
              {{ t('book.dayClosed') }}
            </p>
            <p
                v-else-if="availableStarts.length === 0"
                class="text-sm text-slate-400 mt-2"
            >
              {{ t('book.noSlots') }}
            </p>
            <div
                v-else
                class="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-3"
            >
              <button
                v-for="min in availableStarts"
                :key="min"
                type="button"
                @click="form.startMinutes = min"
                class="text-xs cursor-pointer font-semibold py-2 rounded-lg border transition"
                :class="[
                  form.startMinutes === min ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700' : '',
                  form.startMinutes !== min ? 'border-slate-200 dark:border-slate-600 hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-300' : ''
                ]"
              >
                {{ minutesToLabel(min) }}
              </button>
            </div>
            <div
                v-if="showUnavailableSlots && unavailableStarts.length > 0"
                class="mt-4"
            >
              <p class="text-xs font-black uppercase tracking-wide text-slate-400">
                {{ t('book.busyOrPast') }}
              </p>
              <div class="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-2">
                <button
                  v-for="min in unavailableStarts"
                  :key="min"
                  type="button"
                  disabled
                  class="rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-500 line-through decoration-2 opacity-70 dark:border-slate-500 dark:bg-slate-700 dark:text-slate-500"
                  :title="slotUnavailableReason(min)"
                >
                  {{ minutesToLabel(min) }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
            class="step-row last"
            :class="{ 'step-locked': !step5Reachable }"
        >
          <div class="step-rail">
            <span class="step-num" :class="{ active: step5Reachable }">5</span>
          </div>
          <div class="step-body">
            <p
                class="text-sm font-bold text-slate-800 dark:text-white"
            >
              {{ t('book.note') }}
              <span class="font-normal text-slate-400">{{ t('book.optional') }}</span>
            </p>
            <textarea
                v-model="form.customerNote"
                rows="2"
                class="w-full border border-slate-200 dark:border-slate-600 dark:bg-slate-700 font-bold text-slate-800 dark:text-white dark:placeholder-slate-400 rounded-lg px-3 py-2 text-sm mt-3"
                :placeholder="t('book.notePlaceholder')">

            </textarea>
            <p
                v-if="submitError"
                class="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-md px-3 py-2 mt-3"
            >
              {{ submitError }}
            </p>
          </div>
        </div>
      </div>
      <div
          v-if="!loadingServices"
          class="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm p-4 sm:p-5 mb-4"
      >
        <button
            type="button"
            @click="reviewsOpen = !reviewsOpen"
            class="w-full flex cursor-pointer items-center justify-between gap-3 text-left rounded-2xl bg-slate-50 px-4 py-3 transition hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-slate-900/50"
        >
          <div class="flex min-w-0 items-center gap-3">
            <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 dark:bg-amber-500/10">★</span>
            <span class="min-w-0">
              <span class="block text-sm font-black text-slate-800 dark:text-white">{{ t('book.customerReviews') }}</span>
              <span class="block text-xs font-semibold text-slate-400">{{ t('book.reviewsSubtitle') }}</span>
            </span>
          </div>
          <div class="flex items-center gap-2">
            <div
                v-if="businessReviewCount > 0"
                class="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs shadow-sm dark:bg-slate-800"
            >
              <span class="text-amber-500">⭐</span>
              <span
                  class="font-bold text-slate-800 dark:text-white"
              >
                {{ businessAvgRating.toFixed(1) }}
              </span>
              <span
                  class="text-slate-400"
              >
                {{ t('book.reviewsTotal', { n: businessReviewCount }, businessReviewCount) }}
              </span>
            </div>
            <svg
                class="w-4 h-4 text-slate-400 transition-transform"
                :class="{ 'rotate-180': reviewsOpen }" fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </button>

        <template v-if="reviewsOpen">
          <p
              v-if="loadingReviews"
              class="text-sm text-slate-400 mt-3"
          >
            {{ t('common.loading') }}
          </p>
          <p
              v-else-if="businessReviews.length === 0"
              class="text-sm text-slate-400 mt-3"
          >
            {{ t('book.noReviews') }}
          </p>
          <div v-else class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div
                v-for="r in visibleBusinessReviews"
                :key="r.id"
                class="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 transition hover:border-teal-300 hover:bg-white dark:border-slate-700 dark:bg-slate-900/30 dark:hover:border-teal-500/50 dark:hover:bg-slate-900/50"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="flex min-w-0 items-center gap-2">
                <span
                    class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-teal-600 text-xs font-black text-white"
                >
                  {{ reviewInitial(r) }}
                </span>
                  <div class="min-w-0">
                    <p
                        class="truncate text-sm font-black text-slate-800 dark:text-white"
                    >
                      {{ reviewCustomerName(r) }}
                    </p>
                    <p
                        v-if="reviewStaffName(r, '')"
                        class="truncate text-xs font-semibold text-slate-400"
                    >
                      {{ t('book.staffName', { name: reviewStaffName(r, '') }) }}
                    </p>
                  </div>
                </div>
                <span
                    class="text-amber-400 text-xs"
                >
                {{ '★'.repeat(r.stars) }}{{ '☆'.repeat(5 - r.stars) }}
              </span>
              </div>
              <template v-if="r.comment">
                <p
                    class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                    :class="expandedReviewIds.has(r.id) ? '' : 'line-clamp-2'"
                >
                  {{ r.comment }}
                </p>
                <button
                    v-if="isLongReview(r.comment)"
                    type="button"
                    @click="toggleReviewExpanded(r.id)"
                    class="mt-2 text-xs font-black text-teal-600 hover:underline dark:text-teal-300"
                >
                  {{ expandedReviewIds.has(r.id) ? t('book.showLess') : t('book.showMore') }}
                </button>
              </template>
              <p
                  class="mt-3 border-t border-slate-200 pt-3 text-[11px] font-semibold text-slate-400 dark:border-slate-700"
              >
                {{ formatDate(r.createdAt) }}
              </p>
            </div>
          </div>
          <button
              v-if="businessReviews.length > visibleBusinessReviews.length"
              type="button"
              class="mt-4 cursor-pointer rounded-full border border-slate-200 px-4 py-2 text-xs font-black text-slate-600 transition hover:border-teal-400 hover:text-teal-700 dark:border-slate-600 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-300"
              @click="showAllReviews = true"
          >
            {{ t('book.moreReviews', { n: businessReviews.length - visibleBusinessReviews.length }, businessReviews.length - visibleBusinessReviews.length) }}
          </button>
        </template>
      </div>
    </main>

    <div
      v-if="selectedService"
      class="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] sm:bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
    >
      <div class="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-4">
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold text-slate-900 dark:text-white truncate">
            {{ selectedService.name }}
            <span
                v-if="selectedStaff"
                class="text-slate-400 font-normal"
            >· {{ personName(selectedStaff) }}
            </span>
          </p>
          <p class="text-xs text-slate-500 dark:text-slate-400 truncate">
            <template v-if="form.startMinutes !== null">
              {{ formatDate(form.date) }}, {{ minutesToLabel(form.startMinutes) }} — {{ formatPrice(selectedService.basePrice) }}
            </template>
            <template v-else>
              {{ t('book.continueHint') }}
            </template>
          </p>
        </div>
        <button
            type="button"
            @click="openModal = true"
            class="flex-shrink-0 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 p-2.5 rounded-xl transition cursor-pointer"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          :disabled="submitting || form.startMinutes === null"
          @click="submit"
          class="flex-shrink-0 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold cursor-pointer px-5 py-2.5 rounded-xl transition"
          :class="{ 'disabled:opacity-40 cursor-not-allowed': submitting || form.startMinutes === null }"
        >
          {{ submitting ? t('common.sending') : authStore.user ? t('book.book') : t('book.signIn') }}
        </button>
      </div>
    </div>
  </div>
  <div
      v-if="openModal === true"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 transition-opacity w-full h-full"
      @click.self="openModal = false"
  >
    <div
        class=" bg-white dark:bg-gray-800 p-6 rounded-2xl flex flex-col justify-between gap-4 relative"
    >
      <button
          class="w-4 h-4 p-3.5 cursor-pointer hover:border-gray-300 dark:hover:border-gray-400 dark:border-gray-600 border text-lg border-gray-200 dark:text-gray-400 dark:hover:text-gray-200 text-gray-500 flex items-center justify-center absolute rounded-md top-2 right-2"
          @click="openModal = false"
      >
        <i class="fa-solid fa-xmark"></i>
      </button>
      <div class="flex flex-col items-center border-b border-slate-200 dark:border-slate-700 py-6">
        <p class="text-lg font-bold text-slate-600 dark:text-white">{{ t('book.cancelTitle') }}</p>
        <p class="text-blue-800 dark:text-blue-400 text-sm font-semibold">{{ t('book.cancelHint') }}</p>
      </div>
      <div class="flex items-center gap-2 justify-center">
        <button
            class="text-slate-600 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold"
            @click="openModal = false"
        >
          {{ t('common.no') }}
        </button>
        <button
            class="bg-red-600 hover:bg-red-700 text-white cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold"
            @click="formCleaned"
        >
          {{ t('book.yesCancel') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useToast } from 'vue-toastification';
import { businessesApi } from '@/api/businesses';
import { servicesApi } from '@/api/services';
import { staffApi } from '@/api/staff';
import { businessHoursApi } from '@/api/businessHours';
import { bookingsApi } from '@/api/bookings';
import { reviewsApi } from '@/api/reviews';
import { useAuthStore } from '@/stores/auth';
import { useAuthModal } from '@/composables/useAuthModal';
import type { Business, OfferedService, StaffMember, BusinessHours, Booking, Review } from '@/types/api';
import { weekdayFromDate, toMinutes, todayIso, isStaffBusy, generatePossibleStarts, minutesToLabel, dateAndMinutesToIso } from '@/utils/scheduling';
import { formatPrice, formatDate, formatPhone, phoneHref } from '@/utils/format';
import { firstInitial, personName, reviewCustomerName, reviewStaffName } from '@/utils/names';
import { apiErrorMessage } from '@/utils/apiError';
// import { mediaUrl } from '@/utils/media';
import DatePicker from '@/components/DatePicker.vue';
import AppHeader from '@/components/AppHeader.vue';
import BusinessMap from '@/components/BusinessMap.vue';
import { trackEvent } from '@/analytics';

const { t } = useI18n();
const toast = useToast();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const authModal = useAuthModal();
const businessId = route.params.id as string;

const business = ref<Business | null>(null);
const services = ref<OfferedService[]>([]);
const staff = ref<StaffMember[]>([]);
const hours = ref<BusinessHours[]>([]);
const dayBookings = ref<Booking[]>([]);
const loadingServices = ref(false);
const loadError = ref('');
const submitting = ref(false);
const submitError = ref('');
const openModal = ref(false);
const showUnavailableSlots = ref(false);

const form = reactive({
  offeredServiceId: '',
  date: todayIso(),
  staffId: '',
  startMinutes: null as number | null,
  customerNote: ''
});

const formCleaned = () => {
  form.offeredServiceId = '';
  form.staffId = '';
  form.startMinutes = null;
  form.customerNote = '';
  openModal.value = false;
  toast.info(t('book.selectionCleared'));
}



const formattedPhone = computed(() => formatPhone(business.value?.contactPhone));

function tomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const selectedService = computed(() => services.value.find((s) => s.id === form.offeredServiceId) || null);
const selectedStaff = computed(() => staff.value.find((s) => s.id === form.staffId) || null);
const filteredStaff = computed(() => {
  if (!form.offeredServiceId) return staff.value;
  return staff.value.filter((s) => s.serviceIds?.includes(form.offeredServiceId));
});
const staffRatings = ref<Record<string, number>>({});
const staffReviewCounts = ref<Record<string, number>>({});
const businessAvgRating = ref(0);
const businessReviewCount = ref(0);
const businessReviews = ref<Review[]>([]);
const reviewsOpen = ref(true);
const showAllReviews = ref(false);
const expandedReviewIds = ref<Set<string>>(new Set());
const visibleBusinessReviews = computed(() => showAllReviews.value ? businessReviews.value : businessReviews.value.slice(0, 3));
const directionsUrl = computed(() => {
  if (!business.value) return '';
  if (business.value.latitude != null && business.value.longitude != null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${business.value.latitude},${business.value.longitude}`;
  }
  const destination = [business.value.addressLine, business.value.city].filter(Boolean).join(', ');
  return destination ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}` : '';
});

const CATEGORIES: Business['category'][] = ['BARBER', 'BEAUTY', 'MEDICAL', 'REPAIR', 'CONSULTING', 'EDUCATION', 'FITNESS', 'AUTO', 'LEGAL', 'OTHER'];

function categoryLabel(category?: Business['category']) {
  return t(`categories.${category && CATEGORIES.includes(category) ? category : 'OTHER'}`);
}

function toggleReviewExpanded(id: string) {
  if (expandedReviewIds.value.has(id)) {
    expandedReviewIds.value.delete(id);
  } else {
    expandedReviewIds.value.add(id);
  }
  expandedReviewIds.value = new Set(expandedReviewIds.value);
}

function reviewInitial(review: Review) {
  return reviewCustomerName(review).trim().charAt(0).toUpperCase();
}

function isLongReview(comment?: string | null) {
  if (!comment) return false;
  return comment.trim().length > 90 || comment.includes('\n');
}

const loadingReviews = ref(false);

const step1Done = computed(() => !!selectedService.value);
const step2Reachable = computed(() => step1Done.value);
const step2Done = computed(() => step2Reachable.value && !!form.date);
const step3Reachable = computed(() => step2Done.value);
const step3Done = computed(() => step3Reachable.value && !!form.staffId);
const step4Reachable = computed(() => step3Done.value);
const step4Done = computed(() => step4Reachable.value && !!form.startMinutes);
const step5Reachable = computed(() => step4Done.value);

const todayHours = computed(() => hours.value.find((h) => h.weekday === weekdayFromDate(todayIso())));
const dayHours = computed(() => hours.value.find((h) => h.weekday === weekdayFromDate(form.date)));
const dayClosed = computed(() => !dayHours.value || dayHours.value.closed || !dayHours.value.opensAt || !dayHours.value.closesAt);
const dayHoursLabel = computed(() =>
  !dayClosed.value && dayHours.value?.opensAt && dayHours.value?.closesAt
    ? `${dayHours.value.opensAt.slice(0, 5)}-${dayHours.value.closesAt.slice(0, 5)}`
    : ''
);
const todayOpen = computed(() => !!todayHours.value && !todayHours.value.closed && !!todayHours.value.opensAt && !!todayHours.value.closesAt);
const todayHoursLabel = computed(() =>
  todayOpen.value && todayHours.value?.opensAt && todayHours.value?.closesAt
    ? `${todayHours.value.opensAt.slice(0, 5)}-${todayHours.value.closesAt.slice(0, 5)}`
    : ''
);
const businessImage = computed(() => services.value.find((service) => service.imageUrl)?.imageUrl ?? null);
const bookingSteps = computed(() => [
  { key: 'service', label: t('book.steps.service'), done: step1Done.value, active: !step1Done.value },
  { key: 'date', label: t('book.steps.date'), done: step2Done.value, active: step2Reachable.value && !step2Done.value },
  { key: 'staff', label: t('book.steps.staff'), done: step3Done.value, active: step3Reachable.value && !step3Done.value },
  { key: 'time', label: t('book.steps.time'), done: step4Done.value, active: step4Reachable.value && !step4Done.value },
]);
const bookingProgressLabel = computed(() => {
  if (!step1Done.value) return t('book.progress.service');
  if (!step2Done.value) return t('book.progress.date');
  if (!step3Done.value) return t('book.progress.staff');
  if (!step4Done.value) return t('book.progress.time');
  return t('book.progress.ready');
});

const possibleStarts = computed(() => {
  if (dayClosed.value || !selectedService.value || !dayHours.value?.opensAt || !dayHours.value?.closesAt) return [];
  return generatePossibleStarts(
    toMinutes(dayHours.value.opensAt),
    toMinutes(dayHours.value.closesAt),
    selectedService.value.durationMinutes,
    15
  );
});
const availableStarts = computed(() => possibleStarts.value.filter((min) => !isSlotDisabled(min)));
const unavailableStarts = computed(() => possibleStarts.value.filter((min) => isSlotDisabled(min)));

/** Har bir xodim uchun tanlangan kundagi bo'sh vaqtlar: kartada "eng yaqin bo'sh vaqt" ko'rsatish uchun. */
const staffAvailability = computed(() => {
  const result: Record<string, { free: number; next: number | null }> = {};
  const svc = selectedService.value;
  for (const s of filteredStaff.value) {
    if (!svc) {
      result[s.id] = { free: 0, next: null };
      continue;
    }
    const free = possibleStarts.value.filter(
      (min) => !isSlotPast(min) && !isStaffBusy(dayBookings.value, s.id, min, min + svc.durationMinutes)
    );
    result[s.id] = { free: free.length, next: free[0] ?? null };
  }
  return result;
});

function isSlotBusy(min: number): boolean {
  if (!form.staffId || !selectedService.value) return false;
  return isStaffBusy(dayBookings.value, form.staffId, min, min + selectedService.value.durationMinutes);
}

function isSlotPast(min: number): boolean {
  if (form.date !== todayIso()) return false;
  const now = new Date();
  return min <= now.getHours() * 60 + now.getMinutes();
}

function isSlotDisabled(min: number): boolean {
  return isSlotBusy(min) || isSlotPast(min);
}

function slotUnavailableReason(min: number): string {
  if (isSlotPast(min)) return t('book.slotPast');
  if (isSlotBusy(min)) return t('book.slotBusy');
  return t('book.slotUnavailable');
}

async function loadStatic() {
  loadError.value = '';
  try {
    const [bizRes, svcRes, staffRes, hoursRes] = await Promise.all([
      businessesApi.getById(businessId),
      servicesApi.getAll(businessId),
      staffApi.getAll(businessId),
      businessHoursApi.getAll(businessId),
    ]);
    business.value = bizRes.data;
    services.value = svcRes.data.filter((s) => s.active);
    staff.value = staffRes.data.filter((s) => s.active);
    hours.value = hoursRes.data;
    await loadStaffRatings();
    await loadBusinessRating();
  } catch (e) {
    loadError.value = apiErrorMessage(e, t('book.loadError'));
  } finally {
    loadingServices.value = false;
  }
}

async function loadBusinessRating() {
  loadingReviews.value = true;
  try {
    const { data } = await reviewsApi.getAll({ businessId });
    businessReviewCount.value = data.length;
    businessAvgRating.value = data.length ? data.reduce((sum, r) => sum + r.stars, 0) / data.length : 0;
    businessReviews.value = [...data].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    // reyting yuklanmasa jim o'tkazamiz
  } finally {
    loadingReviews.value = false;
  }
}

async function loadStaffRatings() {
  await Promise.all(
    staff.value.map(async (s) => {
      try {
        const { data } = await reviewsApi.getAll({ staffId: s.id });
        if (data.length > 0) {
          staffRatings.value[s.id] = data.reduce((sum, r) => sum + r.stars, 0) / data.length;
          staffReviewCounts.value[s.id] = data.length;
        }
      } catch {
        // reyting yuklanmasa jim o'tkazamiz
      }
    })
  );
}

async function loadDayBookings() {
  if (!form.date) return;
  try {
    const { data } = await bookingsApi.availability({ businessId, date: form.date });
    dayBookings.value = data.map((booking) => ({
      ...booking,
      customerId: null,
      businessId,
      offeredServiceId: '',
      customerNote: '',
      createdAt: booking.startAt,
      updatedAt: booking.endAt,
    }));
  } catch {
    dayBookings.value = [];
  }
}

onMounted(() => {
  loadingServices.value = true;
  loadStatic();
  loadDayBookings();
});

watch(() => form.date, () => {
  form.startMinutes = null;
  showUnavailableSlots.value = false;
  loadDayBookings();
});

watch(() => form.offeredServiceId, () => {
  if (form.staffId && !filteredStaff.value.some((s) => s.id === form.staffId)) {
    form.staffId = '';
  }
  showUnavailableSlots.value = false;
});

watch(() => form.staffId, () => {
  showUnavailableSlots.value = false;
});

watch(availableStarts, () => {
  if (form.startMinutes !== null && !availableStarts.value.includes(form.startMinutes)) {
    form.startMinutes = null;
  }
});

// Login/registerdan keyin band vaqtlarni yangilab olamiz.
watch(() => authStore.user, (user) => {
  if (user) loadDayBookings();
});

function selectService(svc: OfferedService) {
  if (form.offeredServiceId === svc.id) {
    form.offeredServiceId = '';
    form.staffId = '';
    form.startMinutes = null;
  } else {
    form.offeredServiceId = svc.id;
    form.staffId = '';
    form.startMinutes = null;
  }
}

const BASE_URL = import.meta.env.VITE_BASE_API as string;

const getAvatarUrl = (url: string | undefined): string => {
  if (!url) return "";
  if (url.startsWith("https")) return url;
  return `${BASE_URL}${url}`;
};

function selectStaff(id: string) {
  if (form.staffId === id) {
    form.staffId = '';
    form.startMinutes = null;
  } else {
    form.staffId = id;
    form.startMinutes = null;
  }
}

async function submit() {
  if (!selectedService.value || form.startMinutes === null) return;
  if (!authStore.user) {
    authModal.open({ mode: 'login', onSuccess: submit });
    return;
  }
  submitting.value = true;
  submitError.value = '';
  try {
    // Yuborishdan oldin eng so'nggi bandlikni qayta tekshiramiz.
    await loadDayBookings();
    if (isSlotDisabled(form.startMinutes)) {
      submitError.value = t('book.slotTaken');
      toast.error(submitError.value);
      form.startMinutes = null;
      submitting.value = false;
      return;
    }
    const startAt = dateAndMinutesToIso(form.date, form.startMinutes);
    const endAt = dateAndMinutesToIso(form.date, form.startMinutes + selectedService.value.durationMinutes);
    await bookingsApi.create({
      businessId,
      offeredServiceId: form.offeredServiceId,
      staffId: form.staffId,
      startAt,
      endAt,
      customerNote: form.customerNote.trim() || undefined,
    });
    trackEvent('booking_created', { source: 'client' });
    toast.success(t('book.bookedSuccess'));
    await router.push('/client/my');
  } catch (e: any) {
    // Xato pastki panel tugmasidan uzoqda chiqadi, shuning uchun toast bilan ham ko'rsatamiz
    submitError.value = apiErrorMessage(e, t('book.submitError'));
    toast.error(submitError.value);
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.step-row {
  display: flex;
  gap: 14px;
  padding: 20px 20px 4px;
  transition: opacity 0.2s;
}
.step-row.last {
  padding-bottom: 20px;
}
.step-row.step-locked {
  opacity: 0.45;
  pointer-events: none;
}
.step-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
}
.step-num {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: transparent;
  border: 2px solid #cbd5e1;
  color: #94a3b8;
  font-size: 12px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background-color 0.2s, color 0.2s, border-color 0.2s;
}
:global(.dark) .step-num {
  border-color: #475569;
  color: #64748b;
}
.step-num.active {
  border-color: #0d9488;
  color: #0d9488;
}
:global(.dark) .step-num.active {
  border-color: #2dd4bf;
  color: #2dd4bf;
}
.step-num.done {
  background: #0d9488;
  border-color: #0d9488;
  color: #fff;
}
.step-line {
  width: 2px;
  flex: 1;
  background: #e2e8f0;
  margin-top: 4px;
  border-radius: 1px;
}
:global(.dark) .step-line {
  background: #334155;
}
.step-body {
  flex: 1;
  min-width: 0;
  padding-bottom: 16px;
}
.step-title {
  font-size: 14px;
  font-weight: 700;
  color: #1e293b;
}
:global(.dark) .step-title {
  color: #f1f5f9;
}
.phone-input {
  width: 100%;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.05);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.phone-input:focus-within {
  border-color: #0d9488;
  box-shadow: 0 0 0 2px rgb(13 148 136 / 0.2);
}

.phone-input :deep(.vti__input) {
  width: 100%;
  padding: 0.375rem 0.5rem;
  border: none;
  outline: none;
  box-shadow: none;
  font-size: 0.875rem;
}
.phone-input :deep(.vti__dropdown-arrow) {
  display: none;
}
.phone-input :deep(.vti__input::placeholder) {
  color: #94a3b8;
}
</style>
