<script setup>
import { computed, onBeforeMount, ref } from 'vue';

import { getUserRole, getUserRoleSelectAxios } from '@/api/api';

const tableData = ref([]);
const page = ref(initData());
const topFormData = ref({
  userRole: '',
  space: '',
});
const userRoleList = ref([]);
const spaceData = ref([]);
const selectedSpace = ref({});

function initParams() {
  return {
    pageNum: page.value.page,
    pageSize: page.value.pageSize,
    userRole: topFormData.value.userRole,
  };
}

async function getAccountList() {
  let params = initParams();
  if (selectedSpace.value?.type) {
    switch (selectedSpace.value?.type) {
      case 'productline':
        params.productlineId = selectedSpace.value?.id;
        break;
      case 'product':
        params.productId = selectedSpace.value?.id;
        break;
      case 'project':
        params.projectId = selectedSpace.value?.id;
        break;
      case 'repo':
        params.repoId = selectedSpace.value?.id;
        break;
      default:
        break;
    }
  }
  const res = await getUserRole({
    data: params,
  });

  tableData.value = res?.data?.list || [];
  page.value.total = res?.data?.total || 0;
}

function initData() {
  return {
    page: 1,
    total: 0,
    pageSize: 10,
  };
}

function handleCurrentChange(val) {
  page.value.page = val;
  getAccountList();
}

function handleSizeChange(val) {
  page.value.pageSize = val;
  page.value.page = 1;
  getAccountList();
}

function handleSearch() {
  page.value.page = 1;
  getAccountList();
}

function getUserRoleSelect() {
  getUserRoleSelectAxios().then((res) => {
    if (res.code === 200) {
      userRoleList.value = res.data?.role || [];
      spaceData.value = res.data?.space || [];
    }
  });
}

function convertToTreeData(spaceData) {
  return spaceData.map((product) => {
    const productNode = {
      id: product.productId,
      label: product.productName,
      value: `${product.productName}=${product.productId}`,
      type: 'product',
      data: product,
    };

    if (product.projects && product.projects.length > 0) {
      productNode.children = product.projects.map((project) => {
        const projectNode = {
          id: project.projectId,
          label: project.projectName,
          value: `${project.projectName}=${project.projectId}`,
          type: 'project',
          data: project,
        };

        if (project.repos && project.repos.length > 0) {
          projectNode.children = project.repos.map((repo) => ({
            id: repo.repoId,
            label: repo.repoName,
            value: `${repo.repoName}=${repo.repoId}`,
            type: 'repo',
            data: repo,
          }));
        }

        return projectNode;
      });
    }

    return productNode;
  });
}

const spaceTreeData = computed(() => {
  return convertToTreeData(spaceData.value);
});

function handleNodeClick(data) {
  selectedSpace.value = data || {};
  page.value.page = 1;
  getAccountList();
}

onBeforeMount(() => {
  getUserRoleSelect();
  getAccountList();
});
</script>

<template>
  <div class="personal-info">
    <div class="ow-container">
      <div class="title">账号角色</div>
      <el-form ref="topFormRef" :model="topFormData" inline>
        <el-form-item label="角色" prop="userRole">
          <el-select
            size="default"
            v-model="topFormData.userRole"
            clearable
            style="width: 200px"
            @change="handleSearch"
          >
            <el-option
              v-for="(value, key) in userRoleList"
              :value="key"
              :label="value"
              :key="key"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="空间" prop="space">
          <el-tree-select
            :data="spaceTreeData"
            v-model="topFormData.space"
            :render-after-expand="false"
            check-strictly
            style="width: 300px"
            clearable
            @clear="handleNodeClick"
            @node-click="handleNodeClick"
          >
            <template #default="{ node, data }">
              <div :title="data.label">{{ data.label }}</div>
            </template>
          </el-tree-select>
        </el-form-item>
      </el-form>
      <el-table
        border
        :data="tableData"
        max-height="calc(100vh - 210px)"
        class="table-common"
      >
        <el-table-column type="index" label="序号" width="80" />
        <el-table-column prop="roleName" label="角色" />
        <el-table-column prop="productName" label="组织" />
        <el-table-column prop="projectName" label="项目" />
        <el-table-column prop="repoName" label="仓库" />
        <el-table-column prop="createTime" label="创建时间" />
      </el-table>
      <div v-if="page.total > 0" class="pagination-common">
        <el-pagination
          v-model:current-page="page.page"
          v-model:page-size="page.pageSize"
          :page-sizes="[10, 20, 30, 40]"
          layout="sizes, total, prev, pager, next"
          :total="page.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.personal-info {
  padding: 20px;
  height: 100%;
  .ow-container {
    background-color: #ffffff;
    padding: 20px;
    height: 100%;
    overflow: auto;
  }
  .title {
    font-size: 16px;
    color: #191919;
    font-weight: 500;
    margin-bottom: 12px;
  }
  h4 {
    margin: 20px 0;
  }

  .account-list {
    display: flex;

    & > div {
      text-align: center;
      padding: 0 20px;
      cursor: pointer;

      &:hover {
        span {
          color: #5e7ce0;
        }
      }

      img {
        width: 30px;
      }
    }
  }
}
</style>
