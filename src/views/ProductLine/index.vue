<template>
    <div class="product-line-container">
        <div class="top">
            <h3>产品线</h3>
            <el-button
              v-if="canHandle('productLine_manage:add')"
              type="primary"
              @click="openDialog('create')"
            >
              新增产品线
            </el-button>
        </div>
        <el-table :data="tableData" stripe>
            <template #empty>
              <Empty />
            </template>
            <el-table-column label="产品线" prop="productlineName"></el-table-column>
            <el-table-column label="状态" prop="status">
                <template #default="scope">{{ scope.row.productlineStatus === '1' ? '在用' : '废弃' }}</template>
            </el-table-column>
            <el-table-column label="创建人" prop="createBy"></el-table-column>
            <el-table-column label="创建时间" prop="createTime"></el-table-column>
            <el-table-column label="更新人" prop="updateBy">
                <template #default="scope">{{ scope.row.updateBy || '--' }}</template>
            </el-table-column>
            <el-table-column label="更新时间" prop="updateTime">
                <template #default="scope">{{ scope.row.updateTime || '--' }}</template>
            </el-table-column>
            <el-table-column label="操作">
                <template #default="scope">
                    <el-button :disabled="scope.row.productlineStatus === '0'" @click="openDialog('edit', scope.row)"
                        :icon="Edit" link />
                </template>
            </el-table-column>
        </el-table>
        <el-pagination background style="margin-top: 20px; float: right;" v-model:current-page="currentPage"
            v-model:page-size="pageSize" :page-sizes="[10, 20, 30, 50]" :size="size"
            layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange"
            @current-change="handleCurrentChange" />
        <el-dialog :title="title" v-model="showDialog">
            <el-form :rules="formRules" ref="ruleFormRef" :model="form" label-width="120px">
                <el-form-item label="产品线名称" required prop="name">
                    <el-input :disabled="operateType == 'edit'" v-model="form.name" />
                </el-form-item>
                <el-form-item v-if="operateType == 'edit'" label="状态" required prop="status">
                    <el-switch active-value="1" inactive-value="0" v-model="form.status" />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="submit" :loading="submitLoading">确定</el-button>
                    <el-button @click="cancle">取消</el-button>
                </el-form-item>
            </el-form>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import {
    Edit
} from '@element-plus/icons-vue';
import { onMounted, reactive, ref } from 'vue';
import { getProductLine, addProductLine, invalidProductLine } from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import Empty from '@/majun/src/components/Empty.vue';

interface ProductLine {
    productlineName: string,
    productlineId: string,
    productlineStatus: string,
    createTime?: string,
    createBy?: string,
    modifyTime?: string,
    modify?: string,
}

const ruleFormRef = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  name: [
    { required: true, message: '请输入产品线名称', trigger: 'blur' }
  ]
})
const tableData = ref<ProductLine[]>([]);const title = ref('新增产品线');
const form = reactive({
    name: '',
    id: '',
    status: '1'
});

const showDialog = ref(false);
const operateType = ref('create');
const currentPage = ref(1);
const pageSize = ref(10);
const size = ref(1);
const total = ref(0);
const submitLoading = ref(false);

onMounted(() => {
    getProductLineData();
})

const getProductLineData = (() => {
    // 获取产品线数据
    getProductLine({
        params: {
            pageNum: currentPage.value,
            pageSize: pageSize.value
        }
    }).then(res => {
        tableData.value = res.data.data;
        total.value = res.data.total;

    }).catch(() => {
        tableData.value = [];
        total.value = 0;
    })
})
const openDialog = (type: string, row: ProductLine = { productlineName: '',
    productlineId: '',
    productlineStatus: ''}) => {
    operateType.value = type;
    title.value = type == 'edit' ? '编辑产品线' : "新增产品线";
    showDialog.value = true;
    if (type == 'edit') {
        form.name = row.productlineName;
        form.id = row.productlineId;
        form.status = row.productlineStatus;
    } else {
        form.name = '';
        form.status = '1';
    }
}

const submit = (() => {
    if (operateType.value == 'edit') {
        ElMessageBox.confirm(
            '确定废弃该产品线吗，废弃操作不可逆，无法重新激活',
            'Warning',
            {
                confirmButtonText: 'OK',
                cancelButtonText: 'Cancel',
                type: 'warning',
            }
        )
            .then(() => {
                submitLoading.value = true;
                invalidProductLine({
                    params: {
                        id: form.id
                    }
                }).then(() => {
                    ElMessage({
                        type: 'success',
                        message: '修改成功'
                    })
                    currentPage.value = 1;
                    getProductLineData();
                }).finally(() => {
                    showDialog.value = false;
                    submitLoading.value = false;
                })
            })

    } else {
        if(!ruleFormRef.value) {
            return;
        }
        ruleFormRef.value.validate((valid) => {
            if (valid) {
                submitLoading.value = true;
                addProductLine({
                    params: {
                        productlineName: form.name
                    }
                }).then(() => {
                    ElMessage({
                        type: 'success',
                        message: '添加成功'
                    })
                    getProductLineData();
                }).finally(() => {
                    showDialog.value = false;
                    submitLoading.value = false;
                })
            }
       
        })
    }
})

const cancle = () => {
    showDialog.value = false;
}

const handleSizeChange = (val: number) => {
    currentPage.value = 1;
    pageSize.value = val;
    getProductLineData();
}

const handleCurrentChange = (val: number) => {
    currentPage.value = val;
    getProductLineData();
}

</script>

<style lang="less" scoped>
.product-line-container{
  padding: 20px;
  background-color: #ffffff;
  height: 100%;
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }
}
</style>