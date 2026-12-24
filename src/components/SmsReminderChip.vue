<template>
  <!-- Faqat kelajakdagi faol navbatda (kutilmoqda/tasdiqlangan) ko'rinadi -->
  <button
    v-if="applicable"
    type="button"
    :title="hint"
    :aria-label="hint"
    class="relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full text-xs font-bold transition [-webkit-tap-highlight-color:transparent]"
    :class="[
      compact ? 'h-7 w-7 justify-center' : 'px-2.5 py-1.5',
      SMS_REMINDERS_ENABLED
        ? 'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300'
        : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-700/60 dark:text-slate-300 dark:hover:bg-slate-700',
    ]"
    @click.stop="onClick"
  >
    <MessageSquareText class="h-3.5 w-3.5" />
    <template v-if="!compact">
      {{ t('sms.reminder') }}
      <span v-if="!SMS_REMINDERS_ENABLED" class="font-medium text-amber-600 dark:text-amber-400">· {{ t('sms.soon') }}</span>
    </template>
    <span
      v-else-if="!SMS_REMINDERS_ENABLED"
      class="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-white dark:ring-slate-800"
    />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toastification'
import { MessageSquareText } from 'lucide-vue-next'
import { SMS_REMINDERS_ENABLED } from '@/config/features'
import type { BookingStatus } from '@/types/api'

const props = defineProps<{
  booking: { status: BookingStatus; startAt: string }
  /** Faqat ikonka (ro'yxat kartalarida joy tejash uchun) */
  compact?: boolean
}>()

const { t } = useI18n()
const toast = useToast()

const applicable = computed(
  () =>
    (props.booking.status === 'PENDING' || props.booking.status === 'CONFIRMED') &&
    new Date(props.booking.startAt).getTime() > Date.now(),
)

const hint = computed(() => (SMS_REMINDERS_ENABLED ? t('sms.enabledHint') : t('sms.soonHint')))

function onClick() {
  toast.info(hint.value)
}
</script>
