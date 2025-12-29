<template>
  <div class="publish-review-container">
    <div class="main">
      <div class="left-tree" :class="{ 'is-expand': showTree }">
        <div class="tree-main">
          <div class="tree-header nj-flex-center">
            <span class="header-name">发布模版分组</span>
            <div class="header-icons nj-flex-center">
              <el-tooltip
                v-if="canHandle('platform_release_config')"
                class="box-item"
                effect="dark"
                content="分组管理"
                placement="top"
              >
                <span
                  class="header-icon"
                  v-uem-record="{ operationModule: '发布模板分组管理' }"
                  @click="openDialog"
                >
                  <i class="icon-local-variable"></i>
                </span>
              </el-tooltip>
              <span class="header-icon" @click="handleShowTree">
                <i class="icon-nav-collapse"></i>
              </span>
            </div>
          </div>
          <div class="tree-content">
            <publishGroupTree
              :current-group="currentGroup"
              :tree-data="treeData"
              @handle-checked-group="handleCheckedGroup"
            />
          </div>
        </div>
      </div>
      <div class="right-content">
        <div class="right-top nj-flex-center">
          <div class="nj-flex-center">
            <div
              :style="{ display: showTree ? 'none' : 'flex' }"
              class="icons nj-flex-center"
              @click="handleShowTree"
            >
              <i class="icon-list-view"></i>
              <i class="icon-nav-expand"></i>
              <div class="label nj-flex-center">
                <i class="icon-file-close"></i>
                <div class="txt" :title="currentGroup.name">
                  {{ currentGroup.groupName }}
                </div>
              </div>
            </div>
            <div class="input">
              <el-button
                v-if="canHandle('platform_release_base')"
                type="primary"
                v-uem-record="{ operationModule: '新建发布模板' }"
                @click="addPublishReview"
              >
                新建发布评审
              </el-button>
              <!-- <el-input
                v-model="templateName"
                style="width: 300px"
                class="ml-10"
                :prefix-icon="Search"
                @change="search"
                placeholder="请输入发布名称"
                clearable
              >
              </el-input> -->
            </div>
          </div>
          <div class="nj-flex-center">
            <el-button
              v-if="canHandle('platform_release_config')"
              text
              class="has-icon"
              v-uem-record="{ operationModule: '发布模版' }"
              @click="goTemplatePage"
            >
              <el-icon :size="16"><Document /></el-icon>
              发布模版
            </el-button>
            <el-button
              v-if="canHandle('platform_release_config')"
              text
              class="has-icon"
              v-uem-record="{ operationModule: '评审设置' }"
              @click="goPath"
            >
              <el-icon :size="16"><Setting /></el-icon>
              发布设置
            </el-button>
          </div>
        </div>
        <div class="right-table">
          <publishTable
            :multiple="true"
            :data-list="tableData"
            :columns="publishReviewColumns"
            :pagination="pagination"
            @handle-cell-click="handleCellClick"
            @current-page-change="currentPageChange"
            @size-change="sizeChange"
            @open-history-dialog="openHistoryDialog"
          />
        </div>
      </div>
    </div>
    <el-dialog
      :title="dialogTitle"
      v-model="showDialog"
      destroy-on-close
      append-to-body
      :width="dialogType === 'groupManagement' ? '600px' : '800px'"
      :close-on-click-modal="false"
      class="dialog-common"
    >
      <div v-if="dialogType === 'groupManagement'">
        <publishGroupTree
          :tree-data="treeConfigData"
          :manageable="true"
          :current-group="currentTreeData"
          :has-editing="hasEditing"
          @handle-checked-group="changeCurrentTreeData"
          @tree-data-change="configTreeDataChange"
          @refresh="refreshTreeData"
        />
      </div>
      <div v-else>
        <addReview
          :current-review="dialogInfo"
          :dialog-type="dialogType"
          @refresh="refresh"
          @cancel="closeDialog"
        />
      </div>
    </el-dialog>
    <el-dialog
      v-model="showHistoryDialog"
      v-if="showHistoryDialog"
      title="评审历史"
      width="63%"
      class="dialog-common"
      :close-on-click-modal="false"
      @close="showHistoryDialog = false"
    >
      <div class="historyListPart" v-if="historyList && historyList.length > 0">
        <div
          class="historyItem"
          v-for="(item, itemIndex) in historyList"
          :key="itemIndex"
        >
          <div class="part1">
            <div class="list">
              <div class="item">
                <div class="itemLeft">评审项</div>
                <div class="itemRight">
                  <div>{{ item.itemContent }}</div>
                </div>
              </div>
              <div class="item">
                <div class="itemLeft">评审内容</div>
                <div class="itemRight">
                  <div>{{ item.itemComment }}</div>
                </div>
              </div>
              <div class="item">
                <div class="itemLeft">评审结果</div>
                <div class="txt2" :class="[formatStatusColor(item.itemStatus)]">
                  {{ formatStatus(item.itemStatus) }}
                </div>
              </div>
            </div>
          </div>
          <div class="part2">
            <div class="item">
              <div class="img">
                <img src="@/assets/images/release/applicationTime.png" alt="" />
              </div>
              <div class="txt1">
                {{ $t('platformRelease.OperationTime') }}：
              </div>
              <div class="txt2">{{ item.updateTime }}</div>
            </div>
            <div class="item">
              <div class="img">
                <img src="@/assets/images/release/applicant.png" alt="" />
              </div>
              <div class="txt1">{{ $t('platformRelease.operator') }}：</div>
              <div class="txt2">{{ item.reviewerName }}</div>
            </div>
          </div>
        </div>
      </div>
      <div v-else>
        <Empty />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  deletePublishReview,
  getPublishReview,
  getPublishReviewTreeData,
  sortPublishTreeNode,
} from '@/api/api';
import { getPublishHistory } from '@/api/PlatformRelease/api.js';
import Empty from "@/components/Empty.vue";
import useRouterActive from '@/hooks/routerActive.js';
import { useAppStore } from '@/stores/app';
import { Document, Setting } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

