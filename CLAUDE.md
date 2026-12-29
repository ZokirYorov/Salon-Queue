# OnTime — mijoz sayti

## Backend API kelganda o'zgartiriladigan joylar

Quyidagilar backend'da API yo'qligi sababli frontend'da **vaqtincha** qilingan.
API tayyor bo'lganda shu ro'yxat bo'yicha o'zgartiriladi va bajarilgan band o'chiriladi.

### 1. Yordam: yangi javob belgisi — bayroq bilan ulanadi
- **Fayllar:** `src/composables/useSupportUnread.ts`, `src/composables/supportUnreadSetup.ts`, `src/api/support.ts`
- **Hozir:** har 60 soniyada `GET /support/tickets` olinadi, "o'qildi" holati `localStorage` da (`navbat-support-seen:{userId}`).
- **API kelsa:**
  1. `.env` / Netlify: `VITE_SUPPORT_UNREAD_API=true`
  2. Manzillar boshqacha bo'lsa `src/api/support.ts` dagi `unreadCount` (`GET /support/tickets/unread-count` → `{ count }`) va `markRead` (`POST /support/tickets/{id}/read`) ni to'g'rilash.
  3. Ticket'da `unread: boolean` kelsa — avtomatik ishlatiladi, kod o'zgarmaydi.

### 2. SMS eslatma — bayroq bilan ulanadi
- **Fayl:** `src/components/SmsReminderChip.vue`
- **Hozir:** navbat kartasida "Tez kunda" bilan ko'rinadi.
- **API kelsa:** `VITE_SMS_REMINDERS=true`. Mijoz tomonda API chaqiruvi yo'q — faqat ko'rinish o'zgaradi.

### 3. Mening sharhlarim — kod o'zgaradi
- **Fayl:** `src/views/client/MyBookingsView.vue` → `loadMyReviews()`
- **Hozir:** mijoz bo'yicha sharh API'si yo'q — har bir biznesning **barcha** sharhlari olinib (`reviewsApi.getAll({ businessId })`, biznes soniga teng so'rov), `bookingId` bo'yicha mijozniki ajratiladi.
- **Kerakli API:** `GET /reviews?customerAccountId=...` (yoki `GET /reviews/mine`).
- **API kelsa:** `loadMyReviews()` ni bitta so'rovga almashtirish; `src/api/reviews.ts` ga parametr qo'shish.
- **Qo'shimcha:** backend bitta bronga bir nechta sharh qabul qiladi — hozir eng oxirgisi olinadi (`// Backend hozircha bir bronga...` qatori). Backend bitta sharh cheklovini qo'shsa — shu tanlash mantiqini olib tashlash.

### 4. Bekor qilingan navbatda biznes telefoni — kod o'zgaradi
- **Fayl:** `src/views/client/MyBookingsView.vue` → `businessPhones`, `businessesApi.getById(id)` sikli
- **Hozir:** biznes bekor qilgan har bir navbat uchun biznes alohida so'rov bilan yuklanadi (faqat telefon raqami uchun).
- **Kerakli API:** `Booking` javobida `businessPhone` (yoki `businessContactPhone`) maydoni.
- **API kelsa:** `src/types/api.ts` dagi `Booking` ga maydon qo'shish, `businessPhones` va qo'shimcha so'rovlarni olib tashlash.

### 5. Biznes va xodimlar reytingi — kod o'zgaradi
- **Fayl:** `src/views/client/BookView.vue` → `loadBusinessRating()`, `loadStaffRatings()`
- **Hozir:** o'rtacha baho frontend'da hisoblanadi: biznesning hamma sharhlari yuklanadi + har bir xodim uchun alohida so'rov (`reviewsApi.getAll({ staffId })`).
- **Kerakli API:** `Business` va `Staff` javoblarida `averageRating`, `reviewCount`; sharhlar ro'yxati sahifalangan (`page`, `size`).
- **API kelsa:** `loadStaffRatings()` ni olib tashlash, reytingni ro'yxatdan olish; biznes sharhlarini sahifalab yuklash.

### 6. Navbatlar ro'yxati 100 ta bilan cheklangan — kod o'zgaradi
- **Fayllar:** `src/views/client/MyBookingsView.vue`, `src/views/client/CalendarView.vue` (`bookingsApi.getAll({ ..., size: 100 })`)
- **Hozir:** sahifalash yo'q — 100 dan ortiq navbatda eskilari ko'rinmaydi.
- **Kerakli API:** `GET /bookings` da sana oralig'i filtri (`from`, `to`) — kalendar uchun.
- **API kelsa:** kalendarda faqat ko'rinayotgan oyni so'rash; "Mening navbatlarim" da sahifalab yuklash ("Yana yuklash").
