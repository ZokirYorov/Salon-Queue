import { createApp} from "vue";
import { createPinia} from "pinia";
import './main.css'
import './composables/useTheme'
import router from "./router";
import i18n from "./i18n";
import 'vue-toastification/dist/index.css'
import { VueDatePicker } from '@vuepic/vue-datepicker';
import '@vuepic/vue-datepicker/dist/main.css'
import Toast from 'vue-toastification'
import clickOutside from "./directives/clickOutside";
import App from "./App.vue";
import axios from "axios";
axios.defaults.baseURL="";
import { registerSW } from 'virtual:pwa-register'
import { initPwaInstall } from './composables/usePwaInstall'
import { initAnalytics } from './analytics'

// `beforeinstallprompt` sahifa yuklanishi bilan keladi — uni header ochilishidan oldin ushlab qolamiz
initPwaInstall()


registerSW({
    immediate: true,
})

const pinia = createPinia()

// Statistika: VITE_GA_ID / VITE_YM_ID berilgan bo'lsa (faqat production)
initAnalytics(router)

createApp(App)
    .use(Toast, {
        timeout: 1800
    })
    .use(i18n)
    .use(router)
    .component('VueDatePicker',VueDatePicker)
    .use(pinia)
    .directive("clickOutside", clickOutside)
    .mount("#app");
