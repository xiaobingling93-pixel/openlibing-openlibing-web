<template>
  <div>
    <el-dialog
      v-model="showRoleMappingDialog"
      title="gitcode角色映射"
      width="800"
      destroy-on-close
      align-center
    >
      <el-form ref="formRef" :model="roleMappingForm" @submit.prevent>
        <el-form-item>
          <div class="role-mapping-top-row">
            <div class="gitcode-role-top-column">gitcode角色</div>
            <div class="open-libing-role-top-column">openLiBing角色</div>
          </div>
          <div
            v-for="(item, index) in roleMappingForm.roleMappingList"
            :key="index"
            class="role-mapping-content-row"
          >
            <el-form-item
              :prop="'roleMappingList.' + index + '.gitcodeRole'"
              :rules="gitcodeRoleRule"
              class="gitcode-role-content-column"
            >
              <el-input
                v-model="item.gitcodeRole"
                clearable
                placeholder="请输入gitcode角色"
              />
            </el-form-item>
            <el-form-item
              :prop="'roleMappingList.' + index + '.openLibingRole'"
              :rules="openLibingRoleRule"
              class="open-libing-role-content-column"
            >
              <el-select
                v-model="item.openLibingRole"
                clearable
                placeholder="请选择openLiBing角色"
              >
                <el-option
                  v-for="roleItem in roleList"
                  :key="roleItem.id"
                  :label="roleItem.roleName"
                  :value="roleItem.role"
                ></el-option>
              </el-select>
            </el-form-item>
            <div style="width: 44px">
              <el-icon
                style="
                  color: #409eff;
                  font-size: 18px;
                  margin: 0 5px 0 0;
                  cursor: pointer;
                "
                ><CirclePlus @click="addParam(index)"
              /></el-icon>
              <el-icon
                style="
                  color: #f78686;
                  font-size: 18px;
                  margin: 0 0 0 0;
                  cursor: pointer;
                "
                ><Remove
                  @click="subParam(index)"
                  v-if="roleMappingForm.roleMappingList.length > 1"
              /></el-icon>
            </div>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="btn-wrap">
          <el-button type="primary" @click="clearMapping"> 清空映射 </el-button>
          <el-button type="primary" @click="confirmVerify"> 确认 </el-button>
          <el-button @click="closeDialog">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  onUnmounted,
  watch,
  reactive,
  onBeforeMount,
  computed,
} from 'vue';
import {
  getGitcodeRoleMappingAxios,
  updateGitcodeRoleMappingAxios,
  getCommunityRoleList,
} from '@/api/api';
import { useAppStore } from '@/stores/app';
import { ElMessage } from 'element-plus';

const showRoleMappingDialog = defineModel(false);
const app = useAppStore();
const formRef = ref(null);
const roleMappingForm = ref({
  roleMappingList: [
    {
      gitcodeRole: '',
      openLibingRole: '',
    },
  ],
});

const convertRolesToJson = (rolesArray) => {
  const roleMap = rolesArray.reduce((acc, item) => {
    acc[item.gitcodeRole] = item.openLibingRole;
    return acc;
  }, {});

  return JSON.stringify(roleMap);
};

const convertJsonToRoles = (roleJson) => {
  if (!roleJson) {
    return [
      {
        gitcodeRole: '',
        openLibingRole: '',
      },
    ];
  }

  return Object.entries(roleJson).map(([gitcodeRole, openLibingRole]) => ({
    gitcodeRole,
    openLibingRole,
  }));
};

const getGitcodeRoleMappingData = () => {
  getGitcodeRoleMappingAxios({
    params: {
      projectId: app.projectInfo?.projectId,
    },
  }).then((res) => {
    roleMappingForm.value.roleMappingList = convertJsonToRoles(res.data);
  });
};

const gitcodeRoleRule = [
  {
    required: true,
    message: '请输入gitcode角色',
    trigger: ['blur'],
  },
];

const openLibingRoleRule = [
  {
    required: true,
    message: '请选择openLiBing角色',
    trigger: ['change'],
  },
];

const addParam = (index) => {
  const tmp = {
    gitcodeRole: '',
    openLibingRole: '',
  };
  roleMappingForm.value.roleMappingList.splice(index + 1, 0, tmp);
};

const subParam = (index) => {
  roleMappingForm.value.roleMappingList.splice(index, 1);
};

const roleList = ref([]);

const getRoleList = async () => {
  const { code, data } = await getCommunityRoleList();
  if (code == 200) {
    roleList.value = data;
  }
};

const closeDialog = () => {
  showRoleMappingDialog.value = false;
};

const clearMapping = () => {
  updateGitcodeRoleMappingAxios({
    data: {
      projectId: app.projectInfo?.projectId,
      roleMapping: '',
    },
  }).then((res) => {
    ElMessage.success('清空映射成功');
    closeDialog();
  });
};

const confirmVerify = () => {
  if (!formRef.value) return;
  formRef.value.validate((valid, fields) => {
    if (valid) {
      updateGitcodeRoleMappingAxios({
        data: {
          projectId: app.projectInfo?.projectId,
          roleMapping: convertRolesToJson(
            roleMappingForm.value.roleMappingList,
          ),
        },
      }).then((res) => {
        ElMessage.success('更新映射成功');
        closeDialog();
      });
    }
  });
};

onBeforeMount(() => {
  getGitcodeRoleMappingData();
  getRoleList();
});
</script>

<style lang="less" scoped>
.role-mapping-top-row {
  display: flex;
  align-items: center;
  width: calc(100% - 44px);

  .gitcode-role-top-column {
    flex: 1;
  }

  .open-libing-role-top-column {
    flex: 1;
  }
}

.role-mapping-content-row {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0 0 15px 0;

  .gitcode-role-content-column {
    margin: 0 20px 0px 0;
    flex: 1;
  }
  .open-libing-role-content-column {
    margin: 0 20px 0px 0;
    flex: 1;
  }
}

.btn-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
