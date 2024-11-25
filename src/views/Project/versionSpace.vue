<template>
    <el-row>
        <el-col :span="13">
            <div class="left">
                <div class="top">
                    <el-input
                        placeholder="请输入项目名称，暂不支持"
                        :suffix-icon="Search"
                    ></el-input>
                    <el-button
                        v-if="canHandle('project_manage:add')"
                        type="primary"
                        style="margin-left: 20px"
                        :icon="Plus"
                        @click="createProject"
                        >新建项目</el-button
                    >
                </div>
                <div class="all-tree">
                    <ProjectTree :treeData="treeData"></ProjectTree>
                </div>
            </div>
        </el-col>
        <el-col :span="11" class="right-block">
            <div class="selectTip-box">
                <div class="block-title">最近访问版本</div>
                <div
                    v-for="(item, index) in lastSelectProject"
                    :key="index"
                    class="select-item"
                    @click="choseProject(item)"
                >
                    {{ item.projectName }}
                </div>
            </div>
        </el-col>
    </el-row>
    <el-dialog title="新增项目" v-model="showDialog" destroy-on-close style="width: 500px">
        <el-form
            :rules="createProjectFormRules"
            ref="createProjectFormRef"
            :model="createProjectFormData"
            label-width="140"
            :before-close="resetFormData"
        >
            <el-form-item label="项目名称" required prop="projectName">
                <el-input
                    v-model="createProjectFormData.projectName"
                    placeholder="请输入项目名称"
                ></el-input>
            </el-form-item>
            <el-form-item label="产品线" required prop="productlineId">
                <el-select
                    v-model="createProjectFormData.productlineId"
                    placeholder="请选择产品线"
                    @change="changeProductline"
                >
                    <el-option
                        v-for="item in productLineOptions"
                        :label="item.label"
                        :value="item.value"
                    />
                </el-select>
            </el-form-item>
            <el-form-item label="产品" required prop="productId">
                <el-select
                    v-model="createProjectFormData.productId"
                    placeholder="请选择产品"
                    @change="changeProduct"
                >
                    <el-option
                        v-for="item in productOptions"
                        :label="item.label"
                        :value="item.value"
                    />
                </el-select>
            </el-form-item>
            <el-form-item label="归属项目" prop="projectId">
                <el-cascader
                    v-model="createProjectFormData.projectId"
                    :options="projectOptions"
                    :props="cascaderProps"
                    :show-all-levels="false"
                    popper-class="dropDownPanel"
                    clearable
                />
            </el-form-item>
            <el-form-item label="是否接入漏洞试图">
                <el-radio-group v-model="createProjectFormData.isCve">
                    <el-radio value="1" size="large">是</el-radio>
                    <el-radio value="0" size="large">否</el-radio>
                </el-radio-group>
            </el-form-item>
            <el-form-item label="是否接入发布平台">
                <el-radio-group v-model="createProjectFormData.isRelease">
                    <el-radio value="1" size="large">是</el-radio>
                    <el-radio value="0" size="large">否</el-radio>
                </el-radio-group>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="submit" :loading="submitLoading">确定</el-button>
                <el-button @click="cancle">取消</el-button>
            </el-form-item>
        </el-form>
    </el-dialog>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { Plus, Minus, Edit, Search } from '@element-plus/icons-vue';
import ProjectTree from './projectTree.vue';
import {
    getProjectSelectMemory,
    getProjectSelect,
    addProjectSelectMemory,
    getSpaceSelectApi,
    addProject,
} from '@/api/api';
import { useAppStore } from '@/stores/app';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';

const emits = defineEmits(['closeVersion']);
const projectInfo = useAppStore();
const lastSelectProject = ref([]);
const router = useRouter();
onMounted(() => {
    getTreeData();
    getLastSelectList();
});
const getLastSelectList = () => {
    getProjectSelectMemory({
        params: {
            scene: 'project',
        },
    }).then(res => {
        lastSelectProject.value = res.data;
    });
};
const getTreeData = () => {
    getProjectSelect({ data: {} }).then(res => {
        treeData.value = res.data;
    });
};
const treeData = ref([]);

const choseProject = project => {
    addProjectSelectMemory({
        data: {
            scene: 'project',
            projectId: project.projectId,
        },
    });
    projectInfo.setProjectInfo(project);
};

const spaceSelectData = ref([]);

const getSpaceSelect = async () => {
    const { data } = await getSpaceSelectApi();

    spaceSelectData.value = data;
};

const productLineOptions = computed(() => {
    return spaceSelectData.value.map(item => {
        return {
            label: item.productlineName,
            value: item.productlineId,
            ...item,
        };
    });
});

const productOptions = computed(() => {
    let tempData = [];
    spaceSelectData.value.forEach(item => {
        if (item.productlineId === createProjectFormData.value.productlineId) {
            tempData = item.productList.map(productItem => {
                return {
                    label: productItem.productName,
                    value: productItem.productId,
                    ...productItem,
                };
            });
        }
    });
    return tempData;
});

const projectOptions = computed(() => {
    let tempData = [];
    spaceSelectData.value.forEach(item => {
        if (item.productlineId === createProjectFormData.value.productlineId) {
            item.productList.forEach(item2 => {
                if (item2.productId === createProjectFormData.value.productId) {
                    tempData = item2.projectInfos;
                }
            });
        }
    });
    return tempData;
});

const cascaderProps = {
    label: 'projectName',
    value: 'projectId',
    checkStrictly: true, // 父子节点不互相关联
};

const changeProductline = () => {
    createProjectFormData.value.productId = '';
    createProjectFormData.value.projectId = '';
};

const changeProduct = () => {
    createProjectFormData.value.projectId = '';
};

// 新建项目
const createProject = () => {
    getSpaceSelect();
    showDialog.value = true;
};

const showDialog = ref(false);
const createProjectFormRef = ref(null);
const submitLoading = ref(false);

const createProjectFormRules = ref({
    projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
    productlineId: [{ required: true, message: '请选择产品线', trigger: 'change' }],
    productId: [{ required: true, message: '请选择产品', trigger: 'change' }],
});

const createProjectFormData = ref({
    projectName: '',
    productlineId: '',
    productId: '',
    projectId: '',
    isCve: '0',
    isRelease: '0',
});

const resetFormData = () => {
    if (createProjectFormRef.value) {
        createProjectFormRef.value.resetFields();
    }
    showDialog.value = false;
};

const submit = () => {
    if (!createProjectFormRef.value) {
        return;
    }
    createProjectFormRef.value.validate(valid => {
        if (valid) {
            submitLoading.value = true;
            let data = {
                projectName: createProjectFormData.value.projectName,
                productId: createProjectFormData.value.productId,
                isCve: createProjectFormData.value.isCve,
                isRelease: createProjectFormData.value.isRelease,
            };
            if (createProjectFormData.value.projectId) {
                data.parentId =
                    createProjectFormData.value.projectId[
                        createProjectFormData.value.projectId.length - 1
                    ];
            }

            addProject({
                data,
            })
                .then(() => {
                    ElMessage({
                        type: 'success',
                        message: '添加成功',
                    });
                    projectInfo.setAddProjectStatus(true);
                    router.push({ name: 'project' });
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
                    emits('closeVersion');
                });
        }
    });
};

const cancle = () => {
    resetFormData();
    showDialog.value = false;
};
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
