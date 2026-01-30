<template>
  <div class="review-item-container">
    <div class="query-list">
      <div class="btns">
        <el-button
          type="primary"
          @click="openDialog('add')"
          v-uem-record="{ operationModule: '新建评审项' }"
        >
          新建
        </el-button>
        <el-button
          type="primary"
          @click="confirmDelete(null)"
          v-uem-record="{ operationModule: '批量删除评审项' }"
        >
          批量删除
        </el-button>
      </div>
      <div class="query-item">
        <el-input
          v-model="keyword"
          placeholder="请输入关键字搜索"
          clearable
          @change="search"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>
    </div>
    <div class="publish-table">
      <publishTable
        :data-list="tableData"
        :columns="columns"
        :pagination="pagination"
        :multiple="true"
        @currentPageChange="currentPageChange"
        @sizeChange="sizeChange"
        @handleCellClick="handleCellClick"
        @selectionChange="selectionChange"
      />
    </div>
    <el-dialog
      :title="dialogType === 'add' ? '新建评审项' : '修改评审项'"
      v-model="showDialog"
      destroy-on-close
      :append-to-body="false"
      width="600px"
      :close-on-click-modal="false"
      class="dialog-common"
    >
      <el-form
        :model="dialogFormInfor"
        label-width="auto"
        :rules="formRules"
        label-position="top"
        ref="reviewItemForm"
        class="form-common"
      >
        <el-form-item label="评审内容" prop="itemContent" class="row">
          <el-input
            v-model="dialogFormInfor.itemContent"
            placeholder="请输入评审内容"
            type="textarea"
            :rows="6"
            maxlength="500"
            show-word-limit
          >
          </el-input>
        </el-form-item>
      </el-form>
      <div class="dialog-btns">
        <el-button
          type="primary"
          v-uem-record="{ operationModule: '新建/修改评审项' }"
          @click="saveInfo"
        >
          确定
        </el-button>
        <el-button
          type=""
          class="cancel"
          v-uem-record="{ operationModule: '取消新建/修改评审项' }"
          @click="cancel"
        >
          取消
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, reactive, toRefs } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAppStore } from '@/stores/app';
const router = useRouter();
const route = useRoute();
const app = useAppStore();
const props = defineProps(['currentField']);
const { currentField } = toRefs(props);
import publishTable from '../publishReview/components/publishTable.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import {
  getPublishReviewItem,
  addPublishReviewItem,
  updatePublishReviewItem,
  deletePublishReviewItem,
} from '@/api/api';
import useRouterActive from '@/hooks/routerActive.js';
import { Search } from '@element-plus/icons-vue';

const active = useRouterActive();
const columns = ref([
  { label: '评审内容', prop: 'itemContent' },
  { label: '创建人', prop: 'creatorName' },
  { label: '创建时间', prop: 'createTime', type: 'date' },
  {
    label: '操作',
    prop: 'operation',
    width: '200',
    icons: [
      {
        label: '编辑',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEdit',
        type: 'icon',
        operationModule: '编辑评审项',
      },
      {
        label: '删除',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        type: 'icon',
        operationModule: '删除评审项',
      },
    ],
  },
]);
const keyword = ref('');
const tableData = ref();
const selectedTableData = ref([]);
const dialogFormInfor = ref({
  id: '',
  itemContent: '',
});
const dialogType = ref('');
const showDialog = ref(false);
const reviewItemForm = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  itemContent: [{ required: true, message: '请输入', trigger: 'blur' }],
});

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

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
  getPublishReviewItem(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        pageNum,
        pageSize,
        itemContent: keyword.value,
        fieldId: currentField.value.id,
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

const selectionChange = (val) => {
  selectedTableData.value = val;
};

const openDialog = (type, value) => {
  dialogType.value = type;
  showDialog.value = true;
  dialogFormInfor.value = { ...value } || {};
};

const confirmDelete = (data) => {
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
      deletePublishReviewItem({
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

const handleCellClick = (fnName, { prop, data }) => {
  const func = functionsMap[fnName];
  if (typeof func === 'function') {
    func(prop, data);
  }
};

const functionsMap = {
  handleEdit: (prop, data) => {
    openDialog('update', data);
  },
  handleDelete: (prop, data) => {
    confirmDelete(data);
  },
};

const saveInfo = () => {
  if (!reviewItemForm.value) {
    return;
  }
  reviewItemForm.value.validate((valid) => {
    if (valid) {
      if (dialogType.value === 'add') {
        addField();
      } else {
        updateField();
      }
    }
  });
};

const addField = () => {
  addPublishReviewItem({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: {
      itemContent: dialogFormInfor.value.itemContent,
      fieldId: currentField.value.id,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '添加成功',
      });
      showDialog.value = false;
      search();
    }
  });
};

const updateField = () => {
  const { itemContent, id } = dialogFormInfor.value;
  updatePublishReviewItem({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: {
      id,
      itemContent,
      fieldId: currentField.value.id,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '修改成功',
      });
      showDialog.value = false;
      search();
    }
  });
};

const cancel = () => {
  showDialog.value = false;
  dialogFormInfor.value = {
    id: '',
    itemContent: '',
  };
};

watch(
  () => currentField,
  () => {
    if (currentField.value?.id) {
      search();
    }
  },
  {
    immediate: true,
    deep: true,
  },
);
</script>

<style lang="less" scoped>
.review-item-container {
  .query-list {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 12px;
    .query-item {
      display: flex;
      align-items: center;
      width: 400px;
      text-align: right;
    }
    .btns {
      margin-right: 12px;
      .el-button {
        width: 88px;
      }
    }
  }
}
</style>
