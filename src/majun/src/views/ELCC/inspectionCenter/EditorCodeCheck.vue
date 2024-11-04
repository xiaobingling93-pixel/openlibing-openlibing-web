<template>
  <div class="editor-check">
    <div class="editor-header">
      <div class="back">
        <el-button icon="el-icon-arrow-left" circle @click="goBack"></el-button>
        {{ $t('cve.edit') }}
      </div>
      <div class="editor-info">
        <div>
          {{ $t('vulnerabilityScanning.task') }}：<span>{{ taskInformation.taskName||'--' }}</span>
        </div>
        <el-divider direction="vertical"></el-divider>
        <div>
          {{ $t('common.branch') }}：<span>{{ taskInformation.branch }}</span>
        </div>
      </div>
    </div>
    <div class="editor-main">
      <div class="editor-menu">
        <div v-for="(item, index) in menuItem" :key="index" class="menu-item">
            <router-link
              tag="div"
              active-class="isactive"
              :to="handlePath(item.path)"
              :disabled="true"
              :class="{ disabled: isDisabled(item) }"
            >
              <span>{{ $t(item.name) }}</span>
            </router-link>
          </div>
      </div>
      <div class="editor-content">
         <router-view />
      </div>
    </div>
  </div>
</template>

<script>

import { menuItem } from './menu_tree'
const DEFLAULT_PERCENT_MAX = 10

export default {
  data () {
    return {
      menuItem,
      navName: '基本信息',
      defaultPercent: DEFLAULT_PERCENT_MAX
    }
  },

  components: {},

  computed: {
    taskInformation () {
      return {
        ...this.$route.params,
        ...this.$route.query
      }
    }
  },

  mounted () {},
  methods: {
    isDisabled (menuItem) {
      const arr = ['undefined', 'false', 'null', null, undefined, false, '']
      if (menuItem.canHandle) {
        return arr.includes(this.taskInformation[menuItem.canHandle])
      }
    },
    handlePath (path) {
      let { taskId, project, repo } = this.$route.params
      let {
        taskName,
        branch,
        compileTaskId,
        isEnableDailyCheck,
        isCompile,
        codecheckTaskId
      } = this.$route.query
      return `${path}/${project}/${repo}?&codecheckTaskId=${codecheckTaskId}&taskName=${taskName}&branch=${
        branch}&isEnableDailyCheck=${isEnableDailyCheck}&compileTaskId=${compileTaskId}&isCompile=${isCompile}`
    },
    goBack () {
      this.$router.push({
        path: '/inspection'
      })
    }
  }
}
</script>
<style lang="less" scoped>
.editor-check {
  width: 100%;
  // height: auto;
  height: 100%;
  // background-color: #f1f2f7;
  // padding: 24px;
  box-sizing: border-box;
  .editor-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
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
      // width: 303px;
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
