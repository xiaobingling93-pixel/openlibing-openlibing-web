<template>
    <NoPermission v-if="!hasPermission"></NoPermission>
    <div v-else class="backend-main" style="height: 100%;">
        <div style="padding: 20px" class="project-container">
            <div class="top">
                <h3>项目</h3>
                <div>
                    <!-- <el-select @change="getProductData" v-model="productLine" placeholder="请选择产品线" style="width: 240px">
            <el-option v-for="item in options" :key="item.productlineId" :label="item.productlineName"
              :value="item.productlineId" />
          </el-select>
          <el-select @change="getProjectData" v-model="product" placeholder="请选择产品"
            style="width: 240px;margin-left: 20px;">
            <el-option v-for="item in productList" :key="item.productId" :label="item.productName"
              :value="item.productId" />
          </el-select> -->
                </div>
            </div>
            <el-table :data="tableData" fit stripe row-key="projectId" lazy :load="loadProject">
                <el-table-column label="项目名称" prop="projectName"></el-table-column>
                <el-table-column label="是否接入漏洞试图" prop="status">
                    <template #default="scope">{{
                        scope.row.isCve === '1' ? '是' : '否'
                    }}</template>
                </el-table-column>
                <el-table-column label="是否接入发布平台" prop="status">
                    <template #default="scope">{{
                        scope.row.isRelease === '1' ? '是' : '否'
                    }}</template>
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
                        <el-button
                          :disabled="!canHandle('project_manage:update')"
                          :icon="Edit"
                          link
                          @click="openDialog('edit', scope.row)"
                        />
                        <!-- 暂时隐藏删除功能 -->
                        <!-- <el-button @click="deleteRow(scope.row)" :icon="Delete" link /> -->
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
            <el-dialog :title="title" v-model="showDialog" destroy-on-close>
                <el-form
                    :rules="formRules"
                    ref="ruleFormRef"
                    :model="formData"
                    label-width="140"
                    :before-close="resetFormData"
                >
                    <el-form-item label="项目名称" required prop="projectName">
                        <el-input
                            :disabled="operateType == 'edit'"
                            v-model="formData.projectName"
                        ></el-input>
                    </el-form-item>
                    <!-- <el-form-item label="产品线" required>
            <el-select></el-select>
          </el-form-item>
          <el-form-item label="产品" required>
            <el-select></el-select>
          </el-form-item> -->
                    <el-form-item label="项目" v-if="operateType == 'create'">
                        <el-cascader
                            v-model="formData.project"
                            popper-class="dropDownPanel"
                            :props="props1"
                            clearable
                        />
                    </el-form-item>
                    <el-form-item label="是否接入漏洞试图">
                        <el-radio-group v-model="formData.isCve">
                            <el-radio value="1" size="large">是</el-radio>
                            <el-radio value="0" size="large">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                    <el-form-item label="是否接入发布平台">
                        <el-radio-group v-model="formData.isRelease">
                            <el-radio value="1" size="large">是</el-radio>
                            <el-radio value="0" size="large">否</el-radio>
                        </el-radio-group>
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary" @click="submit" :loading="submitLoading"
                            >确定</el-button
                        >
                        <el-button @click="cancle">取消</el-button>
                    </el-form-item>
                </el-form>
            </el-dialog>
        </div>
    </div>
</template>

<script setup lang="ts">
import { Plus, Edit, Delete } from '@element-plus/icons-vue';
import { onMounted, reactive, ref, watch } from 'vue';
import {
    getProductLine,
    getProduct,
    updateProject,
    queryProject,
    getProjectSelect,
    addProject,
    invalidProject,
} from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { CascaderProps, FormInstance, FormRules } from 'element-plus';
import { useAppStore } from '@/stores/app';
import NoPermission from '@/views/Apps/NoPermission.vue';

const useApp = useAppStore();

interface ProductLine {
    productName: string;
    productId: string;
    productStatus: boolean;
    createTime?: string;
    createBy?: string;
    modifyTime?: string;
    modify?: string;
}

const project = ref(useApp.projectInfo);

watch(
    () => useApp.projectInfo,
    newValue => {
        project.value = newValue;
        getProjectData();
    },
);

// 新增项目后更新表格
watch(
    () => useApp.addProjectStatus,
    newValue => {
        if (newValue) {
            getProjectData();
            useApp.setAddProjectStatus(false);
        }
    },
);

onMounted(() => {
    if (project.value.productId || project.value.projectId) {
        getProjectData();
    }
});
const productLine = ref('');
const options = ref([]);
const submitLoading = ref(false);

const ruleFormRef = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
    projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
});

const getProductLineData = () => {
    // 获取产品线数据
    getProductLine({
        params: {
            pageNum: currentPage.value,
            pageSize: pageSize.value,
        },
    })
        .then(res => {
            options.value = res.data.data;
            productLine.value = res.data.data[0]?.productlineId;
            getProductData();
        })
        .catch(() => {
            options.value = [];
            productLine.value = '';
        });
};

// const changeProdctLine = (value => {
//   console.log(value);
//   productLine.value = value;
//   getProductData();
// })

let product = ref('');
const productList = ref([]);
const getProductData = () => {
    currentPage.value = 1;
    // 获取产品线数据
    getProduct({
        data: {
            productlineId: productLine.value,
            productId: '',
            pageNum: currentPage.value,
            pageSize: pageSize.value,
        },
    })
        .then(res => {
            product.value = res.data.data[0].productId;
            productList.value = res.data.data;
            getProjectData();
        })
        .catch(err => {
            console.log(err);
        });
};

