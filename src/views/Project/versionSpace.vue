<template>
  <el-row>
    <el-col :span="13">
      <div class="left">
        <div class="top">
          <el-input placeholder="请输入项目名称，暂不支持" :suffix-icon="Search"></el-input>
          <el-button type="primary" style="margin-left: 20px;" :icon="Plus" @click="createProject">新建项目</el-button>
        </div>
       <div class="all-tree">
         <ProjectTree :treeData="treeData"></ProjectTree>
       </div>
      </div>
    </el-col>
    <el-col :span="11" class="right-block">
      <div class="selectTip-box">
        <div class="block-title">最近访问版本</div>
        <div v-for="(item, index) in lastSelectProject" :key="index" class="select-item" @click="choseProject(item)">
          {{ item.projectName }}
        </div>
      </div>
    </el-col>
  </el-row>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import {
  Plus,
  Minus,
  Edit,
  Search
} from '@element-plus/icons-vue';
import ProjectTree from "./projectTree.vue";
import { getProjectSelectMemory, getProjectSelect, addProjectSelectMemory } from '@/api/api';
import { useAppStore } from "@/stores/app";
import { useRouter } from 'vue-router';

const emits = defineEmits(['closeVersion']);
const  projectInfo = useAppStore();
const lastSelectProject = ref([]);
const router = useRouter();
onMounted(() => {
  getTreeData();
  getLastSelectList();
})
const getLastSelectList = (() => {
  getProjectSelectMemory({
    params: {
      scene: 'project'
    }
  }).then(res => {
    console.log(res);
    lastSelectProject.value = res.data
  })
})
const getTreeData = (() => {
  getProjectSelect({data: {}}).then(res => {
    treeData.value = res.data
  })
})
const treeData = ref([]);

const choseProject = (project => {
  addProjectSelectMemory({
    data: {
      scene: 'project',
      projectId: project.projectId
    }
  })
  projectInfo.setProjectInfo(project);
})

const createProject = (() => {
  router.push({ name: 'project' });
  emits('closeVersion');
;})
</script>

<style lang="less" scoped>
.dropDownPanel {
  .el-cascader-panel .el-cascader-menu .el-radio {
    position: absolute;
    width: 100%;
    opacity: 0;

    .el-radio__input {
      opacity: 0;
    }

    .el-radio__input.is-checked {
      opacity: 0;
    }
  }
}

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
.select-item{
  display: inline-block;
  background: #f6f6f8;
  padding: 5px 8px;
  border-radius: 8px;
  margin-right: 15px;
  cursor: pointer;
}
.block-title {
  margin-bottom: 10px;
  line-height: 32px;
}
.all-tree {
  height: 418px;
  overflow: auto;
}
</style>