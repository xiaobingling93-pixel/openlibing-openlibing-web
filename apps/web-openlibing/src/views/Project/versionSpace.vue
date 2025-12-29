<template>
  <el-row>
    <el-col :span="13">
      <div class="left">
        <div class="top">
          <!--          <el-input placeholder="请输入项目名称，暂不支持" :suffix-icon="Search"></el-input>-->
          <el-select
            v-model="searchValue"
            filterable
            remote
            reserve-keyword
            remote-show-suffix
            placeholder="请输入项目名称"
            :remote-method="goSearch"
            :loading="searchLoading"
            @change="searchChange"
          >
            <el-option
              v-for="item in searchList"
              :key="item.projectId"
              :label="item.projectName + '(' + item.productName + ')'"
              :value="item.projectId"
            />
          </el-select>
          <el-button
            v-if="canHandle('project_manage:add')"
            type="primary"
            style="margin-left: 20px"
            :icon="Plus"
            v-uem-record="{ operationModule: '新建项目' }"
            @click="createProject"
            >新建项目</el-button
          >
        </div>
        <div class="all-tree">
          <ProjectTree :tree-data="treeData" :tree-depth="0"></ProjectTree>
        </div>
      </div>
    </el-col>
    <el-col :span="11" class="right-block">
      <div class="selectTip-box">
        <div class="block-title">最近访问项目</div>
        <div
          v-for="(item, index) in lastSelectProject"
          :key="index"
          class="select-item"
          @click="choseProject(item)"
          v-uem-record="{ operationModule: item.projectName }"
        >
          {{ item.projectName }}
        </div>
      </div>
    </el-col>
  </el-row>
  <el-dialog
    title="新增项目"
    v-model="showDialog"
    destroy-on-close
    append-to-body
    style="width: 1080px"
  >
    <projectAddEditForm
      type="create"
      @closeDialog="closeDialog"
    ></projectAddEditForm>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { Plus, Minus, Edit, Search } from '@element-plus/icons-vue';
import {
  getProjectSelectMemory,
  addProjectSelectMemory,
  searchProject,
  getProjectSelectByUser,
} from '@/api/api';
import { useAppStore } from '@/stores/app';
import ProjectTree from './projectTree.vue';
import projectAddEditForm from './projectAddEditForm';

const searchValue = ref('');
const searchList = ref([]);
const projectInfo = useAppStore();
const emits = defineEmits(['closeVersion']);
const treeData = ref([]);
const searchLoading = ref(false);

const searchChange = (value) => {
  addProjectSelectMemory(
    {
      data: {
        scene: 'project',
        projectId: searchValue.value,
      },
    },
    { enabledErrorMsg: false },
  );
  projectInfo.setProjectInfo(
    searchList.value.find((i) => i.projectId === searchValue.value),
  );

  searchValue.value = '';
  searchList.value = [];

  emits('closeVersion');
};

const goSearch = async (query) => {
  if (!query) {
    searchList.value = [];

    return;
  }

  searchLoading.value = true;

  try {
    const res = await searchProject(
      {
        params: {
          projectName: query,
          pageNum: 1,
          pageSize: 50,
        },
      },
      { canCancel: true, enabledErrorMsg: true },
    );

    searchList.value = res?.data?.list || [];
  } catch (e) {
    console.log(e);
  } finally {
    searchLoading.value = false;
  }
};

const findTreeNodeData = (node, projectId, parentNode = null) => {
  node.expand = false;
  if (node.projectId === projectId) {
    let currentNode = parentNode;
    while (currentNode) {
      currentNode.expand = !node.expand;
      currentNode = currentNode.parentNode;
    }
    return true;
  }

  let list = [];
  if (node.projectInfos && node.projectInfos.length) {
    list = node.projectInfos;
  } else if (node.childExist === '1' && node.children && node.children.length) {
    list = node.children;
  }
  if (list && list.length) {
    for (let child of list) {
      child.parentNode = node;
      if (findTreeNodeData(child, projectId, node)) {
        return true;
      }
    }
  }

  return false;
}

const formatTreeData = (treeData) => {
  const projectId = projectInfo.projectInfo?.projectId || '';
  if(projectId) {
    for (let rootNode of treeData) {
      if (findTreeNodeData(rootNode, projectId)) {
        break;
      }
    }
  } else {
    treeData[0].expand = true;
  }
}

const getTreeData = () => {
  getProjectSelectByUser().then((res) => {
    formatTreeData(res.data);
    treeData.value = res.data;
  });
};

const lastSelectProject = ref([]);

const getLastSelectList = () => {
  getProjectSelectMemory(
    {
      params: {
        scene: 'project',
      },
    },
    { enabledErrorMsg: false },
  ).then((res) => {
    lastSelectProject.value = res.data;
  });
};

const choseProject = (project) => {
  addProjectSelectMemory(
    {
      data: {
        scene: 'project',
        projectId: project.projectId,
      },
    },
    { enabledErrorMsg: false },
  );
  projectInfo.setProjectInfo(project);
};

const showDialog = ref(false);

// 新建项目
const createProject = () => {
  showDialog.value = true;
};

const closeDialog = (flag) => {
  showDialog.value = false;
  if (flag) {
    emits('closeVersion');
  }
};

onMounted(() => {
  getTreeData();
  getLastSelectList();
});
</script>

<style lang="less" scoped>
.top {
  display: flex;
  justify-content: space-between;
}

.groupList {
  ::v-deep .el-tree-node {
    .el-tree-node__expand-icon {
      display: none;
    }
  }
}

.tab-wrap {
  position: relative;
}

.right-block {
  padding: 0 0 0 20px;
  border-left: 2px solid #dfe5ef;

  .selectTip-box {
    min-height: 202px;

    .lastSelect-tip {
      padding: 6px 0;
      font-size: 12px;
    }
  }
}

.left {
  flex: 1;
  width: 95%;
}

.right {
  width: 100px;
}
.select-item {
  display: inline-block;
  background: #f6f6f8;
  padding: 5px 8px;
  border-radius: 8px;
  margin-right: 15px;
  cursor: pointer;
  margin-bottom: 12px;
}
.block-title {
  margin-bottom: 10px;
  line-height: 32px;
}
.all-tree {
  height: 418px;
  overflow: auto;
  margin-top: 20px;
}
</style>