let tableData = ref<ProductLine[]>([]);
const hasPermission = ref(true)

const getProjectData = () => {
    // 获取项目数据
    queryProject({
        data: {
            productId: project.value.productId,
            projectId: project.value.projectId,
            pageNum: currentPage.value,
            pageSize: pageSize.value,
        },
    })
        .then(res => {
            if (res?.code && res?.code === 403) {
                hasPermission.value = false;
            }else{
                hasPermission.value = true;
                tableData.value = res.data.list.map(item => {
                    item.hasChildren = item.childExist === '1' ? true : false;
                    return item;
                });
                total.value = res.data.total;
            }
        })
        .catch(err => {});
};

const loadProject = (row, treeNode, resolve) => {
    queryProject({
        data: {
            pageNum: 1,
            pageSize: 9999,
            parentId: row.projectId,
        },
    }).then(res => {
        let childrenData = res.data.list.map(item => {
            item.hasChildren = item.childExist === '1' ? true : false;
            return item;
        });
        resolve(childrenData);
    });
};

let title = ref('新增项目');
const formData = reactive({
    projectName: '',
    projectId: '',
    project: '',
    isCve: '0',
    isRelease: '0',
});

const props1: CascaderProps = {
    lazy: true,
    checkStrictly: true,
    lazyLoad(node, resolve) {
        const { level } = node;
        let data = {};
        if (level == 0) {
            data = {
                productId: project.value.productId,
            };
        } else {
            data = {
                projectId: node.value,
            };
        }
        getProjectSelect({ data }).then(res => {
            const nodes = res.data.map(item => ({
                value: item.projectId,
                label: item.projectName,
                leaf: !(item.productCount || item.projectTotal || item.childExist === '1')
            }));
            resolve(nodes);
        });
    },
};

let showDialog = ref(false);
const operateType = ref('create');

// 编辑项目
const openDialog = (type: string, row: ProductLine) => {
    operateType.value = type;
    title.value = type == 'edit' ? '编辑项目' : '新增项目';
    showDialog.value = true;
    if (type == 'edit') {
        Object.assign(formData, row);
    } else {
        formData.name = '';
    }
};
const deleteRow = row => {
    ElMessageBox.confirm('确定废弃该项目吗，废弃操作不可逆，无法重新激活', 'Warning', {
        confirmButtonText: 'OK',
        cancelButtonText: 'Cancel',
        type: 'warning',
    }).then(() => {
        invalidProject({
            data: {
                projectId: row.projectId,
            },
        })
            .then(() => {
                ElMessage({
                    type: 'success',
                    message: '删除成功',
                });
                currentPage.value = 1;
                getProjectData();
            })
            .catch(() => {
                ElMessage({
                    type: 'error',
                    message: '删除失败',
                });
            });
    });
};
const submit = () => {
    if (operateType.value == 'edit') {
        submitLoading.value = true;
        updateProject({
            data: {
                projectId: formData.projectId,
                isCve: formData.isCve,
                isRelease: formData.isRelease,
            },
        })
            .then(() => {
                ElMessage({
                    type: 'success',
                    message: '修改成功',
                });
                getProjectData();
            })
            .catch(() => {
                ElMessage({
                    type: 'error',
                    message: '修改失败',
                });
            })
            .finally(() => {
                showDialog.value = false;
                submitLoading.value = false;
            });
    } else {
        if (!ruleFormRef.value) {
            return;
        }
        ruleFormRef.value.validate(valid => {
            if (valid) {
                submitLoading.value = true;
                let data = {
                    projectName: formData.projectName,
                    productId: project.value.productId,
                    isCve: formData.isCve,
                    isRelease: formData.isRelease,
                };
                if (formData.project && formData.project.length) {
                    data.parentId = formData.project[formData.project.length - 1];
                } else if (project.value.projectId) {
                    data.parentId = project.value.projectId;
                }
                addProject({
                    data,
                })
                    .then(() => {
                        ElMessage({
                            type: 'success',
                            message: '添加成功',
                        });
                        getProjectData();
                    })
                    .catch(() => {
                        ElMessage({
                            type: 'error',
                            message: '添加失败',
                        });
                    })
                    .finally(() => {
                        resetFormData();
                        showDialog.value = false;
                        submitLoading.value = false;
                    });
            }
        });
    }
};

const cancle = () => {
    resetFormData();
    showDialog.value = false;
};
const currentPage = ref(1);
const pageSize = ref(10);
const size = ref(1);
const total = ref(0);

const handleSizeChange = (val: number) => {
    currentPage.value = 1;
    pageSize.value = val;
    getProjectData();
};

const handleCurrentChange = (val: number) => {
    currentPage.value = val;
    getProjectData();
};

const resetFormData = () => {
    if (ruleFormRef.value) {
        ruleFormRef.value.resetFields();
    }
    showDialog.value = false;
};
</script>

<style lang="less">
@import '@/assets/css/backend.less';

.project-container {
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

.dropDownPanel {
    .el-cascader-panel .el-cascader-menu .el-radio {
        position: absolute;
        width: 180px;
        opacity: 0;

        .el-radio__input {
            opacity: 0;
        }

        .el-radio__input.is-checked {
            opacity: 0;
        }
    }
}
</style>