import addReview from './addReview.vue';
import publishGroupTree from './components/publishGroupTree.vue';
import publishTable from './components/publishTable.vue';
import {
  publishReviewColumns,
  publishReviewStatusColors,
  publishReviewStatusZh,
} from './config.ts';

const active = useRouterActive();
const app = useAppStore();
const router = useRouter();
const route = useRoute();
const showTree = ref(true);
const currentGroup = ref({
  id: '',
  groupName: '全部分组',
  child: [],
});
const currentTreeData = ref({
  id: '',
  groupName: '全部分组',
  child: [],
});
const treeData = ref([
  {
    id: '',
    groupName: '全部分组',
    child: [],
  },
]);
const treeConfigData = ref([
  {
    id: '',
    groupName: '全部分组',
    child: [],
  },
]);
const tableData = ref([]);
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const templateName = ref('');
const showDialog = ref(false);
const dialogTitle = ref('');
const dialogType = ref('');
const dialogInfo = ref({});
const hasEditing = ref(false);

const showHistoryDialog = ref(false);
const historyList = ref([]);

const handleShowTree = () => {
  showTree.value = !showTree.value;
};
const getTreeData = () => {
  getPublishReviewTreeData(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
    },
    {
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      const { code, data } = res;
      if (code === 200) {
        treeData.value[0].child = data || [];
        treeConfigData.value = getTreeConfigData(
          JSON.parse(JSON.stringify(treeData.value)),
        );
      }
    })
    .catch(() => {
      treeData.value[0].child = [];
      treeConfigData.value = getTreeConfigData(
        JSON.parse(JSON.stringify(treeData.value)),
      );
    });
};

const getTreeConfigData = (tree) => {
  tree.forEach((node) => {
    node.tmpGroupName = node.groupName;
    node.canEdit = false;
    node.expand = node.child && node.child.length > 0;
    if (node.child && node.child.length > 0) {
      getTreeConfigData(node.child);
    }
  });
  return tree;
};

const handleCheckedGroup = (data) => {
  currentGroup.value = data;
  search();
};

const changeCurrentTreeData = (data) => {
  currentTreeData.value = data;
};

const search = () => {
  pagination.value.pageNum = 1;
  getTableData();
};

const currentPageChange = (val) => {
  pagination.value.pageNum = val;
  getTableData();
};

const sizeChange = (val) => {
  pagination.value.pageSize = val;
  search();
};

const getTableData = () => {
  const { pageNum, pageSize } = pagination.value;
  getPublishReview(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        pageNum,
        pageSize,
        groupId: currentGroup.value.id,
        templateName: templateName.value,
      },
    },
    {
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      const { code, data } = res;
      if (code === 200) {
        const { list, total } = data;
        list.forEach((item) => {
          item.status =
            publishReviewStatusZh.value[`${item.reviewStatus}`] ||
            item.reviewStatus;
          item.statusColor =
            publishReviewStatusColors.value[item.status] || 'lightBlue';
          item.canDelete = item.reviewStatus === -1;
          item.hasHistory = item.reviewStatus !== -1;
        });
        tableData.value = list || [];
        pagination.value.total = total || 0;
      } else {
        tableData.value = [];
        pagination.value.total = 0;
      }
    })
    .catch(() => {
      tableData.value = [];
      pagination.value.total = 0;
    });
};

