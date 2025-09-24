<template>
  <div class="editor-check">
    <div class="editor-header">
      <div class="back">
        <el-button :icon="ArrowLeft" circle @click="goBack" />
        {{ $t('cve.edit') }}
      </div>
      <div class="editor-info">
        <div>
          {{ $t('vulnerabilityScanning.task') }}：<span>{{ taskInformation.taskName || '--' }}</span>
        </div>
        <el-divider direction="vertical" />
        <div>
          {{ $t('common.branch') }}：<span>{{ taskInformation.branch }}</span>
        </div>
      </div>
    </div>

    <div class="editor-main">
      <div class="editor-menu">
        <div v-for="(item, index) in menuItem" :key="index" class="menu-item">
          <router-link custom :to="handlePath(item.path)" v-slot="{ navigate, isActive }">
            <div @click="navigate"
                 :class="[ 'menu-link',{ isActive: isActive },{ disabled: isDisabled(item) }]">
              <span>{{ $t(item.name) }}</span>
            </div>
          </router-link>
        </div>
      </div>

      <div class="editor-content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
/* -------------------- imports -------------------- */
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { menuItem } from './menu_tree'

/* -------------------- setup -------------------- */
const route = useRoute()
const router = useRouter()

/* -------------------- computed -------------------- */
const taskInformation = computed(() => ({
  ...route.params,
  ...route.query
}))

/* -------------------- methods -------------------- */
function isDisabled (menuItem) {
  const arr = ['undefined', 'false', 'null', null, undefined, false, '']
  if (menuItem.canHandle) {
    return arr.includes(taskInformation.value[menuItem.canHandle])
  }
  return false
}

function handlePath (path) {
  const { project, repo } = route.params
  const {
    taskName,
    branch,
    compileTaskId,
    isEnableDailyCheck,
    isCompile,
    codecheckTaskId
  } = route.query

  return `/apps/${path}/${project}/${repo}?` +
      `codecheckTaskId=${codecheckTaskId}&` +
      `taskName=${taskName}&` +
      `branch=${branch}&` +
      `isEnableDailyCheck=${isEnableDailyCheck}&` +
      `compileTaskId=${compileTaskId}&` +
      `isCompile=${isCompile}`
}

function goBack () {
  router.push({name: 'inspection'})
}
</script>

<style lang="less" scoped>
.editor-check {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  .editor-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 10px;
    .back {
      .el-button {
        padding: 5px;
        font-size: 12px;
        margin-right: 10px;
        i {
          color: #191a35;
          font-weight: bold;
        }
      }
      font-size: 16px;
      font-weight: bold;
      color: #191a35;
    }
    .editor-info {
      display: flex;
      align-items: center;
      div {
        font-size: 14px;
        color: #a5a6bb;
        span {
          color: #191a35;
        }
      }
      .el-divider {
        margin: 0 20px;
      }
    }
  }
  .editor-main {
    height: calc(100% - 50px);
    display: flex;
    .editor-menu{
      background: #FFFFFF;
      border-radius: 12px;
      margin-right: 20px;
    }
    .editor-content{
      flex: 1;
      border-radius: 12px;
      height: 100%;
      background: #FFFFFF;
      overflow-y: auto;
    }
  }
  .disabled {
    opacity: 0.5;
    cursor: pointer;
    pointer-events: none;
  }
}
</style>