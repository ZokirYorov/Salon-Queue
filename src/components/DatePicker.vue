<template>
  <div class="relative" v-click-outside="() => (open = false)">
    <button
      type="button"
      @click="open = !open"
      class="flex cursor-pointer items-center gap-2 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg px-3 py-1.5 text-sm hover:border-indigo-400 transition"
    >
      <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
      {{ displayLabel }}
    </button>

    <!-- Telefonda: orqa fon (bosilsa yopiladi) -->
    <div
      v-if="open"
      class="fixed inset-0 z-[60] bg-slate-950/40 sm:hidden"
      @click="open = false"
    />

    <!-- Telefonda pastdan chiqadigan to'liq kenglikdagi panel, kompyuterda dropdown -->
    <div
      v-if="open"
      role="dialog"
      class="fixed inset-x-0 bottom-0 z-61 max-h-[85vh] overflow-y-auto bg-white dark:bg-[#1e293b] border-t border-slate-200 dark:border-slate-600 rounded-t-3xl shadow-2xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]
             sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-full sm:mt-2 sm:z-30 sm:w-72 sm:max-h-none sm:overflow-visible sm:border sm:rounded-2xl sm:shadow-xl sm:p-4"
    >
      <div class="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-slate-600 sm:hidden" />
      <div class="flex items-center justify-between mb-3">
        <button type="button" @click="shiftMonth(-1)" class="w-10 h-10 sm:w-7 sm:h-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <p class="text-sm font-semibold text-slate-800 dark:text-white">{{ monthLabel }}</p>
        <button type="button" @click="shiftMonth(1)" class="w-10 h-10 sm:w-7 sm:h-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      <div class="grid grid-cols-7 gap-1 mb-1">
        <span
            v-for="(d, i) in weekdayLabels"
            :key="d"
            :class="i === 0 ?'text-red-500' : 'text-slate-400'"
            class="text-xs sm:text-[10px] font-bold text-center py-1"
        >
          {{ d }}
        </span>
      </div>

      <div class="grid grid-cols-7 gap-1">
        <span v-for="n in leadingBlanks" :key="'b' + n" />
        <button
          v-for="day in daysInMonth"
          :key="day"
          type="button"
          :disabled="isDisabled(day)"
          @click="pick(day)"
          :class="[
            'h-11 sm:h-8 rounded-lg text-sm sm:text-xs font-semibold transition',
            isSelected(day) ? 'bg-indigo-600 text-white hover:bg-indigo-700' :
            isDisabled(day) ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' :
            isToday(day) ? 'border border-indigo-400 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/10' :
            isSunday(day) ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10' :
            'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
          ]"
        >
          {{ day }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { dateLocale } from '@/i18n';

const props = defineProps<{ modelValue: string; min?: string }>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const open = ref(false);
const { t } = useI18n();
const weekdayLabels = computed(() => t('datepicker.weekdays').split(','));

function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function toIso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

const selectedDate = computed(() => parseIso(props.modelValue));
const viewMonth = ref(selectedDate.value.getMonth());
const viewYear = ref(selectedDate.value.getFullYear());
watch(selectedDate, (d) => {
  viewMonth.value = d.getMonth();
  viewYear.value = d.getFullYear();
});
const minDate = computed(() => (props.min ? parseIso(props.min) : null));

// Sarlavha ko'rilayotgan oyni ko'rsatadi (tanlangan sanani emas), aks holda
// oy almashtirilganda sarlavha o'zgarmay qoladi.
const monthLabel = computed(() => {
  const label = new Date(viewYear.value, viewMonth.value, 1)
    .toLocaleDateString(dateLocale(), { month: 'long', year: 'numeric' });
  return label.charAt(0).toUpperCase() + label.slice(1);
});

const daysInMonth = computed(() => new Date(viewYear.value, viewMonth.value + 1, 0).getDate());
const leadingBlanks = computed(() => new Date(viewYear.value, viewMonth.value, 1).getDay());

const displayLabel = computed(() =>
  selectedDate.value.toLocaleDateString(dateLocale(), { day: '2-digit', month: '2-digit', year: 'numeric' })
);

function shiftMonth(delta: number) {
  let m = viewMonth.value + delta;
  let y = viewYear.value;
  if (m < 0) { m = 11; y -= 1; }
  if (m > 11) { m = 0; y += 1; }
  viewMonth.value = m;
  viewYear.value = y;
}

function isSelected(day: number): boolean {
  const d = selectedDate.value;
  return d.getDate() === day && d.getMonth() === viewMonth.value && d.getFullYear() === viewYear.value;
}

function isToday(day: number): boolean {
  const t = new Date();
  return t.getDate() === day && t.getMonth() === viewMonth.value && t.getFullYear() === viewYear.value;
}

function isSunday(day: number): boolean {
  return new Date(viewYear.value, viewMonth.value, day).getDay() === 0;
}

function isDisabled(day: number): boolean {
  if (!minDate.value) return false;
  const d = new Date(viewYear.value, viewMonth.value, day);
  const min = new Date(minDate.value.getFullYear(), minDate.value.getMonth(), minDate.value.getDate());
  return d < min;
}

function pick(day: number) {
  if (isDisabled(day)) return;
  const d = new Date(viewYear.value, viewMonth.value, day);
  emit('update:modelValue', toIso(d));
  open.value = false;
}
</script>
