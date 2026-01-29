<template>
  <div class="product-container">
    <div class="top">
      <div class="txt">组织管理</div>
    </div>
    <div>
      <el-button
        v-if="canHandle('product_manage:add')"
        style="margin: 0 0 20px 20px"
        type="primary"
        @click="openDialog('create', {})"
      >
        新增组织
      </el-button>
    </div>
    <div class="cl-table">
      <el-table :data="tableData" fit stripe>
        <template #empty>
          <Empty />
        </template>
        <el-table-column label="组织" prop="productName"></el-table-column>
        <el-table-column label="创建人" prop="createBy"></el-table-column>
        <el-table-column label="创建时间" prop="createTime"></el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-popconfirm
              title="确定要删除吗?"
              @confirm="deleteRow(scope.row)"
            >
              <template #reference>
                <el-button :icon="Delete" link />
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div v-if="tableData?.length">
      <el-pagination
        background
        hide-on-single-page
        class="designed-pagination"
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
    </div>
    <el-dialog :title="title" v-model="showDialog">
      <el-form
        :rules="formRules"
        ref="ruleFormRef"
        :model="form"
        label-width="120px"
      >
        <el-form-item label="组织名称" required prop="name">
          <el-input :disabled="operateType == 'edit'" v-model="form.name" />
        </el-form-item>
        <el-form-item
          v-if="operateType == 'edit'"
          label="状态"
          required
          prop="status"
        >
          <el-switch
            active-value="1"
            inactive-value="0"
            v-model="form.status"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submit" :loading="submitLoading"
            >确定</el-button
          >
          <el-button @click="cancle">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>

    <el-dialog v-model="showConfirm" title="删除组织" width="500">
      <el-form :model="deleteForm" ref="deleteFormRef">
        <div>
          <div
            style="
              background-color: #fff3e8;
              border-radius: 4px;
              padding: 16px;
              line-height: 18px;
            "
          >
            <el-icon color="#fa9841" size="16"><WarnTriangleFilled /></el-icon>
            该组织下存在项目等信息，删除操作会将其下项目等信息全部清除，该操作不可逆，无法重新激活
          </div>
        </div>
        <div style="padding: 16px 0">
          · 如您确定要删除，请输入<span style="font-weight: bold">DELETE</span>
        </div>
        <el-form-item :rules="deleteRule" prop="deleteText">
          <el-input
            placeholder="DELETE"
            v-model="deleteForm.deleteText"
            autocomplete="off"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div style="text-align: center; padding-bottom: 24px">
          <el-button @click="showConfirm = false">取消</el-button>
          <el-button type="primary" @click="confirmDelete"> 确定 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { Edit, Delete, WarnTriangleFilled } from '@element-plus/icons-vue';
import { onMounted, reactive, ref } from 'vue';
import {
  getProduct,
  addProduct,
  invalidProduct,
  deleteProduct,
  deleteProductAll,
} from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import Empty from '@/majun/src/components/Empty.vue';
interface Product {
  productName: string;
  productId: string;
  productStatus: boolean;
  createTime?: string;
  createBy?: string;
  modifyTime?: string;
  modify?: string;
}

const ruleFormRef = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  name: [{ required: true, message: '请输入组织名称', trigger: 'blur' }],
});
const submitLoading = ref(false);
onMounted(() => {
  getProductData();
});

const showConfirm = ref(false);
const deleteForm = ref({
  deleteText: '',
});
const currentDeleteItem = ref({});
const deleteFormRef = ref(null);
const deleteRule = [
  {
    validator: (rule, value, callback) => {
      if (value !== 'DELETE') {
        callback(new Error('请输入DELETE'));
      } else {
        callback();
      }
    },
    trigger: 'change',
  },
];

async function deleteRow(row) {
  currentDeleteItem.value = row;
  const checkRes = await deleteProduct({
    params: { productId: row.productId },
  });

  if (!checkRes?.data) {
    showConfirm.value = true;
  } else {
    await deleteProductAll({
      params: { productId: currentDeleteItem.value.productId },
    });

    window.location.reload();
  }
}

async function confirmDelete() {
  await deleteFormRef.value.validate();

  await deleteProductAll({
    params: { productId: currentDeleteItem.value.productId },
  });
  showConfirm.value = false;

  window.location.reload();
}

let tableData = ref<Product[]>([]);
const getProductData = () => {
  // 获取组织数据
  getProduct({
    data: {
      productId: '',
      pageNum: currentPage.value,
      pageSize: pageSize.value,
    },
  })
    .then((res) => {
      tableData.value = res.data.data;
      total.value = res.data.total;
    })
    .catch(() => {
      tableData.value = [];
      total.value = 0;
    });
};
let title = ref('新增组织');
const form = reactive({
  name: '',
  id: '',
  status: false,
});

let showDialog = ref(false);
const operateType = ref('create');
const openDialog = (type: string, row: any) => {
  operateType.value = type;
  title.value = type == 'edit' ? '编辑组织' : '新增组织';
  showDialog.value = true;
  if (type == 'edit') {
    form.name = row.productName;
    form.id = row.productId;
    form.status = row.productStatus;
  } else {
    form.name = '';
    form.status = true;
  }
};

const submit = () => {
  console.log(form);
  if (operateType.value == 'edit') {
    ElMessageBox.confirm(
      '确定废弃该组织吗，废弃操作不可逆，无法重新激活',
      'Warning',
      {
        confirmButtonText: 'OK',
        cancelButtonText: 'Cancel',
        type: 'warning',
      },
    ).then(() => {
      submitLoading.value = true;
      invalidProduct({
        params: {
          id: form.id,
        },
      })
        .then(() => {
          ElMessage({
            type: 'success',
            message: '修改成功',
          });
          getProductData();
        })
        .finally(() => {
          showDialog.value = false;
        });
    });
  } else {
    if (!ruleFormRef.value) {
      return;
    }
    ruleFormRef.value.validate((valid) => {
      if (valid) {
        submitLoading.value = true;
        addProduct({
          params: {
            productName: form.name,
          },
        })
          .then(() => {
            ElMessage({
              type: 'success',
              message: '添加成功',
            });
            getProductData();
          })
          .finally(() => {
            showDialog.value = false;
            submitLoading.value = false;
          });
      }
    });
  }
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
  getProductData();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  getProductData();
};
</script>

<style lang="less" scoped>
@import '../../assets/css/shared/designed/designed_pagination.less';
.product-container {
  padding: 16px 0;
  background-color: #ffffff;
  height: 100%;
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #cfd5e3;
    .txt {
      font-size: 16px;
      color: #191a36;
      height: 36px;
      line-height: 36px;
    }
  }
}
</style>
