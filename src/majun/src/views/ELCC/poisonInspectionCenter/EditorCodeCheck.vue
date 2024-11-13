<template>
  <div class="editor-check">
    <div class="editor-header">
      <div class="back">
        <el-button icon="el-icon-arrow-left" circle @click="goBack"></el-button>
        编辑
      </div>
      <div class="editor-info">
        <div>
          任务名称：<span>{{ taskInformation.repo }}</span>
        </div>
        <el-divider direction="vertical"></el-divider>
        <div>
          分支：<span>{{ taskInformation.branch }}</span>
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
const DEFLAULT_PERCENT_MAX = 18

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
      const { taskName, repo, branch } = this.$route.params
      return { taskName, repo, branch }
    }
  },

  mounted () {},
  methods: {
    handlePath (path) {
      const { repoId, taskName, branch, repo } = this.$route.params
      return `/inspection-editor/antipoisoning/${taskName}/${repo}/${branch}/${path}/${repoId}`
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
