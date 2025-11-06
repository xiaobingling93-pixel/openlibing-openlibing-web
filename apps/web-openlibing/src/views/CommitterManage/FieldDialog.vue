<template>
  <el-dialog
    v-if="visible"
    v-model="visible"
    :close-on-click-modal="false"
    :title="dialogTitle"
    width="800px"
    @close="closeDialog(false)"
  >
    <el-form ref="form" :model="formData" label-width="120px" :rules="rules">
      <el-form-item label="sig组名称" prop="fieldName">
        <el-input
          v-model="formData.fieldName"
          placeholder="请输入sig组名称"
        ></el-input>
      </el-form-item>
      <el-form-item
        v-if="departmentData.platform === 'gitcode'"
        label="sig组链接"
        prop="sigUrl"
      >
        <el-input
          v-model="formData.sigUrl"
          :disabled="!!fieldRowData?.fieldId"
        ></el-input>
      </el-form-item>
      <el-form-item label="代码库类型" prop="platform">
        <el-select
          size="default"
          v-model="formData.platform"
          disabled
          @change="queryRepoList('')"
        >
          <el-option value="gitcode" label="gitcode"></el-option>
          <el-option value="gitee" label="gitee"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item
        v-if="departmentData.platform === 'gitee'"
        label="代码库-分支"
        :required="departmentData.platform === 'gitee'"
      >
        <div
          v-for="(item, index) in formData.repoBranchList"
          :key="index"
          class="repoParams-content-row"
        >
          <el-form-item
            :prop="'repoBranchList.' + index + '.repoId'"
            :rules="repoRules"
            class="repo-content-column"
          >
            <el-select
              v-model="item.repoId"
              @change="changeRepo(item)"
              filterable
              placeholder="请选择代码仓"
            >
              <el-option
                v-for="repoItem in repoList"
                :key="repoItem.repoId"
                :value="repoItem.repoId"
                :label="repoItem.repoName"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            :prop="'repoBranchList.' + index + '.branchName'"
            :rules="branchRules"
            class="branch-content-column"
          >
            <el-select
              v-model="item.branchName"
              :disabled="!item.repoId"
              filterable
              multiple
              clearable
              collapse-tags
              collapse-tags-tooltip
              :max-collapse-tags="2"
              placeholder="请选择分支"
            >
              <el-option
                v-for="branchItem in item.branchList"
                :key="branchItem"
                :value="branchItem"
                :label="branchItem"
              />
            </el-select>
          </el-form-item>
          <el-icon
            style="
              color: #409eff;
              font-size: 18px;
              margin: 0 5px 5px 0;
              cursor: pointer;
            "
            ><CirclePlus @click="addParam(index)"
          /></el-icon>
          <el-icon
            style="
              color: #f78686;
              font-size: 18px;
              margin: 0 0 5px 0;
              cursor: pointer;
            "
            ><Remove
              @click="subParam(index)"
              v-if="formData.repoBranchList.length > 1"
          /></el-icon>
        </div>
      </el-form-item>
      <el-form-item label="描述" prop="description">
        <el-input v-model="formData.description"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="confirm">保存</el-button>
        <el-tooltip
          v-if="fieldRowData?.fieldId && departmentData.platform === 'gitee'"
          :show-after="300"
          content="保存数据变动并同步至代码仓"
          trigger="hover"
        >
          <el-button type="primary" @click="saveAndIssued"
            >保存并下发</el-button
          >
        </el-tooltip>
        <el-button @click="closeDialog(false)">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { computed, onMounted, ref, toRefs } from 'vue';
import {
  addField,
  queryCmcAllRepo,
  updateField,
  queryRepoBranchListAxios,
} from '@/api/api';
import { ElMessage } from 'element-plus';

const emits = defineEmits(['close', 'issued']);
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  fieldRowData: {
    type: Object,
  },
  departmentData: {
    type: Object,
  },
});
const { visible, fieldRowData, departmentData } = toRefs(props);
const formData = ref({
  fieldName: '',
  fieldId: '',
  platform: departmentData.value.platform,
  sigUrl: '',
  repoBranchList: [
    {
      repoId: '',
      branchName: [],
      branchList: [],
    },
  ],
  description: '',
});

