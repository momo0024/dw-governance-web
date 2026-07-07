<script setup>
import { User, Lock } from 'lucide-vue-next'

definePageMeta({ layout: 'auth', middleware: 'auth' })

const authStore = useAuthStore()
const route = useRoute()

const form = reactive({
  employeeId: '',
  password: ''
})

const loading = ref(false)
const errorMsg = ref('')

async function handleLogin() {
  if (!form.employeeId.trim() || !form.password.trim()) {
    errorMsg.value = '请输入工号和密码'
    return
  }
  loading.value = true
  errorMsg.value = ''
  try {
    await authStore.login(form.employeeId.trim(), form.password)
    await navigateTo(typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard')
  } catch (err) {
    errorMsg.value = err.message || '登录失败，请检查工号或密码'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <h2 class="login-title">数据治理平台</h2>
    <p class="login-desc">请使用工号登录，访问权限由管理员统一配置</p>

    <el-form :model="form" class="login-form" @submit.prevent>
      <el-form-item style="margin-bottom: 18px;">
        <el-input
          v-model="form.employeeId"
          placeholder="请输入工号"
          size="large"
          :prefix-icon="User"
          maxlength="20"
          @keyup.enter="handleLogin"
        />
      </el-form-item>

      <el-form-item style="margin-bottom: 24px;">
        <el-input
          v-model="form.password"
          type="password"
          placeholder="请输入密码"
          size="large"
          :prefix-icon="Lock"
          show-password
          @keyup.enter="handleLogin"
        />
      </el-form-item>

      <el-alert
        v-if="errorMsg"
        :title="errorMsg"
        type="error"
        :closable="false"
        style="margin-bottom: 18px;"
      />

      <el-button
        type="primary"
        size="large"
        style="width: 100%; letter-spacing: 4px; font-size: 15px;"
        :loading="loading"
        @click="handleLogin"
      >
        登  录
      </el-button>
    </el-form>

    <p class="login-hint">测试账号：EMP001 / EMP002 / EMP003，密码：123456</p>
  </div>
</template>

<style scoped>
.login-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 6px;
  text-align: center;
}

.login-desc {
  font-size: 13px;
  color: var(--text-secondary);
  text-align: center;
  margin-bottom: 28px;
}

.login-hint {
  text-align: center;
  font-size: 12px;
  color: #aab4c8;
  margin-top: 18px;
}
</style>
