<template>
  <AppShell>
    <PageHeader title="个人信息" description="查看与维护个人资料" />
    <div class="max-w-2xl">
      <ProfileCard @edit="showEdit = true" />
    </div>
    <EditProfileDialog v-model="showEdit" />
  </AppShell>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AppShell from '../components/layout/AppShell.vue'
import PageHeader from '../components/ui/PageHeader.vue'
import ProfileCard from '../components/profile/ProfileCard.vue'
import EditProfileDialog from '../components/profile/EditProfileDialog.vue'
import { useProfileStore } from '../stores/profile'

const profile = useProfileStore()
const showEdit = ref(false)
onMounted(() => profile.init())
</script>
