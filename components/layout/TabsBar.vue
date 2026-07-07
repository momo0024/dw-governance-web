<template>

  <div class="tabs-bar">

    <div class="tabs-scroll">

      <div

        v-for="tab in tabsStore.tabs"

        :key="tab.path"

        class="tab-item"

        :class="{ active: tab.path === route.fullPath }"

        @click="go(tab.path)"

      >

        <span class="tab-title">{{ tab.title }}</span>

        <el-icon

          v-if="tab.path !== '/dashboard'"

          class="tab-close"

          :size="11"

          @click.stop="tabsStore.closeTab(tab.path, router)"

        >

          <X />

        </el-icon>

      </div>

    </div>



    <el-dropdown trigger="click" class="tabs-more">

      <el-icon :size="14" class="tabs-more-icon"><MoreHorizontal /></el-icon>

      <template #dropdown>

        <el-dropdown-menu>

          <el-dropdown-item @click="tabsStore.closeOthers(route.fullPath)">关闭其他</el-dropdown-item>

          <el-dropdown-item @click="tabsStore.closeAll(router)">关闭全部</el-dropdown-item>

        </el-dropdown-menu>

      </template>

    </el-dropdown>

  </div>

</template>



<script setup>

import { X, MoreHorizontal } from 'lucide-vue-next'



const route = useRoute()

const router = useRouter()

const tabsStore = useTabsStore()



function go(path) {

  if (path !== route.fullPath) router.push(path)

}

</script>



<style scoped>

.tabs-bar {

  display: flex;

  align-items: center;

  height: var(--tabs-height);

  padding: 0 12px;

  background: var(--card-bg);

  border-bottom: 1px solid var(--border);

  flex-shrink: 0;

}



.tabs-scroll {

  flex: 1;

  display: flex;

  gap: 4px;

  overflow-x: auto;

  overflow-y: hidden;

  scrollbar-width: none;

}



.tabs-scroll::-webkit-scrollbar {

  display: none;

}



.tab-item {

  display: flex;

  align-items: center;

  gap: 5px;

  padding: 0 10px;

  height: 24px;

  border-radius: var(--radius);

  color: var(--text-secondary);

  font-size: 12px;

  white-space: nowrap;

  cursor: pointer;

  transition: background 0.15s, color 0.15s;

  flex-shrink: 0;

  border: 1px solid transparent;

}



.tab-item:hover {

  color: var(--primary);

  background: var(--bg);

}



.tab-item.active {

  background: var(--primary-light);

  color: var(--primary);

  font-weight: 500;

  border-color: rgba(22, 119, 255, 0.15);

}



.tab-close {

  border-radius: 50%;

  transition: background 0.15s;

  opacity: 0.6;

}



.tab-close:hover {

  background: rgba(0, 0, 0, 0.08);

  opacity: 1;

}



.tabs-more {

  flex-shrink: 0;

  margin-left: 6px;

  cursor: pointer;

}



.tabs-more-icon {

  color: var(--text-secondary);

  padding: 3px;

  border-radius: var(--radius);

}



.tabs-more-icon:hover {

  background: var(--bg);

  color: var(--primary);

}

</style>

