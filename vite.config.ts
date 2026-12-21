import {defineConfig, loadEnv} from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '')

    return {
        plugins: [
            vue(),
            tailwindcss(),
            VitePWA({
                registerType: 'autoUpdate',

                includeAssets: ['apple-touch-icon-180.png'],

                manifest: {
                    id: '/',
                    name: 'OnTime Navbat',
                    short_name: 'Navbat',
                    description: 'Mijozlar uchun navbat va bron qilish ilovasi',
                    lang: 'uz',

                    theme_color: '#0d9488',
                    background_color: '#f0fdfa',

                    display: 'standalone',

                    start_url: '/',
                    scope: '/',

                    icons: [
                        {
                            src: '/ontime-navbat-app-192.png',
                            sizes: '192x192',
                            type: 'image/png',
                            purpose: 'any'
                        },
                        {
                            src: '/ontime-navbat-app-512.png',
                            sizes: '512x512',
                            type: 'image/png',
                            purpose: 'any'
                        },
                        {
                            src: '/ontime-navbat-maskable-192.png',
                            sizes: '192x192',
                            type: 'image/png',
                            purpose: 'maskable'
                        },
                        {
                            src: '/ontime-navbat-maskable-512.png',
                            sizes: '512x512',
                            type: 'image/png',
                            purpose: 'maskable'
                        }
                    ]
                },
                devOptions: {
                    // Dev rejimida SW eski keshni ushlab qolmasin (telefonda sinashda muammo bo'lgan)
                    enabled: false
                }
            })
        ],

        resolve: {
            alias: {
                "@": resolve(__dirname, "src"),
            }
        },
        server: {
            host: true,
            port: 5175,
            proxy: {
                '/api': {
                    target: env.VITE_BASE_API,
                    changeOrigin: true,
                    // Telefondan (10.1.1.x) ochilganda backend CORS'i Origin'ni rad etadi;
                    // proxy server-server so'rov bo'lgani uchun Origin kerak emas.
                    configure: (proxy) => {
                        proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'));
                    },
                },
                '/uploads': {
                    target: env.VITE_BASE_API,
                    changeOrigin: true,
                },
            }
        },
        preview: {
            port: 5175,
        },
    }
})
