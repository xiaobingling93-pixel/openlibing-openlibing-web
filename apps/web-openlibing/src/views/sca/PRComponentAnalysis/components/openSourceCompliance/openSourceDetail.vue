<template>
  <div class="pr-scan-card">
    <div class="tableList">
      <div class="detail-header" v-if="!hideHeader">
        <span class="detail-title">
          <span class="return-icon" @click.native="returnBoard">
            <el-icon><ArrowLeft /></el-icon>
          </span>
          开源片段引用合规
        </span>
      </div>
      <el-container id="content-svg-box" class="data-detail-content">
        <el-aside
          id="svg-left"
          v-loading="geMRLoading"
          width="328px"
          class="left-content"
        >
          <span class="root-switch-content">
            <span class="root-switch-label"> PR列表 </span>
          </span>
          <el-input
            v-model="filterCommitName"
            placeholder="输入PR提交人"
            :maxlength="200"
            clearable
            @change="changeFilter"
          />
          <div class="left-content-mr-list">
            <div>
              <el-date-picker
                v-model="selectTime"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                align="right"
                class="date-picker"
                @change="changeFilter"
              />
            </div>
            <div class="padding-top-10">
              <el-input
                v-model="filterActiveText"
                placeholder="输入关键字查询"
                :maxlength="200"
                clearable
                @change="changeFilter"
              />
            </div>
            <div class="padding-top-10 text-center">
              <el-select
                v-model="mergeStatus"
                placeholder="请选择pr状态"
                style="width: 100%"
                @change="changeFilter"
              >
                <el-option
                  v-for="item in mergeStatusList"
                  :key="item.value"
                  :label="item.text"
                  :value="item.value"
                />
              </el-select>
            </div>
            <div class="padding-top-10 text-center">
              <el-row class="pr-type">
                <div
                  v-for="item in passStatusList"
                  :key="item.value"
                  :class="[
                    { 'is-current': passStatus === item.value },
                    'pr-type-item',
                  ]"
                >
                  <div @click="switchPrType(item.value)">
                    {{ item.text }}
                  </div>
                </div>
              </el-row>
            </div>
            <span v-if="mrTableList.length > 0" class="mr-content">
              <span
                v-for="item in mrTableList"
                :key="item.id"
                class="root-switch-label"
              >
                <div
                  class="mr-list"
                  :class="{
                    'active-mr-list': chooseScand && chooseScand.id === item.id,
                  }"
                  @click="chooseScandCheck(item)"
                >
                  <span
                    class="mr-list-title"
                    :class="{
                      'active-mr-title':
                        chooseScand && chooseScand.id === item.id,
                    }"
                  >
                    <textTooltip
                      ref="scandMergeName"
                      :content="item.mergeName"
                    />
                  </span>
                  <div class="mr-list-time">
                    <span>{{ item.created }}</span>
                    <img
                      v-if="item.unConfirmedFileNum > 0"
                      src="@/assets/scan/noPass.png"
                      class="icon-img"
                    />
                    <img v-else src="@/assets/scan/pass.png" class="icon-img" />
                  </div>
                </div>
              </span>
            </span>
            <Empty v-else />
          </div>
          <div v-show="pagesConfig.total > 10" class="left-content-list-page">
            <el-pagination
              v-model:current-page="pagesConfig.pageNo"
              :pager-count="maxPagerCount"
              :page-size="pagesConfig.pageSize"
              layout="total, prev, pager, next"
              :total="pagesConfig.total"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-aside>
        <el-container>
          <div id="border-svg-resize" class="hiddenHeaderChangeHeight" />
          <div class="right-content">
            <analysiseTabList
              v-loading="geMRLoading"
              :choosePlatformValue="choosePlatformValue"
              :choose-git-object="chooseGitObject"
              :choose-scand="chooseScand"
              @updateQeuryScandList="changeFilter"
            />
          </div>
        </el-container>
      </el-container>
    </div>
  </div>
</template>
<script>
import softWareCompent from '@/api/scaApi/softWareCompent';
import util from '@/utils/UtilCompent';
import analysiseTabList from './analysisTable';
import textTooltip from '@/views/sca/component/TextTooltip';
import Empty from '@/components/Empty.vue';

