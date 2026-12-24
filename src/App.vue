<template>
  <div class="flex flex-col h-full w-full">
    <RouterView/>
    <AuthModal />
    <IosInstallGuide />
    <MobileTabBar v-if="showTabBar" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AuthModal from '@/components/AuthModal.vue'
import IosInstallGuide from '@/components/IosInstallGuide.vue'
import MobileTabBar from '@/components/MobileTabBar.vue'
import { useSupportUnreadForCurrentUser } from '@/composables/supportUnreadSetup'

const route = useRoute()

// Yordam: operator javob yozganda belgi (pastki menyu va header)
useSupportUnreadForCurrentUser()

// Kirish sahifalarida tab bar kerak emas
const HIDDEN_ON = ['Login', 'Register', 'ForgotPassword']
const showTabBar = computed(() => !!route.name && !HIDDEN_ON.includes(route.name))
</script>
