<template>
  <div class="app-wrapper">
    <el-tabs
      v-model="activeName"
      class="systemModule"
      type="card"
      @tab-click="handleClick"
    >
      <el-tab-pane label="屏蔽设置" name="Shield" />
    </el-tabs>
    <div class="main-content">
      <div class="left-block">
        <div class="title">
          <div class="icons">
            <span class="blue" />
            <span class="black" />
          </div>
          社区列表
        </div>
        <el-tree
          ref="tree"
          :data="computedCommunityOpts"
          :props="defaultProps"
          node-key="id"
          accordion
          :highlight-current="true"
          @node-expand="changeCommunity"
        >
          <template #default="{ node, data }">
            <div class="custom-tree-node">
              <span v-if="data?.repositories" class="imgIcon" />
              <span v-else>
                <el-tag
                  v-if="data.platform === 'gitee'"
                  type="primary"
                  size="small"
                  >gitee</el-tag
                >
                <el-tag
                  v-else-if="data.platform === 'gitcode'"
                  type="success"
                  size="small"
                >
                  gitcode
                </el-tag>
              </span>
              <span
                v-if="data?.repository"
                class="child-li"
                :class="[{ 'active-child': data.id === childChooseDatas.id }]"
                @click="changeChildCommunity(data)"
                >{{ data.repository }}</span
              >
              <span
                v-else
                class="child-li"
                :class="{
                  'active-child': data.community === chooseDatas.community,
                }"
                @click="changeCommunity(data)"
                >{{ data.nameCommunity }}</span
              >
            </div>
          </template>
        </el-tree>
      </div>
      <div class="right-block">
        <div class="tabBtns">
          <div
            class="tabBtn"
            :class="{ active: childActiveName === 'vendorType' }"
            @click="childhandleClick('vendorType')"
          >
            供应商
          </div>
        </div>
        <el-row>
          <div class="descript-box">
            <div class="descript">
              <span class="dot" />
              如果你的项目属于自研项目，请屏蔽该项目自身的开源仓及其镜像仓。
            </div>
            <div class="descript">
              <span class="dot" />
              如果你的项目属于从上游项目分支出来继续演进的项目，如毕昇JDK是从openJDK分支而来，请屏蔽该项目的自身和上游项目及它们的镜像仓。
              <div class="warning-txt">
                警示：一旦上游项目被屏蔽，将不会再显示来自该上游项目的片段引用风险，请确保当从该上游项目引入片段和源文件头时都不会修改原始源文件头部的License/Copyright信息。
                如果上游项目的某些源文件头缺乏License/Copyright信息，引入时需按上游项目的信息进行补充。
              </div>
            </div>
          </div>
          <el-col :span="24" class="table-head">
            <div class="btns">
              <el-button
                v-if="childChooseDatas.id"
                type="primary"
                @click="dialogVisible = true"
                >添加规则</el-button
              >
              <el-button
                v-if="childChooseDatas.id"
                type="primary"
                @click="effective"
                >全部生效</el-button
              >
              <el-button
                type="primary"
                :disabled="chooseTableList.length === 0"
                @click="deleteList"
                >批量删除</el-button
              >
            </div>
            <el-autocomplete
              v-model="searchKeyword"
              class="inline-input"
              placeholder="请输入供应商名称"
              :trigger-on-focus="false"
              :fetch-suggestions="querySearch"
              @keyup.enter.native="searchKeywordFn"
            >
              <template #suffix>
                <el-icon class="el-icon-search" @click="searchKeywordFn">
                  <Search />
                </el-icon>
              </template>
            </el-autocomplete>
          </el-col>
        </el-row>
        <div v-loading="tableLoading" class="table-content">
          <tableList
            :table-show-datas="tableShowDatas"
            :total="total"
            @handleSelectionChange="handleSelectionChangeFn"
            @pageChange="pageChange"
          />
        </div>
      </div>
    </div>
    <el-dialog
      v-if="dialogVisible"
      title="添加规则"
      v-model="dialogVisible"
      :close-on-click-modal="false"
      width="30%"
      class="dialog-common"
    >
      <addRule
        :choose-datas="chooseDatas"
        :child-choose-datas="childChooseDatas"
        @submitForm="submitForm"
      />
    </el-dialog>
    <DeleteMessage
      ref="deleteMessage"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>

<script>
import systemConfiguration from '@/api/scaApi/systemConfiguration';
import softWareCompent from '@/api/scaApi/softWareCompent';
import util from '@/utils/UtilCompent';
import tableList from './components/tableList';
import addRule from './components/addRule';
import DeleteMessage from '@/views/sca/component/DeleteMessage.vue';

