<template>
  <Modal :model-value="modelValue" title="编辑资料" @update:model-value="emit('update:modelValue', $event)">
    <div class="space-y-4">
      <Input v-model="phone" label="手机号" />
      <Input v-model="email" label="邮箱" />

      <div class="border-t border-line pt-4 space-y-2">
        <div class="text-[13px] font-medium">修改密码</div>
        <Input v-model="oldPwd" label="原密码" type="password" :error="pwdError" />
        <Input v-model="newPwd" label="新密码（至少 6 位）" type="password" :error="newPwdError" />
      </div>
    </div>
    <template #footer>
      <Button variant="ghost" @click="emit('update:modelValue', false)">取消</Button>
      <Button :loading="saving" @click="save">保存</Button>
    </template>
  </Modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import Modal from '../ui/Modal.vue'
import Input from '../ui/Input.vue'
import Button from '../ui/Button.vue'
import { useProfileStore } from '../../stores/profile'
import { useAuthStore } from '../../stores/auth'
import { useToastStore } from '../../stores/toast'
import { changePassword } from '../../services/auth'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>()

const profile = useProfileStore()
const auth = useAuthStore()
const toast = useToastStore()

const phone = ref('')
const email = ref('')
const oldPwd = ref('')
const newPwd = ref('')
const pwdError = ref('')
const newPwdError = ref('')
const saving = ref(false)

watch(
  () => props.modelValue,
  v => {
    if (v) {
      phone.value = profile.profile?.phone ?? ''
      email.value = profile.profile?.email ?? ''
      oldPwd.value = ''
      newPwd.value = ''
      pwdError.value = ''
      newPwdError.value = ''
    }
  },
)

async function save() {
  saving.value = true
  try {
    if (oldPwd.value || newPwd.value) {
      if (newPwd.value.length < 6) {
        newPwdError.value = '新密码至少 6 位'
        return
      }
      await changePassword(auth.user!.id, auth.user!.role, oldPwd.value, newPwd.value)
      pwdError.value = ''
      newPwdError.value = ''
    }
    profile.update({ phone: phone.value, email: email.value })
    toast.push('success', '资料已更新')
    emit('update:modelValue', false)
  } catch (e) {
    pwdError.value = (e as Error).message
  } finally {
    saving.value = false
  }
}
</script>
