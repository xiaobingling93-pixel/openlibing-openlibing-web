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
              :currentGroup="currentGroup"
              :treeData="treeData"
              @handleCheckedGroup="handleCheckedGroup"
            ></publishGroupTree>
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
                v-if="canHandle('platform_release_config')"
                type="primary"
                v-uem-record="{ operationModule: '新建发布模板' }"
                @click="addPublishReview"
              >
                新建发布评审
              </el-button>
              <el-button
                v-if="canHandle('platform_release_config')"
                type="primary"
                v-uem-record="{ operationModule: '批量删除发布模板' }"
                @click="deleteTableData(null)"
              >
                批量删除
              </el-button>
              <el-input
                v-model="templateName"
                style="width: 300px"
                class="ml-10"
                :prefix-icon="Search"
                @change="search"
                placeholder="请输入发布模版名称"
                clearable
              >
              </el-input>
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
              评审设置
            </el-button>
          </div>
        </div>
        <div class="right-table">
          <publishTable
            :multiple="true"
            :data-list="tableData"
            :columns="columns"
            :pagination="pagination"
            @handleCellClick="handleCellClick"
            @currentPageChange="currentPageChange"
            @sizeChange="sizeChange"
            @selectionChange="selectionChange"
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
          :treeData="treeConfigData"
          :manageable="true"
          :currentGroup="currentTreeData"
          :hasEditing="hasEditing"
          @handleCheckedGroup="changeCurrentTreeData"
          @treeDataChange="configTreeDataChange"
          @refresh="refreshTreeData"
        ></publishGroupTree>
      </div>
      <div v-else>
        <addReview
          :currentReview="dialogInfo"
          :dialogType="dialogType"
          @refresh="refresh"
          @cancel="closeDialog"
        />
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useAppStore } from '@/stores/app';
import { useRouter, useRoute } from 'vue-router';
import publishGroupTree from './components/publishGroupTree.vue';
import publishTable from './components/publishTable.vue';
import addReview from './addReview.vue';
import configReview from './configReview/configReview.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Search, Setting, Document } from '@element-plus/icons-vue';
import {
  getPublishReviewTreeData,
  getPublishReview,
  sortPublishTreeNode,
  deletePublishReview,
} from '@/api/api';
import useRouterActive from '@/hooks/routerActive.js';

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
const columns = ref([
  {
    label: '产品名称',
    prop: 'productName',
    fnName: 'goDetail',
    operationModule: '查看发布评审详情',
  },
  {
    label: '版本号',
    prop: 'version',
  },
  {
    label: '发布模版名称',
    prop: 'templateName',
  },
  { label: '创建时间', prop: 'createTime', type: 'date' },
  {
    label: '操作',
    prop: 'operation',
    width: '200',
    icons: [
      {
        label: '修改',
        icon: 'iconfont icon-shezhi',
        fnName: 'handleUpdate',
        auth: 'platform_release_config',
        type: 'icon',
        operationModule: '修改发布评审',
      },
      {
        label: '删除',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        auth: 'platform_release_config',
        type: 'icon',
        operationModule: '删除发布评审',
      },
    ],
  },
]);
const tableData = ref([]);
const selectedTableData = ref([]);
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
    .catch((err) => {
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
    node.expand = node.child && node.child.length;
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

const selectionChange = (val) => {
  selectedTableData.value = val;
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
          const { releaseReviewVo } = item;
          const { runNumber, repoName, creatorName, createTime } =
            releaseReviewVo || {};
          item.lastExecution = releaseReviewVo
            ? [`# ${runNumber} ${repoName}`, `${creatorName}`]
            : null;
          item.createTime = createTime;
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
    const { templateName, releaseReviewVo } = row;
    const { id, runNumber, repoName, targetBranch } = releaseReviewVo || {};
    const query = {
      templateId: row.id,
      reviewId: id,
      templateName,
      runNumber,
      repoName,
      targetBranch,
    };
    router.push({
      name:
        prop === 'lastExecution'
          ? 'publishReviewDetail'
          : 'publishReviewHistory',
      query: { query: encodeURIComponent(JSON.stringify(query)) },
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
  if (!data && !selectedTableData.value.length) {
    ElMessage({
      type: 'warning',
      message: '请选择数据',
    });
    return;
  }
  ElMessageBox.confirm('是否确定删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      const ids = data
        ? [data.id]
        : selectedTableData.value.map((item) => item.id);
      deletePublishReview({
        params: {
          projectId: app.projectInfo?.projectId,
        },
        data: ids,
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

const refresh = (data) => {
  search();
  showDialog.value = false;
  const { templateName, releaseReviewVo } = data;
  const { id, runNumber, repoName, targetBranch } = releaseReviewVo || {};
  const query = {
    templateId: data.id,
    reviewId: id,
    templateName,
    runNumber,
    repoName,
    targetBranch,
  };
  console.log('query', query)
  // router.push({
  //   name: 'publishReviewDetail',
  //   query: { query: encodeURIComponent(JSON.stringify(query)) },
  // })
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
      if (operation === 'add') {
        tmp = handleAddNode(tmp, addNode);
        currentTreeData.value = addNode;
      } else if (operation === 'cancel') {
        if (!data.tmpGroupName && node.id.includes('tmp')) {
          tree.splice(i, 1);
          return;
        }
      } else if (operation === 'move') {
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
  if (type !== 'update') {
    sortPublishTreeData(id);
  } else {
    getTreeData();
  }
};

const goPath = () => {
  router.push({ name: 'publishSetting' });
};

const goTemplatePage = () => {
  router.push({
    name: 'publishTemplate',
    query: {
      groupId: currentGroup.value.id
    }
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
      // search();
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
</style>