const functionsMap = {
  goDetail: (prop, row) => {
    router.push({
      name: 'publishReviewDetail',
      query: {
        reviewId: row.id,
      },
    });
  },
  handleUpdate: (prop, row) => {
    dialogTitle.value = '修改发布评审';
    dialogType.value = 'reviewUpdate';
    dialogInfo.value = row || {};
    showDialog.value = true;
  },
  handleDelete: (prop, row) => {
    deleteTableData(row);
  },
  openHistoryDialog: (prop, rowInfo) => {
    showHistoryDialog.value = true;
    historyList.value = [];
    getPublishHistory({
      params: {
        reviewId: rowInfo.id,
        projectId: app.projectInfo.projectId,
      },
    })
      .then((res) => {
        historyList.value = res.data || [];
      })
      .catch(() => {
        historyList.value = [];
      });
  },
};

const formatStatus = (value) => {
  const map = {
    0: '评审中',
    1: '通过',
    2: '失败',
  };
  return map[value];
};

const formatStatusColor = (value) => {
  const map = {
    0: 'darkBlue',
    1: 'lightGreen',
    2: 'red',
  };
  return map[value];
};

const handleCellClick = (fnName, { prop, data }) => {
  const func = functionsMap[fnName];
  if (typeof func === 'function') {
    func(prop, data);
  }
};

const addPublishReview = () => {
  dialogTitle.value = '新建发布评审';
  dialogType.value = 'reviewAdd';
  dialogInfo.value = {};
  showDialog.value = true;
};

const deleteTableData = (data) => {
  ElMessageBox.confirm('是否确定删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deletePublishReview({
        params: {
          projectId: app.projectInfo?.projectId,
          id: data.id,
        },
      }).then((res) => {
        if (res.code === 200) {
          ElMessage({
            type: 'success',
            message: '删除成功',
          });
          search();
        }
      });
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      });
    });
};

const refresh = (id) => {
  search();
  showDialog.value = false;
  router.push({
    name: 'publishReviewDetail',
    query: {
      reviewId: id,
    },
  });
};

const closeDialog = () => {
  showDialog.value = false;
};

const openDialog = () => {
  dialogTitle.value = '发布模板分组管理';
  dialogType.value = 'groupManagement';
  showDialog.value = true;
};

const configTreeDataChange = (operation, node, data, addNode) => {
  const res = modifyTreeData(
    treeConfigData.value,
    operation,
    node,
    data,
    addNode,
  );
  treeConfigData.value = res;
  hasEditing.value = data.canEdit || (addNode && addNode.canEdit);
  if (operation === 'move') {
    sortPublishTreeData(null);
  }
};

const modifyTreeData = (tree, operation, node, data, addNode) => {
  for (let i = 0; i < tree.length; i++) {
    let tmp = tree[i];
    if (tmp.id === node.id) {
      switch (operation) {
        case 'add': {
          tmp = handleAddNode(tmp, addNode);
          currentTreeData.value = addNode;

          break;
        }
        case 'cancel': {
          if (!data.tmpGroupName && node.id.includes('tmp')) {
            tree.splice(i, 1);
            return;
          }

          break;
        }
        case 'move': {
          if (data.moveType === 'up') {
            if (i > 0) {
              tree.splice(i, 1);
              tree.splice(i - 1, 0, tmp);
            }
          } else {
            if (i < tree.length - 1) {
              tree.splice(i, 1);
              tree.splice(i + 1, 0, tmp);
            }
          }
          return;
        }
      }
      tmp = {
        ...tmp,
        ...data,
      };
      tree.splice(i, 1, tmp);
    }
    if (tmp.child && tmp.child.length > 0) {
      modifyTreeData(tmp.child, operation, node, data, addNode);
    }
  }
  return tree;
};

const handleAddNode = (node, addNode) => {
  if (!node.child) {
    node.child = [];
  }
  node.child.unshift(addNode);
  return node;
};

const sortPublishTreeData = (id) => {
  const data = formatTreeDataSort(treeConfigData.value, id);
  sortPublishTreeNode({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: data[0].child,
  }).then((res) => {
    if (res.code === 200) {
      getTreeData();
    }
  });
};

const formatTreeDataSort = (tree, id) => {
  const len = tree ? tree.length : null;
  tree.forEach((node, index) => {
    node.sortOrder = len - index;
    node.groupName = node.tmpGroupName;
    if (typeof node.id === 'string' && node.id.includes('tmp')) {
      node.id = id;
    }
    delete node.tmpGroupName;
    delete node.canEdit;
    // delete node.expand;
    delete node.type;
    if (node.child && node.child.length > 0) {
      formatTreeDataSort(node.child, id);
    }
  });
  return tree;
};

const refreshTreeData = (type, id) => {
  hasEditing.value = false;
  if (type === 'update') {
    getTreeData();
  } else {
    sortPublishTreeData(id);
  }
};

const goPath = () => {
  router.push({ name: 'publishSetting' });
};

