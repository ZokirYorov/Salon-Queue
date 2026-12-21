import i18n, { t, dateLocale } from '@/i18n'

export function formatPrice(price: number): string {
  return price.toLocaleString(dateLocale()) + ' ' + t('common.currency')
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getDate()}.${date.getMonth() + 1}.${date.getFullYear()} ${date.getHours().toString()}:${date.getMinutes().toString().padStart(2, '0')}`
}

const STATUS_CLASSES: Record<string, string> = {
  PENDING: 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300',
  CONFIRMED: 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300',
  IN_PROGRESS: 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300',
  COMPLETED: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
  CANCELLED_BY_CUSTOMER: 'bg-red-200 dark:bg-red-500/20 text-red-500 dark:text-red-300',
  CANCELLED_BY_BUSINESS: 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400',
  NO_SHOW: 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300',
}

export function statusLabel(status: string): string {
  const key = `status.${status}`
  return i18n.global.te(key) ? t(key) : status
}

export function statusClass(status: string): string {
  return STATUS_CLASSES[status] ?? 'bg-slate-100 text-slate-600'
}

const STATUS_BORDER_CLASSES: Record<string, string> = {
  PENDING: 'border-l-amber-400 dark:border-l-amber-500 hover:border-amber-400 dark:hover:border-amber-500',
  CONFIRMED: 'border-l-blue-500 dark:border-l-blue-400 hover:border-blue-500 dark:hover:border-blue-400',
  IN_PROGRESS: 'border-l-indigo-400 dark:border-l-indigo-500 hover:border-indigo-400 dark:hover:border-indigo-500',
  COMPLETED: 'border-l-emerald-500 dark:border-l-emerald-500 hover:border-emerald-500 dark:hover:border-emerald-500',
  CANCELLED_BY_CUSTOMER: 'border-l-red-300 dark:border-l-red-400 hover:border-red-300 dark:hover:border-red-400',
  CANCELLED_BY_BUSINESS: 'border-l-red-400 dark:border-l-red-500 hover:border-red-400 dark:hover:border-red-500',
  NO_SHOW: 'border-l-slate-400 dark:border-l-slate-500/40 hover:border-slate-500 dark:hover:border-slate-400',
}

export function statusBorderClass(status: string): string {
  return STATUS_BORDER_CLASSES[status] ?? 'border-l-slate-300'
}

/** Telefon raqamini o'qishga qulay ko'rinishga keltiradi: +998 90 123 45 67 */
export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return ''
  const digits = phone.replace(/\D/g, '')
  const local = digits.length === 12 && digits.startsWith('998') ? digits.slice(3) : digits.length === 9 ? digits : null
  if (!local) return phone.trim()
  return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`
}

/** tel: havolasi uchun faqat raqamlar va boshidagi + belgisi. */
export function phoneHref(phone: string | null | undefined): string {
  if (!phone) return ''
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 9) return `tel:+998${digits}`
  return `tel:${phone.trim().startsWith('+') ? '+' : ''}${digits}`
}
