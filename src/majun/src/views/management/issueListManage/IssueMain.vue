<template>
  <div class="issue-main">
    <div class="e-chart">
      <issueStatistical />
    </div>
    <div class="issue-order">
      <el-tabs v-model="activeName">
        <el-tab-pane label="责任人管理" name="devLeader">
          <devtDirector
            :feedbackModuleList="feedbackModuleList"
          />
        </el-tab-pane>
        <el-tab-pane label="服务名称管理" name="serviceModule">
          <ServiceModule
            :feedbackModuleList="feedbackModuleList"
            :supportList="supportList"
            @refreshModuleList="getModuleList"
          />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import devtDirector from './children/devtDirector.vue'
import issueStatistical from './children/issueStatistical.vue'
import ServiceModule from './children/ServiceModule.vue'
import { mapActions } from 'pinia'
import { getSupportSelect } from '@/majun/src/api/home.ts'
export default {
  data () {
    return {
      activeName: 'devLeader',
      feedbackModuleList: [],
      supportList: []
    }
  },
  components: { devtDirector, issueStatistical, ServiceModule },

  computed: {},

  mounted () {
    this.getSupports()
    this.getModuleList()
  },

  methods: {
    async getModuleList () {
      this.feedbackModuleList = await this.getServiceModules()
    },
    getSupports () {
      getSupportSelect({}).then(res => {
        if (res && res.code === 200) {
          this.supportList = res.result
        } else {
          this.supportList = []
        }
      }).catch(() => {
        this.supportList = []
      })
    }
  }
}
</script>
<style lang="less" scoped>
.issue-main {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  .e-chart {
    margin-bottom: 20px;
    width: 100%;
  }
  .issue-order {
    width: 100%;
    height: calc(100% - 285px);
    background-color: #fff;
    border-radius: 4px;
    box-sizing: border-box;
  }

  .el-tabs {
    height: 100%;
    /deep/.el-tabs__content {
      height: calc(100% - 55px);
      overflow-y: auto;
    }
  }
}
</style>
<style lang="less">
.issue-order{
  .el-tabs{
    padding-top: 20px;
  }
  .el-tabs__header{
    .el-tabs__nav-wrap{
      border-top: 1px solid #EEF0F1;
      .el-tabs__nav{
        .el-tabs__active-bar{
          height: 0px;
        }
        .el-tabs__item{
          height: 40px;
          line-height: 38px;
          font-size: 14px;
          color: #000000;
          background-color: #FCFBFE;
          border-top: 3px solid transparent;
          // background-color: yellowgreen;
          padding: 0 20px;
          &.is-active{
            border-top-color: #4971FF;
            color: #3576F6;
          }
        }
      }
    }
  }
}
</style>
