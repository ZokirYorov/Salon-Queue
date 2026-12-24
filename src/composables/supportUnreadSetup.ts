import { onBeforeUnmount, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { supportApi } from '@/api/support'
import { SUPPORT_UNREAD_API_ENABLED } from '@/config/features'
import { startSupportUnread, stopSupportUnread } from './useSupportUnread'

/**
 * Kirgan mijoz uchun Yordam belgisini ishga tushiradi (App.vue'da bir marta chaqiriladi).
 * Operator javob yozganda pastki menyuda va header'dagi "Yordam" yonida belgi chiqadi.
 */
export function useSupportUnreadForCurrentUser() {
  const authStore = useAuthStore()

  watch(
    () => authStore.user?.userId,
    (userId) => {
      if (!userId) return stopSupportUnread()
      const useApi = SUPPORT_UNREAD_API_ENABLED
      startSupportUnread({
        storageKey: `navbat-support-seen:${userId}`,
        incoming: 'OPERATOR',
        fallbackStatus: 'WAITING_USER',
        fetchTickets: async () => (await supportApi.mine()).data.content,
        fetchUnreadCount: useApi ? async () => (await supportApi.unreadCount()).data.count : undefined,
        markRead: useApi ? (id) => supportApi.markRead(id) : undefined,
      })
    },
    { immediate: true },
  )

  onBeforeUnmount(stopSupportUnread)
}
