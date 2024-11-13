<template>
  <div class="pr-scan-card">
    <div class="tableList">
      <div class="detail-header">
        <span class="detail-title">
          <scaReturnIcon @click.native="returnBoard" />
          项目合规
        </span>
      </div>
      <el-container id="content-svg-box" class="data-detail-content">
        <div id="border-svg-resize" class="hiddenHeaderChangeHeight" />
        <div v-loading="geMRLoading" class="right-content">
          <analysiseTabList
            :choose-git-object="chooseGitObject"
            :choose-param="chooseParam"
          />
        </div>
      </el-container>
    </div>
  </div>
</template>
<script>
import { mapGetters } from 'pinia'
import analysiseTabList from './analysisTable'

export default {
  name: 'DataBoradTableList',
  components: {
    analysiseTabList
  },
  props: {
    chooseGitObject: {
      type: Object,
      default: () => {
        return {}
      },
      require: true
    },

    chooseParam: {
      type: Object,
      default: () => {
        return {}
      }
    }

  },
  data() {
    return {
      geMRLoading: false // mr列表的加载状态
    }
  },
  computed: {

  },
  watch: {
    'chooseGitObject.id': function() {
      this.init()
    }
  },
  mounted() {
    if (this.chooseGitObject && this.chooseGitObject.id) {
      this.init()
    }
    this.dragControllerDiv()
  },
  methods: {
    init() {
    },
    dragControllerDiv() {
      const that = this
      $(document).ready(function() {
        const svgResize = document.getElementById('border-svg-resize')
        const svgLeft = document.getElementById('svg-left')
        const svgBox = document.getElementById('content-svg-box')
        svgResize.onmousedown = function(e) {
          const startX = e.clientX
          svgResize.left = svgResize.offsetLeft
          document.onmousemove = function(e) {
            const endX = e.clientX
            let moveLen = svgResize.left + (endX - startX)
            const maxW = svgBox.clientWidth - svgResize.offsetWidth
            if (moveLen < 309) moveLen = 300 // 左侧最小控制在130
            if (moveLen > maxW - 30) moveLen = maxW - 30
            if (moveLen >= 730) moveLen = 730 // 左侧最大的控制宽带在730
            svgResize.style.left = moveLen
            that.treeWidth = (moveLen - 65) + 'px'
            svgLeft.style.width = moveLen + 'px'
          }
          document.onmouseup = function(evt) {
            document.onmousemove = null
            document.onmouseup = null
          }
          svgResize.setCapture && svgResize.setCapture()
          return false
        }
      })
    },
    returnBoard() {
      this.$emit('returnBoard')
    }
  }
}
</script>
<style lang="scss" scoped>
#content-svg-box {
  width: 100%;
  position: relative;
  overflow: auto;
}
#svg-left {
  width: 328px;
}
#border-svg-resize {
  position: relative;
  width: 5px;
  cursor: w-resize;
  float: left;
  border-left: 1px solid #eee;
}
.right-content {
  height: 100%;
  width: 100%;
  padding-left:15px;
  overflow: auto;
}
.pr-scan-card {
  margin-top: 10px;
  widows: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: auto;
  .tableList {
    flex: 1;
    overflow: auto;
    padding: 20px;
    background: #fff;
    display: flex;
    flex-direction: column;
    .detail-header {
      display: flex;
      align-items: center;
      margin-top: -10px;
      padding-bottom:10px;
      border-bottom: 1px solid #eef0f1;
      .detail-title {
        font-size: 16px;
        font-weight: bold;
        display: inline-block;
      }
      .divider {
        margin: 0 15px;
      }
      .update-time {
        float: right;
        font-size: 14px;
        .time-num {
          color: #f97c39;
        }
      }
    }
    .data-detail-content{
      flex: 1;
      .analysis-table-list{
        flex:1;
        height: 100%;
        display: flex;
        flex-direction: column;
        overflow: auto;
        .sca-table{
          flex: 1;
          max-height: calc( 100% + 60px);
        }
      }
    }
  }
  .title {
    font-size: 18px;
    font-weight: 700;
    margin-bottom: 10px;
    display: inline-block;
  }
  .data-detail-content {
    height: 100%;
    border-left: none;
    border-right: none;
    overflow: auto;
    .export-loading {
      display: inline-block;
      margin-right: 10px;
      line-height: 30px;
      float: right;
    }
    .export-dropdown-btn {
      float: right;
      margin-bottom: 10px;
    }
  }
}
</style>