const goTemplatePage = () => {
  router.push({
    name: 'publishTemplate',
    query: {
      groupId: currentGroup.value.id,
    },
  });
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      const flag = route.meta.isPublishPlatform;
      if (app.projectInfo?.projectName === 'openEuler' && flag) {
        // openEuler社区跳转至openEuler社区定制版发布平台
        router.push({ name: 'openeulerPublishReview' });
        return;
      }
      getTreeData();
      search();
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.publish-review-container {
  height: 100%;
  width: 100%;
  padding: 20px;
  .nj-flex-center {
    display: flex;
    align-items: center;
  }
  .main {
    height: 100%;
    width: 100%;
    display: flex;
  }
  .left-tree {
    background-color: #ffffff;
    width: 0px;
    height: 100%;
    border-radius: 4px;
    position: relative;
    flex-shrink: 0;
    z-index: 10;
    transition: width 0.2s linear;
    margin-right: 0px;
    &.is-expand {
      width: 260px;
      margin-right: 20px;
    }
    .tree-main {
      position: absolute;
      right: 0;
      top: 0;
      width: 260px;
      height: 100%;
      padding: 12px 18px 12px 12px;
      overflow: auto;
      .tree-header {
        justify-content: space-between;
        margin-bottom: 6px;
        .header-name {
          font-size: 16px;
          font-weight: 700;
        }
        .header-icon {
          min-width: 32px;
          min-height: 32px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          border-radius: 2px;
          padding: 0 8px;
          &:hover {
            background-color: #ebebeb;
          }
        }
      }
      .tree-content {
        position: relative;
        height: calc(100% - 40px);
      }
    }
  }
  .right-content {
    background-color: #ffffff;
    padding: 20px;
    border-radius: 4px;
    width: 100%;
    flex: auto;
    overflow: hidden;
    .right-top {
      justify-content: space-between;
      margin-bottom: 16px;
      .icons {
        padding: 0 8px;
        border-radius: 4px;
        margin-right: 20px;
        &:hover {
          background-color: #ebebeb;
          cursor: pointer;
          .icon-list-view {
            display: none;
          }
          .icon-nav-expand {
            display: inline-block;
          }
        }
        .icon-nav-expand {
          display: none;
        }
        .icon-file-close {
          background-image: url('../../../assets/images/pipeline/devcloud.png');
          background-size: 512px 487px;
          display: inline-block;
          background-position: -175px -412px;
          width: 32px;
          height: 32px;
          transform: scale(0.6);
        }
        .txt {
          display: inline-block;
          font-size: 14px;
          font-weight: 700;
          color: #252b3a;
          line-height: 22px;
          max-width: 240px;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
      .input {
        .el-input {
          margin-left: 12px;
        }
      }
    }
  }
}
.historyListPart {
  .historyItem {
    margin-bottom: 20px;
    padding: 20px;
    box-shadow: 0 5px 20px 0 rgba(73, 113, 255, 0.1);
    border-radius: 12px;
    .part1 {
      display: flex;
      justify-content: space-between;
      margin-bottom: 15px;
      align-items: center;
      .list {
        width: 100%;
        .item {
          display: flex;
          justify-content: flex-start;
          margin-bottom: 16px;
          align-items: center;
          .itemLeft {
            text-align: left;
            width: 60px;
            margin-right: 40px;
            font-size: 14px;
            font-weight: bold;
            color: #999999;
          }
          .txt2 {
            font-size: 14px;
            font-weight: 500;
            border-radius: 13px;
            padding: 3px 10px;
            &.darkBlue {
              color: #5e7ce0;
              background-color: rgba(73, 113, 255, 0.1);
            }
            &.red {
              color: #f06077;
              background-color: rgba(240, 96, 119, 0.1);
            }
            &.lightGreen {
              color: #41cf78;
              background-color: rgba(65, 207, 120, 0.1);
            }
          }
          .itemRight {
            font-size: 14px;
            font-weight: 500;
            color: #000000;
            max-width: calc(100% - 100px);
            line-height: 24px;
            .el-tooltip {
              text-overflow: -o-ellipsis-lastline;
              overflow: hidden;
              text-overflow: ellipsis;
              display: -webkit-box;
              -webkit-line-clamp: 2;
              line-clamp: 2;
              -webkit-box-orient: vertical;
            }
          }
          &:last-child {
            margin-bottom: 0px;
          }
        }
      }
      .icon {
        width: 120px;
      }
    }
    .part2 {
      display: flex;
      justify-content: space-between;
      flex-wrap: nowrap;
      border-top: 1px solid #eef0f1;
      padding-top: 15px;
      .item {
        display: flex;
        min-width: 150px;
        .txt1 {
          font-size: 14px;
          font-weight: bold;
          color: #999999;
          margin: 0 10px 0 6px;
        }
      }
    }
  }
}
</style>
