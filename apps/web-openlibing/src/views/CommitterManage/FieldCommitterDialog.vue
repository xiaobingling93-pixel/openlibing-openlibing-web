<template>
  <el-dialog
    v-if="visible"
    v-model="visible"
    :close-on-click-modal="false"
    title="分配角色"
    width="800px"
    @close="closeDialog(false)"
  >
    <el-form :inline="true" :model="formInline" label-width="60px">
      <el-form-item label="角色">
        <el-select
          v-model="formInline.selectedRole"
          placeholder="请选择分配角色"
          style="width: 240px"
          @change="handleChangeRole"
        >
          <el-option
            v-for="item in roleOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <el-transfer
      v-model="checkedList"
      :data="owners"
      class="field-transfer"
      filterable
      filter-placeholder="请输入用户名信息"
      :titles="['待选择', '已选择']"
    >
      <template #default="{ option }">
        <el-tooltip
          :content="option.label"
          trigger="hover"
          effect="light"
          :show-after="200"
          placement="top"
        >
          <span>{{ option.label }}</span>
        </el-tooltip>
      </template>
    </el-transfer>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="confirm">保存</el-button>
        <el-tooltip
          :show-after="300"
          content="保存数据变动并同步至代码仓"
          trigger="hover"
        >
          <el-button type="primary" @click="saveAndIssued"
            >保存并下发</el-button
          >
        </el-tooltip>
        <el-button @click="closeDialog">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, onMounted, ref, toRefs } from 'vue';
import {
  fieldAssociateCommitter,
  fieldAssociateReviewerAxios,
  fieldAssociateBranchKeeperAxios,
  queryCmcAllCommitter,
  queryCmcAllReviewerAxios,
  queryCmcAllBranchKeeperAxios,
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
const owners = ref([]);
const checkedList = ref([]);
const formInline = ref({
  selectedRole: 'committer',
});
let closeRefresh = false;

const roleOptions = computed(() => {
  return [
    {
      label: 'committer',
      value: 'committer',
    },
    {
      label: 'reviewer',
      value: 'reviewer',
    },
    {
      label: 'branchKeeper',
      value: 'branchKeeper',
    },
  ];
});

const associateApiMap = {
  committer: fieldAssociateCommitter,
  reviewer: fieldAssociateReviewerAxios,
  branchKeeper: fieldAssociateBranchKeeperAxios,
};

// 查询committer列表
function queryCommitterAll() {
  queryCmcAllCommitter({
    params: {
      cmcId: departmentData.value.cmcId,
      platform: departmentData.value.platform,
    },
  }).then((res) => {
    if (res.code === 200) {
      owners.value = res?.data?.list?.map((item) => {
        return {
          ...item,
          key: item.committerId,
          label: item.userName + (item.name ? `（${item.name}）` : ''),
        };
      });
    }
  });
}

// 查询reviewer列表
function queryReviewerAll() {
  queryCmcAllReviewerAxios({
    params: {
      cmcId: departmentData.value.cmcId,
      platform: departmentData.value.platform,
    },
  }).then((res) => {
    if (res.code === 200) {
      owners.value = res?.data?.list?.map((item) => {
        return {
          ...item,
          key: item.reviewerId,
          label: item.userName + (item.name ? `（${item.name}）` : ''),
        };
      });
    }
  });
}

// 查询branchKeeper列表
function queryBranchKeeperAll() {
  queryCmcAllBranchKeeperAxios({
    params: {
      cmcId: departmentData.value.cmcId,
      platform: departmentData.value.platform,
    },
  }).then((res) => {
    if (res.code === 200) {
      owners.value = res?.data?.list?.map((item) => {
        return {
          ...item,
          key: item.branchKeeperId,
          label: item.userName + (item.name ? `（${item.name}）` : ''),
        };
      });
    }
  });
}

async function confirm() {
  const result = await saveChange();
  if (!result) {
    return;
  }
  ElMessage.success({
    message: '关联成功',
    duration: 500,
  });
  closeRefresh = true;
}

async function saveChange() {
  let param = {
    fieldId: fieldRowData.value.fieldId,
  };
  if (formInline.value.selectedRole === 'committer') {
    param.committerIds = checkedList.value;
  } else if (formInline.value.selectedRole === 'reviewer') {
    param.reviewerIds = checkedList.value;
  } else if (formInline.value.selectedRole === 'branchKeeper') {
    param.branchKeeperIds = checkedList.value;
  }

  const res = await associateApiMap[formInline.value.selectedRole]({
    data: { ...param },
  });
  return res.code === 200;
}

function closeDialog() {
  emits('close', closeRefresh);
}

async function saveAndIssued() {
  const result = await saveChange();
  if (!result) {
    return;
  }
  emits('issued', fieldRowData.value);
  closeRefresh = true;
}

function handleChangeRole(val) {
  if (val === 'committer') {
    queryCommitterAll();
    checkedList.value =
      fieldRowData.value?.committers?.map(
        (committer) => committer.committerId,
      ) || [];
  } else if (val === 'reviewer') {
    queryReviewerAll();
    checkedList.value =
      fieldRowData.value?.reviewers?.map((reviewer) => reviewer.reviewerId) ||
      [];
  } else if (val === 'branchKeeper') {
    queryBranchKeeperAll();
    checkedList.value =
      fieldRowData.value?.branchKeepers?.map(
        (branchKeeper) => branchKeeper.branchKeeperId,
      ) || [];
  }
}

onMounted(async () => {
  await queryCommitterAll();
  checkedList.value =
    fieldRowData.value?.committers?.map((committer) => committer.committerId) ||
    [];
});
</script>

<style scoped lang="less">
.field-transfer {
  text-align: center;
  :deep(.el-transfer-panel) {
    width: auto;
    max-width: 290px;
  }
}
.dialog-footer {
  text-align: center;
}
</style>
