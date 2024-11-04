<template>
  <div class="pr-scan-card">
    <div class="tableList">
      <div class="detail-header" v-if="!hideHeader">
        <span class="detail-title">
          <scaReturnIcon @click.native="returnBoard" />
          开源片段引用合规
        </span>
      </div>
      <el-container id="content-svg-box" class="data-detail-content">
        <el-aside id="svg-left" v-loading="geMRLoading" width="328px" class="left-content">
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
                  style="width: 100%"
                v-model="selectTime"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                size="mini"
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
                size="mini"
                style="width: 100%"
                @change="qeuryScandList"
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
                  :class="[{ 'is-current': passStatus === item.value }, 'pr-type-item']"
                >
                  <div @click="switchPrType(item.value)">
                    {{ item.text }}
                  </div>
                </div>
              </el-row>
            </div>
            <span v-if="mrTableList.length > 0" class="mr-content">
              <span v-for="item in mrTableList" :key="item.id" class="root-switch-label">
                <div
                  class="mr-list"
                  :class="{
                    'active-mr-list': chooseScand && chooseScand.id === item.id
                  }"
                  @click="chooseScandCheck(item)"
                >
                  <span
                    class="mr-list-title"
                    :class="{
                      'active-mr-title': chooseScand && chooseScand.id === item.id
                    }"
                  >
                    <textTooltip ref="scandMergeName" :content="item.mergeName" />
                  </span>
                  <div class="mr-list-time">
                    <span>{{ item.created }}</span>
                    <img
                      v-if="item.unConfirmedFileNum > 0"
                      src="@/sca/src/assets/scan/不通过.png"
                      class="icon-img"
                    />
                    <img v-else src="@/sca/src/assets/scan/通过.png" class="icon-img" />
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
              :choose-git-object="chooseGitObject"
              :choose-scand="chooseScand"
              @updateQeuryScandList="qeuryScandList"
            />
          </div>
        </el-container>
      </el-container>
    </div>
  </div>
</template>
<script>
import { mapGetters } from 'pinia'
import softWareCompent from '@/sca/src/api/softWareCompent'
import mixinReqs from '@/sca/src/minixs/mixinReqs'
import util from '@/sca/src/utils/UtilCompent'
import analysiseTabList from './analysisTable'
import textTooltip from '@/sca/src/components/TextTooltip'
import Empty from '@/sca/src/components/Empty.vue'
import bus from '@/sca/src/utils/eventBus'