export default {
  name: 'DataBoradTableList',
  components: {
    analysiseTabList,
    textTooltip,
    Empty,
  },
  props: {
    chooseGitObject: {
      type: Object,
      default: () => {
        return {};
      },
      require: true,
    },
    choosePlatformValue: {
      type: String,
      default: '',
    },
    chooseProp: {
      type: String,
      default: '',
    },
    hideHeader: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      maxPagerCount: 5, // 显示最大的页码按钮数量
      mrTableList: [],
      geMRLoading: false, // mr列表的加载状态
      filterCommitName: '', // PR提交人查询搜索
      filterActiveText: '', // 关键字查询搜索
      selectTime: '',
      chooseScand: {}, // 选择的PR
      pagesConfig: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
      passStatus: '',
      passStatusList: [
        {
          text: '全部',
          value: '',
        },
        {
          text: '已通过',
          value: 'success',
        },
        {
          text: '不通过',
          value: 'fail',
        },
      ],
      mergeStatus: '',
      mergeStatusList: [
        {
          text: '全部',
          value: '',
        },
        {
          text: '已合入',
          value: 'combined',
        },
        {
          text: '未合入',
          value: 'uncombined',
        },
      ],
    };
  },
  computed: {},
  watch: {
    chooseGitObject: {
      deep: true,
      handler: function (newVal) {
        this.chooseScand = {};
        this.pagesConfig.pageNo = 1;
        this.passStatus = this.chooseProp || this.passStatusList[0].value;
        this.changeFilter();
      },
    },
  },
  mounted() {
    if (this.chooseGitObject && this.chooseGitObject.repoId) {
      this.passStatus = this.chooseProp || this.passStatusList[0].value;
      this.qeuryScandList();
    }
    this.dragControllerDiv();
  },
  methods: {
    switchPrType(type) {
      this.passStatus = type;
      this.changeFilter();
    },
    dragControllerDiv() {
      const that = this;
      $(document).ready(function () {
        const svgResize = document.getElementById('border-svg-resize');
        const svgLeft = document.getElementById('svg-left');
        const svgBox = document.getElementById('content-svg-box');
        svgResize.onmousedown = function (e) {
          const startX = e.clientX;
          svgResize.left = svgResize.offsetLeft;
          document.onmousemove = function (e) {
            const endX = e.clientX;
            let moveLen = svgResize.left + (endX - startX);
            const maxW = svgBox.clientWidth - svgResize.offsetWidth;
            if (moveLen < 309) moveLen = 300; // 左侧最小控制在130
            if (moveLen > maxW - 30) moveLen = maxW - 30;
            if (moveLen >= 730) moveLen = 730; // 左侧最大的控制宽带在730
            svgResize.style.left = moveLen;
            that.treeWidth = moveLen - 65 + 'px';
            svgLeft.style.width = moveLen + 'px';
          };
          document.onmouseup = function (evt) {
            document.onmousemove = null;
            document.onmouseup = null;
          };
          svgResize.setCapture && svgResize.setCapture();
          return false;
        };
      });
    },
    qeuryScandList() {
      const params = {
        repoId: this.chooseGitObject.repoId,
        pageNo: this.pagesConfig.pageNo,
        pageSize: this.pagesConfig.pageSize,
        passStatus: this.passStatus,
        combinedFlag: this.mergeStatus,
      };

      // 搜索以及时间筛选条件的判断
      if (this.filterActiveText) {
        // 关键字查询
        params.mergeName = this.filterActiveText;
      }
      if (this.filterCommitName) {
        // PR提交人搜索
        params.creator = this.filterCommitName;
      }
      if (!util.isEmptyValue(this.selectTime)) {
        params.startTime = new Date(this.selectTime[0]).getTime();
        params.endTime = new Date(this.selectTime[1]).getTime();
      }
      this.mrTableList = [];
      this.geMRLoading = true;
      softWareCompent.queryScandInforList({ data: params }).then((res) => {
        this.geMRLoading = false;
        this.mrTableList = (res && res.data && res.data.list) || [];
        if (!util.isEmptyValue(this.mrTableList)) {
          this.chooseScand = this.mrTableList[0];
        } else {
          this.chooseScand = {};
        }
        this.pagesConfig.total = res && res.data && res.data.total;
      });
    },
    handleCurrentChange(val) {
      this.qeuryScandList();
    },
    chooseScandCheck(item) {
      if (
        util.isEmptyValue(this.chooseScand) ||
        (!util.isEmptyValue(this.chooseScand) &&
          this.chooseScand.id !== item.id)
      ) {
        this.chooseScand = item;
      }
    },
    changeFilter() {
      this.pagesConfig.pageNo = 1;
      this.qeuryScandList();
    },
    returnBoard() {
      this.$emit('returnBoard');
    },
  },
};
</script>