export default {
  components: {
    tableList,
    addRule,
    DeleteMessage,
  },
  data() {
    return {
      dialogVisible: false,
      activeName: 'Shield',
      childActiveName: 'vendorType',
      communityOpts: [],
      chooseGitObject: {}, // 选择的代码仓的数据
      tableDatas: [],
      tableShowDatas: [],
      total: 0,
      chooseDatas: {}, // 选择的社区
      childChooseDatas: {}, // 选择的仓库
      searchKeyword: '',
      chooseTableList: [], // 勾选的数据
      tableLoading: false,
      defaultProps: {
        children: 'repositories',
        label: 'community',
      },
      deleteStatus: '0', //  0批量删除 1表示右侧table中点击删除
      pageNum: 1,
      pageSize: 10,
    };
  },
  computed: {
    computedCommunityOpts() {
      const communityList = [...this.communityOpts];
      return communityList;
    },
  },
  watch: {},
  created() {
    this.init();
  },
  methods: {
    init() {
      this.queryPRCommitData();
    },
    queryPRCommitData() {
      const params = { repositoryType: 'all' };
      this.tableLoading = true;

      softWareCompent.getCommunityTreeData({ params }).then((res) => {
        this.tableLoading = false;
        const data = (res && res.data) || [];
        data.forEach((item, index) => {
          item.id = index;
        });
        this.communityOpts = data;
        this.chooseDatas = this.communityOpts[0] || {};
        this.getShieldList();
        this.pageChange();
      });
    },
    handleClick(tab) {
      this.activeName = tab.paneName;
      this.searchKeyword = '';
      this.deleteStatus = '0';
      this.childChooseDatas = {};
      this.pageNum = 1;
      this.pageSize = 10;
      this.total = 0;
      this.childActiveName = 'vendorType';
      this.tableDatas = [];
      this.tableShowDatas = [];
      this.chooseDatas = util.isEmptyValue(this.computedCommunityOpts)
        ? {}
        : this.computedCommunityOpts[0];
      this.getShieldList();
    },
    childhandleClick(value) {
      this.chooseTableList = [];
      this.childActiveName = value;
      this.getShieldList();
    },
    // 切换社区
    changeCommunity(val) {
      this.pageNum = 1;
      this.pageSize = 10;
      this.chooseDatas = val;
      this.childChooseDatas = {};
      this.getShieldList();
    },
    // 切换仓库
    changeChildCommunity(val) {
      this.pageNum = 1;
      this.pageSize = 10;
      this.tableDatas = [];
      this.chooseDatas = {};
      this.childChooseDatas = val;
      this.chooseDatas.community = val.community;
      this.getShieldList();
    },
    querySearch(queryString, cb) {
      cb([]);
    },
    getShieldList() {
      const params = {
        communityName: this.chooseDatas.community,
        repository:
          (this.childChooseDatas && this.childChooseDatas.repository) || '',
        vendor: this.searchKeyword,
        scanId: this.childChooseDatas.id,
        platform:
          (this.childChooseDatas && this.childChooseDatas.platform) || '',
      };
      this.tableLoading = true;
      systemConfiguration.shieldList({ params }).then((res) => {
        this.tableLoading = false;
        const data = (res && res.data) || [];
        this.total = (res && res.total) || 0;
        this.tableDatas = data;
        this.pageChange();
      });
    },
    searchKeywordFn() {
      this.getShieldList();
    },
    handleSelectionChangeFn(val, status) {
      this.chooseTableList = val;
      this.deleteStatus = status || '0';

      if (status === '1') {
        this.deleteListFn();
      }
    },
    pageChange(pages) {
      this.pageNum = (pages && pages.page) || 1;
      this.pageSize = (pages && pages.limit) || 10;
      this.total = (this.tableDatas || []).length;
      this.fetchFrontData(pages);
    },
    fetchFrontData(pages) {
      const pageNo = (pages && pages.page) || this.pageNum;
      const pageSize = (pages && pages.limit) || this.pageSize;
      const list = this.tableDatas.slice(
        (pageNo - 1) * pageSize,
        pageNo * pageSize,
      );
      this.tableShowDatas = list;
    },
    // 批量删除
    deleteList() {
      this.deleteStatus = 0;
      this.deleteListFn();
    },
    deleteListFn() {
      if (util.isEmptyValue(this.chooseTableList)) {
        return;
      }
      this.$refs.deleteMessage.dialogVisible = true;
    },
    confirmDelete() {
      this.handleShield();
      this.$refs.deleteMessage.dialogVisible = false;
    },
    cancelDelete() {
      if (this.deleteStatus !== '0') {
        this.deleteStatus = '0';
        this.chooseTableList = [];
      }
      this.$refs.deleteMessage.dialogVisible = false;
    },
    // 删除屏蔽规则
    handleShield() {
      const arr = [];
      this.chooseTableList.forEach((item) => {
        arr.push(item.id);
      });
      const params = {
        communityName: this.chooseDatas.community,
        repository:
          (this.childChooseDatas && this.childChooseDatas.repository) || '',
        ids: arr,
        platform:
          (this.childChooseDatas && this.childChooseDatas.platform) || '',
      };
      systemConfiguration
        .shieldDelete({ data: params })
        .then((res) => {
          if (res && res.code === 200) {
            this.chooseTableList = [];
            this.$message({
              type: 'success',
              message: res && res.message,
            });
            this.getShieldList();
          } else {
            this.$message({
              type: 'error',
              message: res && res.message,
            });
          }
        })
        .catch((e) => {
          this.$message({
            type: 'error',
            message: (e && e.message) || '删除失败',
          });
        });
    },
    submitForm() {
      this.dialogVisible = false;
      this.getShieldList();
    },
    // 全部生效
    effective() {
      const params = {
        communityName: this.chooseDatas.community,
        repository:
          (this.childChooseDatas && this.childChooseDatas.repository) || '',
        vendor: '',
        shieldRole: '',
        platform:
          (this.childChooseDatas && this.childChooseDatas.platform) || '',
      };
      systemConfiguration
        .effective({ data: params })
        .then((res) => {
          this.$message({
            type: 'success',
            message: res.message || '已生效',
          });
        })
        .catch((e) => {
          this.$message({
            type: 'error',
            message: e.message || '未生效',
          });
        });
    },
  },
};
</script>