export default {
  name: 'DataBoradTableList',
  components: {
    analysiseTabList,
    textTooltip,
    Empty
  },
  mixins: [mixinReqs],
  props: {
    chooseGitObject: {
      type: Object,
      default: () => {
        return {}
      },
      require: true
    },
    chooseProp: {
      type: String,
      default: ''
    },
    hideHeader: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      maxPagerCount: 5, // 显示最大的页码按钮数量
      mrTableList: [],
      geMRLoading: false, // mr列表的加载状态
      filterCommitName: '', // PR提交人查询搜索
      filterActiveText: '', // 关键字查询搜索
      selectTime: '',
      chooseScand: {},
      pagesConfig: {
        pageNo: 1,
        pageSize: 10,
        total: 0
      },
      passStatus: '',
      passStatusList: [
        {
          text: '全部',
          value: ''
        },
        {
          text: '已通过',
          value: 'success'
        },
        {
          text: '不通过',
          value: 'fail'
        }
      ],
      mergeStatus: '',
      mergeStatusList: [
        {
          text: '全部',
          value: ''
        },
        {
          text: '已合入',
          value: 'combined'
        },
        {
          text: '未合入',
          value: 'uncombined'
        }
      ]
    }
  },
  computed: {

  },
  watch: {
    chooseGitObject: {
      deep: true,
      handler: function (newVal) {
        this.chooseScand = {}
        this.pagesConfig.pageNo = 1
        this.passStatus = this.chooseProp || this.passStatusList[0].value
        this.qeuryScandList()
      }
    }
  },
  mounted() {
    if (this.chooseGitObject && this.chooseGitObject.repoId) {
      this.passStatus = this.chooseProp || this.passStatusList[0].value
      this.qeuryScandList()
    }
    this.dragControllerDiv()
      this.qeuryScandList()
  },
  methods: {
    switchPrType(type) {
      this.passStatus = type
      this.qeuryScandList()
    },
    dragControllerDiv() {
      const that = this
      $(document).ready(function () {
        const svgResize = document.getElementById('border-svg-resize')
        const svgLeft = document.getElementById('svg-left')
        const svgBox = document.getElementById('content-svg-box')
        svgResize.onmousedown = function (e) {
          const startX = e.clientX
          svgResize.left = svgResize.offsetLeft
          document.onmousemove = function (e) {
            const endX = e.clientX
            let moveLen = svgResize.left + (endX - startX)
            const maxW = svgBox.clientWidth - svgResize.offsetWidth
            if (moveLen < 309) moveLen = 300 // 左侧最小控制在130
            if (moveLen > maxW - 30) moveLen = maxW - 30
            if (moveLen >= 730) moveLen = 730 // 左侧最大的控制宽带在730
            svgResize.style.left = moveLen
            that.treeWidth = moveLen - 65 + 'px'
            svgLeft.style.width = moveLen + 'px'
          }
          document.onmouseup = function (evt) {
            document.onmousemove = null
            document.onmouseup = null
          }
          svgResize.setCapture && svgResize.setCapture()
          return false
        }
      })
    },
    qeuryScandList() {
        // const res = {
        //     "code": 200,
        //     "message": "success",
        //     "data": {
        //         "pageNum": 1,
        //         "total": 95,
        //         "pages": null,
        //         "totalCount": null,
        //         "riskCount": null,
        //         "pageSize": 10,
        //         "list": [
        //             {
        //                 "id": "9558557c-125c-4f94-8380-4eab5f6a273b",
        //                 "mergeName": "!25 修改获取热补丁工程构建结果方式",
        //                 "mergeUrl": "https://gitee.com/openeuler/A-guard/pulls/25",
        //                 "community": "openeuler",
        //                 "repository": "A-guard",
        //                 "reposId": "fefc83b9-bd96-4b91-862b-156c95ea0f3e",
        //                 "reposUrl": "https://gitee.com/openeuler/A-guard.git",
        //                 "sourceBranch": "for_pr",
        //                 "targetBranch": "master",
        //                 "commitId": "1b60022343ec1cc6cbf25220dbf41115ed0eafa6",
        //                 "creator": "wanghuan158",
        //                 "fileName": "openeuler--A-guard--25--20241029171929.json",
        //                 "nativePath": null,
        //                 "sourceCommunity": "wanghuan158",
        //                 "sourceRepository": "A-guard",
        //                 "combinedFlag": null,
        //                 "fileNum": 0,
        //                 "created": "2024-10-29 17:19:17",
        //                 "modified": "2024-10-29 17:19:17",
        //                 "unConfirmedFileNum": 0
        //             },
        //             {
        //                 "id": "21e71d88-c0bd-4ec0-b0ff-1cb1a4765077",
        //                 "mergeName": "!25 修改获取热补丁工程构建结果方式",
        //                 "mergeUrl": "https://gitee.com/openeuler/A-guard/pulls/25",
        //                 "community": "openeuler",
        //                 "repository": "A-guard",
        //                 "reposId": "fefc83b9-bd96-4b91-862b-156c95ea0f3e",
        //                 "reposUrl": "https://gitee.com/openeuler/A-guard.git",
        //                 "sourceBranch": "for_pr",
        //                 "targetBranch": "master",
        //                 "commitId": "1b60022343ec1cc6cbf25220dbf41115ed0eafa6",
        //                 "creator": "wanghuan158",
        //                 "fileName": "openeuler--A-guard--25--20241029101954.json",
        //                 "nativePath": null,
        //                 "sourceCommunity": "wanghuan158",
        //                 "sourceRepository": "A-guard",
        //                 "combinedFlag": null,
        //                 "fileNum": 0,
        //                 "created": "2024-10-29 10:19:52",
        //                 "modified": "2024-10-29 10:19:52",
        //                 "unConfirmedFileNum": 0
        //             },
        //             {
        //                 "id": "ed9b672d-837d-4a88-8cfa-19b3352170c0",
        //                 "mergeName": "!74 修改license服务为内网地址",
        //                 "mergeUrl": "https://gitee.com/openeuler/A-guard/pulls/74",
        //                 "community": "openeuler",
        //                 "repository": "A-guard",
        //                 "reposId": "fefc83b9-bd96-4b91-862b-156c95ea0f3e",
        //                 "reposUrl": "https://gitee.com/openeuler/A-guard.git",
        //                 "sourceBranch": "master",
        //                 "targetBranch": "master",
        //                 "commitId": "384746859b5f3587ab0f0f2352723e03b2bd2610",
        //                 "creator": "wanghuan158",
        //                 "fileName": "openeuler--A-guard--74--20240829193735.json",
        //                 "nativePath": null,
        //                 "sourceCommunity": "wanghuan158",
        //                 "sourceRepository": "A-guard",
        //                 "combinedFlag": null,
        //                 "fileNum": 0,
        //                 "created": "2024-08-29 19:37:33",
        //                 "modified": "2024-08-29 19:37:33",
        //                 "unConfirmedFileNum": 0
        //             },
        //             {
        //                 "id": "bb155b5f-6d61-455c-9581-06dc070bd870",
        //                 "mergeName": "!74 修改license服务为内网地址",
        //                 "mergeUrl": "https://gitee.com/openeuler/A-guard/pulls/74",
        //                 "community": "openeuler",
        //                 "repository": "A-guard",
        //                 "reposId": "fefc83b9-bd96-4b91-862b-156c95ea0f3e",
        //                 "reposUrl": "https://gitee.com/openeuler/A-guard.git",
        //                 "sourceBranch": "master",
        //                 "targetBranch": "master",
        //                 "commitId": "384746859b5f3587ab0f0f2352723e03b2bd2610",
        //                 "creator": "wanghuan158",
        //                 "fileName": "openeuler--A-guard--74--20240829193650.json",
        //                 "nativePath": null,
        //                 "sourceCommunity": "wanghuan158",
        //                 "sourceRepository": "A-guard",
        //                 "combinedFlag": null,
        //                 "fileNum": 0,
        //                 "created": "2024-08-29 19:36:48",
        //                 "modified": "2024-08-29 19:36:48",
        //                 "unConfirmedFileNum": 0
        //             },
        //             {
        //                 "id": "7793d192-933d-4b8a-92a4-38cc1651be3d",
        //                 "mergeName": "!74 修改license服务为内网地址",
        //                 "mergeUrl": "https://gitee.com/openeuler/A-guard/pulls/74",
        //                 "community": "openeuler",
        //                 "repository": "A-guard",
        //                 "reposId": "fefc83b9-bd96-4b91-862b-156c95ea0f3e",
        //                 "reposUrl": "https://gitee.com/openeuler/A-guard.git",
        //                 "sourceBranch": "master",
        //                 "targetBranch": "master",
        //                 "commitId": "e13e2406b1ed47ef879a12cfb9b5e5cc1489e8b0",
        //                 "creator": "wanghuan158",
        //                 "fileName": "openeuler--A-guard--74--20240829191358.json",
        //                 "nativePath": null,
        //                 "sourceCommunity": "wanghuan158",
        //                 "sourceRepository": "A-guard",
        //                 "combinedFlag": null,
        //                 "fileNum": 0,
        //                 "created": "2024-08-29 19:13:57",
        //                 "modified": "2024-08-29 19:13:57",
        //                 "unConfirmedFileNum": 0
        //             },
        //             {
        //                 "id": "318481ef-376d-4677-a273-86cccd30d867",
        //                 "mergeName": "!73 修改license服务超时时间为10min",
        //                 "mergeUrl": "https://gitee.com/openeuler/A-guard/pulls/73",
        //                 "community": "openeuler",
        //                 "repository": "A-guard",
        //                 "reposId": "fefc83b9-bd96-4b91-862b-156c95ea0f3e",
        //                 "reposUrl": "https://gitee.com/openeuler/A-guard.git",
        //                 "sourceBranch": "master",
        //                 "targetBranch": "master",
        //                 "commitId": "11598f6998146a1abd05d9caed8d3828d4f946b0",
        //                 "creator": "wanghuan158",
        //                 "fileName": "openeuler--A-guard--73--20240814155746.json",
        //                 "nativePath": null,
        //                 "sourceCommunity": "wanghuan158",
        //                 "sourceRepository": "A-guard",
        //                 "combinedFlag": null,
        //                 "fileNum": 0,
        //                 "created": "2024-08-14 15:57:45",
        //                 "modified": "2024-08-14 15:57:45",
        //                 "unConfirmedFileNum": 0
        //             },
        //             {
        //                 "id": "53c53e09-c7f9-4780-893a-1e72cfde7742",
        //                 "mergeName": "!72 解决license服务超时问题",
        //                 "mergeUrl": "https://gitee.com/openeuler/A-guard/pulls/72",
        //                 "community": "openeuler",
        //                 "repository": "A-guard",
        //                 "reposId": "fefc83b9-bd96-4b91-862b-156c95ea0f3e",
        //                 "reposUrl": "https://gitee.com/openeuler/A-guard.git",
        //                 "sourceBranch": "master",
        //                 "targetBranch": "master",
        //                 "commitId": "58fb2abe9b365d6c7eccf9c1a749376ba1f86b2f",
        //                 "creator": "wanghuan158",
        //                 "fileName": "openeuler--A-guard--72--20240812143717.json",
        //                 "nativePath": null,
        //                 "sourceCommunity": "wanghuan158",
        //                 "sourceRepository": "A-guard",
        //                 "combinedFlag": null,
        //                 "fileNum": 0,
        //                 "created": "2024-08-12 14:36:53",
        //                 "modified": "2024-08-12 14:36:53",
        //                 "unConfirmedFileNum": 0
        //             },
        //             {
        //                 "id": "e8ba2aea-68e7-4798-86df-10ebfdad5f9c",
        //                 "mergeName": "!71 【轻量级 PR】：Keep contextual grammar and formatting correct",
        //                 "mergeUrl": "https://gitee.com/openeuler/A-guard/pulls/71",
        //                 "community": "openeuler",
        //                 "repository": "A-guard",
        //                 "reposId": "fefc83b9-bd96-4b91-862b-156c95ea0f3e",
        //                 "reposUrl": "https://gitee.com/openeuler/A-guard.git",
        //                 "sourceBranch": "N/A",
        //                 "targetBranch": "master",
        //                 "commitId": "a10519df2407adfad9e3e4eee06f2931b2bad1a1",
        //                 "creator": "Caohongtao",
        //                 "fileName": "openeuler--A-guard--71--20240808200027.json",
        //                 "nativePath": null,
        //                 "sourceCommunity": "openeuler",
        //                 "sourceRepository": "A-guard",
        //                 "combinedFlag": null,
        //                 "fileNum": 0,
        //                 "created": "2024-08-08 20:00:17",
        //                 "modified": "2024-08-08 20:00:17",
        //                 "unConfirmedFileNum": 0
        //             },
        //             {
        //                 "id": "7303ae44-c636-4af3-8e92-8edc12b69cde",
        //                 "mergeName": "!71 【轻量级 PR】：Keep contextual grammar and formatting correct",
        //                 "mergeUrl": "https://gitee.com/openeuler/A-guard/pulls/71",
        //                 "community": "openeuler",
        //                 "repository": "A-guard",
        //                 "reposId": "fefc83b9-bd96-4b91-862b-156c95ea0f3e",
        //                 "reposUrl": "https://gitee.com/openeuler/A-guard.git",
        //                 "sourceBranch": "N/A",
        //                 "targetBranch": "master",
        //                 "commitId": "a10519df2407adfad9e3e4eee06f2931b2bad1a1",
        //                 "creator": "Caohongtao",
        //                 "fileName": "openeuler--A-guard--71--20240808180320.json",
        //                 "nativePath": null,
        //                 "sourceCommunity": "openeuler",
        //                 "sourceRepository": "A-guard",
        //                 "combinedFlag": null,
        //                 "fileNum": 0,
        //                 "created": "2024-08-08 18:02:57",
        //                 "modified": "2024-08-08 18:02:57",
        //                 "unConfirmedFileNum": 0
        //             },
        //             {
        //                 "id": "10d03d6e-b620-4668-8a03-e577b2ec3b91",
        //                 "mergeName": "!71 【轻量级 PR】：Keep contextual grammar and formatting correct",
        //                 "mergeUrl": "https://gitee.com/openeuler/A-guard/pulls/71",
        //                 "community": "openeuler",
        //                 "repository": "A-guard",
        //                 "reposId": "fefc83b9-bd96-4b91-862b-156c95ea0f3e",
        //                 "reposUrl": "https://gitee.com/openeuler/A-guard.git",
        //                 "sourceBranch": "N/A",
        //                 "targetBranch": "master",
        //                 "commitId": "a10519df2407adfad9e3e4eee06f2931b2bad1a1",
        //                 "creator": "Caohongtao",
        //                 "fileName": "openeuler--A-guard--71--20240805152119.json",
        //                 "nativePath": null,
        //                 "sourceCommunity": "openeuler",
        //                 "sourceRepository": "A-guard",
        //                 "combinedFlag": null,
        //                 "fileNum": 0,
        //                 "created": "2024-08-05 15:21:17",
        //                 "modified": "2024-08-05 15:21:17",
        //                 "unConfirmedFileNum": 0
        //             }
        //         ]
        //     },
        //     "total": 0
        // }
        //
        // this.mrTableList = (res && res.data && res.data.list) || []
        // this.pagesConfig.total = res && res.data && res.data.total

      // const params = {
      //   reposId: this.chooseGitObject.repoId,
      //   pageNo: this.pagesConfig.pageNo,
      //   pageSize: this.pagesConfig.pageSize,
      //   passStatus: this.passStatus,
      //   combinedFlag: this.mergeStatus
      // }

        const params = {
            reposId: '1f695031-77a3-416b-96db-2f49de187769',
            // reposId: '0b7756ad-b357-49e6-b998-38f0c3922524',
            pageNo: 1,
            pageSize: 10,
            passStatus: this.passStatus,
            combinedFlag: this.mergeStatus
        }

      this.mrTableList = []
      this.geMRLoading = true
      softWareCompent.queryScandInforList(params).then(res => {
        this.geMRLoading = false
        this.mrTableList = (res && res.data && res.data.list) || []
        if (!util.isEmptyValue(this.mrTableList)) {
          this.chooseScand = this.mrTableList[0]
        }
        this.pagesConfig.total = res && res.data && res.data.total
      })
    },
    handleCurrentChange(val) {
      this.qeuryScandList()
    },
    chooseScandCheck(item) {
      if (
        util.isEmptyValue(this.chooseScand) ||
        (!util.isEmptyValue(this.chooseScand) && this.chooseScand.id !== item.id)
      ) {
        this.chooseScand = item
      }
    },
    changeFilter() {
      this.pagesConfig.pageNo = 1
      this.qeuryScandList()
    },
    returnBoard() {
      this.$emit('returnBoard')
      bus.$emit('clearFilter')
    }
  }
}
</script>
<style lang="scss">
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
    .data-detail-content {
      flex: 1;
      .analysis-table-list {
        flex: 1;
        height: 100%;
        display: flex;
        flex-direction: column;
        overflow: auto;
        .sca-table {
          flex: 1;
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
      .date-picker {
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
              &:deep  .over-flow {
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
