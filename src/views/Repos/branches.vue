<template>
  <div style="padding: 20px; width: 100%; height: 100%; background-color: #fff">
    <el-button
      v-if="canHandle('repo_branch_manage:add')"
      style="float: right; margin-bottom: 12px"
      :icon="Plus"
      @click="openDialog('create')"
      type="primary"
    >
      创建分支
    </el-button>
    <el-table :data="tableData" stripe border>
      <el-table-column label="分支名称" prop="branchName"></el-table-column>
      <el-table-column label="创建人" prop="createBy"></el-table-column>
      <el-table-column label="创建时间" prop="createTime"></el-table-column>
      <el-table-column label="更新人" prop="modify">
        <template #default="scope">{{ scope.row.updateBy || '--' }}</template>
      </el-table-column>
      <el-table-column label="更新时间" prop="modifyTime">
        <template #default="scope">{{ scope.row.modifyTime || '--' }}</template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button
            :disabled="!canHandle('repo_branch_manage:edit')"
            @click="openDialog('edit', scope.row)"
            :icon="Edit"
            v-uem-record="{ operationModule: '编辑' }"
            link
          />
          <el-button
            :disabled="!canHandle('repo_branch_manage:delete')"
            v-uem-record="{ operationModule: '删除' }"
            @click="deleteRow(scope.row)"
            :icon="Delete"
            link
          />
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      style="margin-top: 20px; float: right"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[10, 20, 30, 50]"
      :size="size"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
    <el-dialog :title="title" v-model="showDialog" :append-to-body="true">
      <el-form :model="form" label-width="160px">
        <el-form-item label="分支名" required props="name">
          <el-input :disabled="operateType == 'edit'" v-model="form.branchName" />
        </el-form-item>
        <el-form-item label="是否接入codecheck">
          <el-radio-group v-model="form.isCodecheck">
            <el-radio value="1" size="large">是</el-radio>
            <el-radio value="0" size="large">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-button v-uem-record="{ operationModule: '创建分支' }" v-if="operateType === 'create'" type="primary" @click="addBranch"
            >确定</el-button
          >
          <el-button v-else type="primary" @click="editBranch">确定</el-button>
          <el-button @click="cancle">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { Edit, Delete, Plus } from '@element-plus/icons-vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { onMounted, reactive, ref } from 'vue';
import { queryRepoBranch, deleteRepoBranch, addRepoBranch, updateRepoBranch } from '@/api/api';
import { useRoute, useRouter } from 'vue-router';
import { useAppStore } from '@/stores/app';

interface Branch {
  branchName: string;
  createTime?: string;
  creator?: string;
  modifyTime?: string;
  modify?: string;
}
const props = defineProps(['repo']);
const emits = defineEmits(['freshData']);
const router = useRouter();
const app = useAppStore();

const form = reactive({
  branchName: '',
  isCodecheck: '0',
});

onMounted(() => {
  getBranchedData();
});

let tableData = ref<Branch[]>([]);

const getBranchedData = () => {
  // 获取产品线数据
  queryRepoBranch({
    data: {
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      repoId: props.repo.repoId,
    },
  }).then(res => {
    tableData.value = res.data.data;
    total.value = res.data.total;
  });
};

let title = ref('创建分支');
let showDialog = ref(false);
const operateType = ref('create');

const openDialog = (type: string, row?: Branch) => {
  operateType.value = type;
  title.value = type == 'edit' ? '编辑分支' : '创建分支';
  if (type == 'edit') {
    Object.assign(form, row);
  } else {
    form.branchName = '';
    form.isCodecheck = '0';
  }
  showDialog.value = true;
};

const cancle = () => {
  showDialog.value = false;
};
const currentPage = ref(1);
const pageSize = ref(10);
const size = ref(1);
const total = ref(0);

const handleSizeChange = (val: number) => {
  currentPage.value = 1;
  pageSize.value = val;
  getBranchedData();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  getBranchedData();
};

const editBranch = () => {
  updateRepoBranch({
    params: {
      id: form.branchId,
      isCodecheck: form.isCodecheck,
    },
  })
    .then(res => {
      if (res.code === 200) {
        ElMessage({
          type: 'success',
          message: '编辑成功',
        });
        currentPage.value = 1;
        getBranchedData();
        emits('freshData');
      }
    })
    .catch(err => {
      // 跳转到项目管理绑定华为云项目
      if (err === 'hw project is null') {
        app.setUpdateProjectStatus(true);
        router.push({
          name: 'project',
        });
      }
    });
};

const deleteRow = row => {
  ElMessageBox.confirm('确定删除该分支吗', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    deleteRepoBranch({
      params: {
        id: row.branchId,
      },
    }).then(() => {
      ElMessage({
        type: 'success',
        message: '删除成功',
      });
      currentPage.value = 1;
      getBranchedData();
      emits('freshData');
    });
  });
};

const addBranch = () => {
  addRepoBranch({
    data: {
      branchName: form.branchName,
      isCodecheck: form.isCodecheck,
      repoId: props.repo.repoId,
    },
  })
    .then(res => {
      if (res.code === 200) {
        ElMessage({
          type: 'success',
          message: '创建分支成功',
        });
        showDialog.value = false;
        getBranchedData();
        emits('freshData');
      }
    })
    .catch(err => {
      // 跳转到项目管理绑定华为云项目
      if (err === 'hw project is null') {
        app.setUpdateProjectStatus(true);
        router.push({
          name: 'project',
        });
      }
    });
};
</script>

<style lang="css" scoped>

.top {
  display: flex;
  justify-content: space-between;
}
</style>