<style lang="less" scoped>
.app-wrapper {
  padding: 15px 20px;
  width: 100%;
  height: calc(100% - 6px);
  background-color: white;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  .permission-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .permission-tag {
      display: flex;
      font-size: 14px;
      margin-bottom: 15px;
      > div {
        width: 112px;
        line-height: 33px;
        background: #f3f5fa;
        margin-right: 10px;
        color: #7c7c7c;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        .dot {
          width: 4px;
          height: 4px;
          background: #7c7c7c;
          margin-right: 5px;
          border-radius: 50%;
        }
        &.is-actived {
          background: #4971ff;
          color: #ffffff;
          .dot {
            background: #ffffff;
          }
        }
      }
    }
  }
  .el-row {
    flex: 1;
    padding-right: 10px;
  }
  .main-content {
    height: 100%;
    flex: 1;
    overflow: hidden;
    display: flex;
    .left-block {
      width: 300px;
      height: 100%;
      padding: 10px;
      margin-right: 20px;
      border-right: 2px solid #eef0f1;
      overflow-y: auto;
      .title {
        margin-bottom: 25px;
        font-size: 16px;
        font-weight: bold;
        color: #191a35;
        .icons {
          display: inline-block;
          span {
            display: inline-block;
            height: 14px;
            width: 14px;
            border-radius: 50%;
            &.blue {
              background-color: #4971ff;
            }
            &.black {
              background-color: #021457;
              margin-left: -6px;
            }
          }
        }
      }
    }
    .right-block {
      display: inline-block;
      flex: 1;
      height: 100%;
      overflow: auto;
      .el-icon-search {
        cursor: pointer;
      }
    }
    .custom-tree-node {
      .imgIcon {
        display: inline-block;
        height: 16px;
        width: 16px;
        background: url('@/assets/sca/orgNode.png') no-repeat;
        flex-shrink: 0;
      }
    }
    .el-tree-node__children .el-tree-node {
      height: 40px;
      .custom-tree-node {
        .imgIcon {
          background: url('@/assets/sca/codeNode.png') no-repeat;
        }
      }
    }
  }
  .table-title {
    display: flex;
    align-items: center;
    font-size: 16px;
    font-weight: 700;
    color: #191a35;
  }
}
</style>
<style lang="less">
@import './common.less';
.el-tabs.systemModule {
  .el-tabs__header {
    height: auto;
    margin-bottom: 20px;
  }
  .el-tabs__item {
    height: 50px;
    line-height: 48px;
    padding: 0 25px;
    font-size: 14px;
    font-weight: bold;
    color: #000000;
    border-color: #eef0f1;
    border-top: 3px solid #fff;
    &.is-active {
      border-top: 3px solid #4971ff;
      color: #4971ff;
    }
  }
}
</style>
