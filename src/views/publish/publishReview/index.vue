<template>
  <div class="publish-review-container">
    <div class="main">
      <div class="left-tree" :class="{ 'is-expand': showTree }">
        <div class="tree-main">
          <div class="tree-header flex-center">
            <span class="header-name">分组</span>
            <span
              class="header-icon"
              @click="handleShowTree"
            >
              <i class="icon-nav-collapse"></i>
            </span>
          </div>
          <div class="tree-content">
            <publishGroupTree
              :currentReview="currentReview"
              :treeData="treeData"
              @choseReview="choseReview"
            ></publishGroupTree>
          </div>
        </div>
      </div>
      <div class="right-content">
        <div class="right-top flex-center">
          <div
            :style="{ visibility: showTree ? 'hidden' : 'visible' }"
            class="icons flex-center"
            @click="handleShowTree"
          >
            <i class="icon-list-view"></i>
            <i class="icon-nav-expand"></i>
            <div class="label flex-center">
              <i class="icon-file-close"></i>
              <div class="txt" :title="currentReview.name">
                {{ currentReview.groupName }}
              </div>
            </div>
          </div>
          <div class="input">
            <label>发布模版名称:</label>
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
        <div class="right-table">
          <publishTable 
            :data-list="tableData"
            :columns="columns"
            :pagination="pagination"
            @goDetail="goDetail"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useAppStore } from '@/stores/app';
import { useRouter } from 'vue-router';
import publishGroupTree from './components/publishGroupTree.vue';
import publishTable from './components/publishTable.vue';
import {
  Search
} from '@element-plus/icons-vue';
import {
  getPublishReviewTreeData,
  getPublishReviewTableData
} from '@/api/api';

const app = useAppStore();
const router = useRouter();
const showTree = ref(true);
const currentReview = ref({
  "id": 6,
  "projectId": 100141,
  "groupName": "测试1",
  "parentId": 0,
  "child": []
});
const treeData = ref([
  {
    "id": 6,
    "projectId": 100141,
    "groupName": "测试1",
    "parentId": 0,
    "child": []
  }
])
const columns = ref([
  { label: '发布模版名称', prop: 'templateName', fnName: 'goDetail' },
  { label: '最近一次执行', prop: 'obsBucketName', fnName: 'goDetail' },
  { label: '最后一次执行时间', prop: 'lastestTime' },
]);
const tableData = ref([
  {
    "id": 4,
    "projectId": 100141,
    "groupId": 4,
    "templateName": "PublishOpensource",
    "obsBucketName": "codearts-repo",
  },
]);
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const templateName = ref('');

const handleShowTree = () => {
  showTree.value = !showTree.value
};
const getTreeData = () => {
  getPublishReviewTreeData(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      }
    },
  ).then(res => {
    const { code, data } = res;
    if(code === 200) {
      treeData.value = data || [];
    }
  });
};
const choseReview = (data) => {
  currentReview.value = data;
  search();
};

const search = () => {
  pagination.value.pageNum = 1;
  getTableData();
};

const getTableData = () => {
  const { pageNum, pageSize } = pagination.value;
  getPublishReviewTableData(
    {
      params: {
        projectId: currentReview.value.projectId,
      },
      data: {
        pageNum,
        pageSize,
        templateName: templateName.value
      }
    },
    {},
  ).then(res => {
    const { code, data } = res;
    if(code === 200) {
      const { list, total } = data;
      tableData.value = list || [];
      pagination.value.total = total || 0;
    } else {
      tableData.value = [];
      pagination.value.total = 0;
    }
  }).catch(() => {
    tableData.value = [];
    pagination.value.total = 0;
  });
};

const goDetail = (prop, row) => {
  router.push({
    name: 'publishReviewDetail',
    query: {
      id: row.id,
      type: prop === 'lastestOperation' ? 'detail' : 'history'
    }
  })
};
// watch(
//   () => app.projectInfo,
//   () => {
//     if (app.projectInfo?.projectId) {
//       getTreeData();
//       search();
//     }
//   },
//   {
//     immediate: true,
//   },
// );

</script>

<style lang="less" scoped>
.publish-review-container{
  height: 100%;
  width: 100%;
  padding: 16px;
  .flex-center {
    display: flex;
    align-items: center;
  }
  .main{
    height: 100%;
    width: 100%;
    display: flex;
  }
  .left-tree{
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
      padding: 12px;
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
  .right-content{
    background-color: #ffffff;
    padding: 20px;
    border-radius: 4px;
    width: 100%;
    flex: auto;
    overflow: hidden;
    .right-top{
      justify-content: space-between;
      margin-bottom: 16px;
      .icons {
        padding: 0 8px;
        border-radius: 4px;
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
      .input{
        .el-input{
          margin-left: 12px;
        }
      }
    }
  }
}
</style>