<template>
  <div class="gitCode-md">
    <div class="gitCode-container">
      <div class="gitCode-area">
        <div class="gitCode-area-left">
          <el-input
            v-model="searchQuery"
            placeholder="请输入关键词搜索"
            clearable
            @change="getTableData"
            style="width: 300px"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
        <div class="gitCode-area-right">
          <span class="width-10"></span>
          <div class="header-option" @click="openDialog('batch-agree')">
            <el-icon size="16">
              <DocumentChecked />
            </el-icon>
            批量同意
          </div>
          <div class="header-option" @click="openDialog('batch-reject')">
            <el-icon size="16">
              <DocumentDelete />
            </el-icon>
            批量驳回
          </div>
        </div>
      </div>
      <div class="gitCode-table">
        <el-table
          :header-cell-style="{
            background: '#f4f6fa',
            height: '40px',
            borderBottom: '1px solid #f0f0f0',
            fontSize: '12px',
            lineHeight: '20px',
          }"
          :row-style="{ height: '40px' }"
          max-height="calc(100vh - 280px)"
          :data="filterTableData"
          @selection-change="handleSelectionChange"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column type="selection" width="40" align="center" />
          <el-table-column
            v-for="column in columns"
            :key="column.prop"
            :prop="column.prop"
            :label="column.label"
            :width="column.width"
            :fixed="column.fixed"
            :filters="column.filters"
            :filter-method="column.filters ? filterHandler : undefined"
          >
            <template #default="scope">
              <template v-if="column.prop === 'scanType'">
                <el-tag
                  v-if="scope.row[column.prop]"
                  :type="changeTypeMap[scope.row[column.prop]]?.color || 'info'"
                  effect="plain"
                >
                  {{ changeTypeMap[scope.row[column.prop]]?.label || '-' }}
                </el-tag>
                <span v-else>-</span>
              </template>
              <!-- <template v-else-if="column.prop === 'parameters'">
                <span
                  v-html="
                    hljs.highlight(scope.row[column.prop], { language: 'json' })
                      .value
                  "
                ></span>
              </template> -->
              <template v-else-if="column.prop === 'operation'">
                <div
                  class="header-option"
                  @click="openDialog('agree', scope.row)"
                >
                  <el-icon size="16">
                    <DocumentChecked />
                  </el-icon>
                  同意
                </div>
                <div
                  class="header-option"
                  @click="openDialog('reject', scope.row)"
                >
                  <el-icon size="16">
                    <DocumentDelete />
                  </el-icon>
                  驳回
                </div>
              </template>
              <span v-else>{{ scope.row[column.prop] || '-' }}</span>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          class="gitCode-pager"
          v-model:current-page="pageNo"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 40, 50]"
          layout="sizes,total,prev,pager,next"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      custom-class="gitCode-dialog"
      center
    >
      <el-form :model="formData" label-width="80px">
        <el-form-item label="评审意见">
          <el-input
            type="textarea"
            v-model="formData.comments"
            placeholder="请输入评审意见"
            rows="4"
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="submitDialog" small
            >确 定</el-button
          >
          <el-button @click="handleClose" small>取 消</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, ref, nextTick, watch } from 'vue';
import {
  Search,
  DocumentChecked,
  DocumentDelete,
} from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import {
  postInterfaceScanList,
  postInterfaceOpinion,
  getMaintainers,
} from '@/api/api';
import { useRoute } from 'vue-router';
import { useAppStore } from '@/stores/app';
import Empty from '@/components/Empty.vue';
// import hljs from 'highlight.js';

const route = useRoute();

const app = useAppStore();
const createBy = app.user?.gitcodeName?.[0];

const changeOptions = ref([
  { value: 'add', text: '增加' },
  { value: 'delete', text: '删除' },
  { value: 'modify', text: '修改' },
]);
const changeTypeMap: any = {
  add: {
    color: 'success',
    label: '增加',
  },
  delete: {
    color: 'danger',
    label: '删除',
  },
  modify: {
    color: 'warning',
    label: '修改',
  },
};
const typeOptions = ref([
  { value: 'GET', text: 'GET' },
  { value: 'POST', text: 'POST' },
  { value: 'PUT', text: 'PUT' },
  { value: 'DELETE', text: 'DELETE' },
]);
const columns = ref([
  { prop: 'gitUrl', label: '代码仓' },
  { prop: 'name', label: '接口名称' },
  { prop: 'filePath', label: '接口路径' },
  { prop: 'type', label: '接口类型', filters: typeOptions.value, width: 100 },
  { prop: 'parameters', label: '接口入参' },
  { prop: 'returnType', label: '接口返回类型' },
  { prop: 'fileName', label: '文件名称' },
  { prop: 'scanType', label: '变更类型', filters: changeOptions.value },
  { prop: 'lineNumber', label: '行号', width: 80 },
  { prop: 'operation', label: '操作', fixed: 'right', width: 160 },
]);
const codeEditor = ref(null);

const pageNo = ref(1);
const pageSize = ref(10);
const total = ref(0);
const tableData = ref([]);

const searchQuery = ref('');
const multipleSelection = ref([]);

const dialogVisible = ref(false);
const dialogTitle = ref('');
const formData = ref({ comments: '' });

