<template>
  <div class="auth-layout">
    <div class="auth-bg">
      <div class="circle circle-1" />
      <div class="circle circle-2" />
      <div class="circle circle-3" />
    </div>
    <div class="auth-container">
      <div class="auth-header">
        <div class="auth-logo">
          <el-icon :size="28" color="#1677ff"><Coins /></el-icon>
        </div>
        <h1 class="auth-platform-name">数据治理平台</h1>
        <p class="auth-platform-sub">Enterprise Data Middle Platform</p>
      </div>
      <div class="auth-card">
        <slot />
      </div>
      <p class="auth-footer">© 2024 JCSYS Data Platform. All rights reserved.</p>
    </div>
  </div>
</template>

<script setup>
import { Coins } from 'lucide-vue-next'
</script>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background: linear-gradient(135deg, #060f1e 0%, #0d1f3c 55%, #060f1e 100%);
  overflow: hidden;
}

.auth-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.circle {
  position: absolute;
  border-radius: 50%;
  opacity: 0.07;
  background: #1677ff;
}

.circle-1 { width: 640px; height: 640px; top: -200px; right: -120px; }
.circle-2 { width: 420px; height: 420px; bottom: -120px; left: -80px; }
.circle-3 { width: 220px; height: 220px; bottom: 22%; right: 14%; }

.auth-container {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 420px;
  padding: 0 20px;
}

.auth-header {
  text-align: center;
  margin-bottom: 28px;
}

.auth-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  background: rgba(22, 119, 255, 0.12);
  border-radius: 14px;
  border: 1px solid rgba(22, 119, 255, 0.25);
  margin-bottom: 14px;
}

.auth-platform-name {
  font-size: 22px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 1px;
}

.auth-platform-sub {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.35);
  margin-top: 6px;
  letter-spacing: 2.5px;
  text-transform: uppercase;
}

.auth-card {
  width: 100%;
  background: rgba(255, 255, 255, 0.97);
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.30);
  padding: 36px 40px;
}

.auth-footer {
  color: rgba(255, 255, 255, 0.22);
  font-size: 12px;
  margin-top: 22px;
  text-align: center;
}
</style>