<style lang="less">
.left-content-mr-list {
  .padding-top-10 {
    padding-top: 10px;
  }
  .el-date-editor.el-input,
  .el-date-editor.el-input__inner {
    width: 100%;
  }
  .el-range-editor--mini .el-range-separator {
    line-height: 29px;
    font-size: 12px;
    padding: 0;
  }
  .el-date-editor .el-range-separator {
    padding: 0;
  }
}
</style>

<style lang="less" scoped>
.return-icon {
  width: 24px;
  height: 24px;
  background: #ffffff;
  border: 1px solid #cfd5e3;
  border-radius: 50%;
  cursor: pointer;
  margin-right: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
}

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
  padding-left: 15px;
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
      padding-bottom: 10px;
      border-bottom: 1px solid #eef0f1;
      .detail-title {
        font-size: 16px;
        font-weight: bold;
        display: flex;
        align-items: center;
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
    .data-detail-content {
      flex: 1;
      .analysis-table-list {
        flex: 1;
        height: 100%;
        display: flex;
        flex-direction: column;
        overflow: auto;
        .sca-table {
          max-height: calc(100% + 60px);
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
  .left-content {
    background-color: #fff;
    margin: 5px;
    padding-right: 6px;
    overflow: auto;
    .root-active-select {
      background-color: #f1f4ff !important;
    }
    .root-switch-content {
      display: inline-block;
      width: 100%;
      line-height: 30px;
      margin: 5px 0;
      .root-switch-label {
        font-size: 14px;
      }
      &:hover {
        background-color: #f5f7fa;
        cursor: pointer;
      }
    }
    .custom-tree-node {
      display: inline-flex;
      line-height: 30px;
      font-size: 16px;
      max-width: 199px;
    }
    .left-content-mr-list {
      width: 100%;
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: auto;
      margin-top: 10px;
      :deep .date-picker {
        width: 100%;
      }
      .pr-type {
        border-radius: 4px;
        margin-bottom: 10px;
        border: 1px solid #dddced;
        font-size: 14px;
        display: flex;
        > div {
          flex: 1;
          text-align: center;
          line-height: 32px;
          cursor: pointer;
          &:not(:last-of-type) {
            border-right: 1px solid #dddced;
          }
        }
        .is-current {
          background: #191a35;
          color: white;
          border: 1px solid #191a35;
        }
      }
      .mr-content {
        flex: 1;
        overflow: auto;
      }
      .no-scand-infor {
        width: 100%;
        display: inline-block;
        text-align: center;
        line-height: 50px;
        color: #666;
        font-size: 14px;
      }
      .mr-list-icon {
        display: inline-block;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background-color: red;
      }
      .root-switch-label {
        padding-bottom: 10px;
        display: inline-block;
        width: 100%;
        .mr-list {
          padding: 10px 15px;
          cursor: pointer;
          border: 1px solid #e3e4e7;
          border-radius: 4px;
          .mr-list-title {
            font-size: 14px;
            font-family: PingFang SC;
            font-weight: bold;
            color: #333333;
            width: 100%;
            display: inline-block;
            .text-tooltip {
              width: 100%;
              &:deep .over-flow {
                width: 100%;
              }
            }
          }
          .mr-list-time {
            font-size: 12px;
            color: #999999;
            display: flex;
            justify-content: space-between;
            align-items: center;
            .icon-img {
              width: 15px;
              height: 15px;
              margin-right: 5px;
            }
          }
        }
        .active-mr-list {
          background: rgba(73, 113, 255, 0.06);
          border: 1px solid #4971ff;
        }
      }
    }
    .left-content-list-page {
      text-align: center;
      overflow: auto;
    }
  }
}
</style>