const actionType = ref('');
const currentRow = ref(null);

const maintainers = ref([]);

const filterTableData = computed(() => {
  if (!searchQuery.value) {
    return tableData.value;
  }
  return tableData.value.filter((item: any) => {
    const query = searchQuery.value.toLowerCase();
    return (
      item.gitUrl?.toLowerCase().includes(query) ||
      item.name?.toLowerCase().includes(query) ||
      item.filePath?.toLowerCase().includes(query) ||
      item.parameters?.toLowerCase().includes(query) ||
      item.returnType?.toLowerCase().includes(query) ||
      item.fileName?.toLowerCase().includes(query) ||
      item.lineNumber?.toLowerCase().includes(query)
    );
  });
});

watch(
  () => app.projectInfo,
  async () => {
    if (app.projectInfo?.projectId) {
      getRoles();
      getTableData();
    }
  },
  {
    immediate: true,
    deep: true,
  },
);

onMounted(() => {
  if (app.projectInfo?.projectId) {
    getRoles();
    getTableData();
  }
});

const getRoles = () => {
  try {
    getMaintainers({
      data: {
        projectName: app.projectInfo.projectName,
      },
    }).then((res) => {
      maintainers.value = res?.map(item => item.gitcodeId) || [];
      if (res) {
        // maintainers.value = res.data?.map(item => item.gitcodeId) || [];
      } else {
      }
    });
  } catch (error) {}
};

const filterHandler = (value: string, row: any, column: any) => {
  const property = column.property;
  return row[property] === value;
};
const handleSelectionChange = (selection: any[]) => {
  multipleSelection.value = selection;
};

const getTableData = () => {
  // 这里可以添加实际的数据获取逻辑
  const { taskName, taskNumber } = route.query;
  const { projectName } = app.projectInfo;
  try {
    postInterfaceScanList({
      data: {
        taskName,
        taskNumber,
        projectName,
        pageNo: pageNo.value,
        pageSize: pageSize.value,
      },
    }).then((res) => {
      if (res) {
        tableData.value = res.data || [];
        total.value = res.page?.totalCount || 0;
      } else {
      }
    });
  } catch (error) {}
};

const handleSizeChange = (val: number) => {
  pageNo.value = 1;
  pageSize.value = val;
  getTableData();
};

const handleCurrentChange = (val: number) => {
  pageNo.value = val;
  getTableData();
};

const openDialog = (action: string, row?: any) => {
  if (maintainers.value.length && !maintainers.value.includes(createBy)) {
    ElMessage.warning('您暂无权限进行该操作');
    return;
  }
  actionType.value = action;
  currentRow.value = row || null;

  if (action === 'agree') {
    dialogTitle.value = '同意接口' + row.name;
  } else if (action === 'reject') {
    dialogTitle.value = '驳回接口' + row.name;
  } else if (action === 'batch-agree') {
    if (!multipleSelection.value.length) {
      ElMessage.warning('请选择至少一条数据进行操作');
      return;
    }
    dialogTitle.value = '批量同意接口';
  } else if (action === 'batch-reject') {
    if (!multipleSelection.value.length) {
      ElMessage.warning('请选择至少一条数据进行操作');
      return;
    }
    dialogTitle.value = '批量驳回接口';
  }
  formData.value.comments = '';
  dialogVisible.value = true;
};

const handleClose = () => {
  dialogVisible.value = false;
};

const submitDialog = () => {
  const data = initParams();

  postInterfaceOpinion({
    params: { status: actionType.value.includes('agree') ? true : false },
    data,
  })
    .then((res) => {
      if (res && res.code === 200) {
        ElMessage.success('操作成功');
        getTableData();
      } else {
        ElMessage.error(res.message || '操作失败');
      }
    })
    .catch(() => {
      ElMessage.error('操作异常');
    });
  dialogVisible.value = false;
};

const initParams = () => {
  const row: any = actionType.value.includes('batch')
    ? multipleSelection.value
    : [currentRow.value];

  const data = row.map((item: any) => ({
    signatureId: item.signatureId,
    opinion: formData.value.comments,
    interfaces: JSON.stringify(item),
    createBy,
  }));

  return data;
};
</script>
<style lang="scss" scoped>
.gitCode-md {
  height: 100%;
  padding: 20px;
  .gitCode-container {
    padding: 20px;
    background-color: #ffffff;
    height: 100%;
    border-radius: 6px;
  }
  :deep(.el-form-item) {
    margin-bottom: 0;
  }
  :deep(.cm-container) {
    min-height: 30px;
  }
}

.gitCode-area {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  .el-button {
    --el-button-bg-color: #006be6;
    --el-button-font-weight: normal;
  }
}

.gitCode-table {
  margin-top: 20px;
}

.gitCode-pager {
  margin-top: 12px;
}

.width-10 {
  width: 10px;
  display: inline-block;
}

.ml5 {
  margin-left: 5px;
}

.header-option {
  margin-right: 16px;
  height: 32px;
  align-items: center;
  cursor: pointer;
  color: #000;
  align-items: center;
  display: inline-flex;
  i {
    margin-right: 4px;
  }
}
</style>
<style lang="scss">
.el-dialog[custom-class='gitCode-dialog'] .el-dialog__header {
  text-align: left;
}
</style>