const rules = ref({
  fieldName: [{ required: true, message: '请输入sig组名称', trigger: 'blur' }],
  platform: [
    { required: true, message: '请选择sig组代码库类型', trigger: 'blur' },
  ],
  sigUrl: [
    {
      required: true,
      message: '请输入sig组对应的sig文件地址',
      trigger: 'blur',
    },
  ],
});

const dialogTitle = computed(() => {
  return fieldRowData?.value?.fieldId ? '修改sig组' : '新建sig组';
});

const repoList = ref([]);
const form = ref();

function queryRepoList(value) {
  if (!formData.value.platform) {
    ElMessage.warning('请先选择代码库类型');
    return;
  }
  repoList.value = [];
  const param = {
    repoName: value,
    platform: formData.value.platform,
    cmcId: departmentData.value.cmcId,
  };
  queryCmcAllRepo({
    params: { ...param },
  }).then((res) => {
    if (res.code === 200) {
      repoList.value = res?.data?.list || [];
    }
  });
}

async function confirm() {
  await form.value.validate();
  const result = await saveChange();
  if (!result) {
    return;
  }
  const message = fieldRowData?.value?.fieldId
    ? '更新sig组信息成功'
    : '新增sig组成功';
  ElMessage.success(message);
  closeDialog(true);
}

async function saveChange() {
  const api = fieldRowData?.value?.fieldId ? updateField : addField;
  const param = {
    ...formData.value,
    cmcId: departmentData.value.cmcId,
    departmentId: departmentData.value.departmentId,
    level: departmentData.value.level,
  };
  const res = await api({
    data: { ...param },
  });
  return res.code === 200;
}

function closeDialog(refresh) {
  emits('close', refresh);
}

function getFieldLabel(item) {
  let result = item.repoName;
  if (item.fieldName) {
    result = `${item.repoName}（${item.fieldName}）`;
  }
  return result;
}

async function saveAndIssued() {
  await form.value.validate();
  const result = await saveChange();
  if (!result) {
    return;
  }
  emits('issued', fieldRowData.value);
  closeDialog(true);
}

const repoRules = [
  {
    required: true,
    message: '请选择代码仓',
    trigger: ['blur', 'change'],
  },
];

const branchRules = [
  {
    required: true,
    message: '请选择分支',
    trigger: ['blur', 'change'],
  },
];

function changeRepo(item) {
  item.branchName = [];
  queryRepoBranchListAxios({
    params: {
      repoId: item.repoId,
      branchName: '',
    },
  }).then((res) => {
    item.branchList = res?.data || [];
  });
}

async function getBranchList(repoId) {
  let res = await queryRepoBranchListAxios({
    params: {
      repoId: repoId,
      branchName: '',
    },
  });
  return res?.data || [];
}

const addParam = (index) => {
  const tmp = {
    repoId: '',
    branchName: [],
    branchList: [],
  };
  formData.value.repoBranchList.splice(index + 1, 0, tmp);
};

const subParam = (index) => {
  formData.value.repoBranchList.splice(index, 1);
};

onMounted(async () => {
  formData.value = {
    ...formData.value,
    ...fieldRowData.value,
  };
  if (fieldRowData?.value?.fieldId) {
    if (fieldRowData.value?.repos?.length > 0) {
      formData.value.repoBranchList = await Promise.all(
        fieldRowData.value.repos.map(async (item) => ({
          repoId: item.repoId,
          branchName: item.branchName,
          branchList: await getBranchList(item.repoId),
        })),
      );
    } else {
      formData.value.repoBranchList = [
        {
          repoId: '',
          branchName: [],
          branchList: [],
        },
      ];
    }
  }
  queryRepoList('');
});
</script>

<style scoped lang="less">
.dialog-footer {
  text-align: center;
}

.repoParams-content-row {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 10px 0 0;

  .repo-content-column {
    margin: 0 20px 5px 0;
    flex: 2;
  }
  .branch-content-column {
    margin: 0 20px 5px 0;
    flex: 3;
  }
}
</style>
