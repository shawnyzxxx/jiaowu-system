<template>
  <AppShell>
    <div class="max-w-2xl">
      <ProfileCard @edit="showEdit = true" />
    </div>
    <EditProfileDialog v-model="showEdit" />
  </AppShell>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AppShell from '../components/layout/AppShell.vue'
import ProfileCard from '../components/profile/ProfileCard.vue'
import EditProfileDialog from '../components/profile/EditProfileDialog.vue'
import { useProfileStore } from '../stores/profile'

const profile = useProfileStore()
const showEdit = ref(false)
onMounted(() => profile.init())
</script>
