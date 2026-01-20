<template>
  <div class="publish-setting-container">
    <div
      class="goback"
      v-uem-record="{ operationModule: '返回发布评审' }"
      @click="goBack"
    >
      <el-icon class="back-icon" size="18">
        <Back />
      </el-icon>
      返回
    </div>
    <div class="main">
      <div class="left-part">
        <div class="listBox">
          <div class="left-top">
            <div class="txt flex-center">
              <img src="@/assets/images/release/review.png" alt="" />
              <span>评审领域</span>
            </div>
            <el-button
              type="primary"
              :icon="Plus"
              v-uem-record="{ operationModule: '新建评审领域' }"
              @click="openDialog('add')"
            />
          </div>
          <div class="left-list" v-if="fieldList && fieldList.length > 0">
            <div
              class="left-item flex-center"
              v-for="(item, itemIndex) in fieldList"
              :key="itemIndex"
              :class="{ active: checkedField.id === item.id }"
            >
              <div class="flex-center">
                <span class="dot"></span>
                <span
                  class="txt"
                  @click="handleCheck(item)"
                  v-uem-record="{
                    operationModule: `查看${item.fieldName}评审项`,
                  }"
                >
                  {{ item.fieldName }}
                </span>
              </div>
              <div class="icons flex-center" v-if="checkedField.id === item.id">
                <el-dropdown>
                  <span class="el-dropdown-link">
                    <i class="iconfont icon-disanfangjicheng"></i>
                  </span>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item>
                        <span
                          @click="openDialog('update', item)"
                          v-uem-record="{ operationModule: '修改评审领域' }"
                        >
                          编辑
                        </span>
                      </el-dropdown-item>
                      <el-dropdown-item>
                        <span
                          @click="handleDelete(item)"
                          v-uem-record="{ operationModule: '删除评审领域' }"
                        >
                          删除
                        </span>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>
          </div>
        </div>
        <div class="listBox">
          <div class="left-top">
            <div class="txt flex-center">
              <img src="@/assets/images/release/review.png" alt="" />
              <span>中心仓配置</span>
            </div>
          </div>
          <div class="left-list">
            <div
              class="left-item flex-center"
              :class="{ active: checkedField.id === centralWareHouseData.id }"
            >
              <div class="flex-center">
                <span class="dot"></span>
                <span
                  class="txt"
                  @click="handleCheck(centralWareHouseData)"
                  v-uem-record="{
                    operationModule: `查看${centralWareHouseData.fieldName}`,
                  }"
                >
                  {{ centralWareHouseData.fieldName }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="right-content">
        <CentralWareHouseTable
          v-if="checkedField.id === centralWareHouseData.id"
        />
        <reviewItemTable v-else :current-field="checkedField" />
      </div>
    </div>
    <el-dialog
      :title="dialogType === 'add' ? '新建评审领域' : '修改评审领域'"
      v-model="showDialog"
      destroy-on-close
      width="600px"
      :close-on-click-modal="false"
      class="dialog-common"
    >
      <el-form
        :model="dialogFormInfor"
        label-width="auto"
        :rules="formRules"
        label-position="top"
        ref="reviewFieldForm"
        class="form-common"
      >
        <el-form-item label="评审领域" prop="fieldName" class="row">
          <el-input
            v-model="dialogFormInfor.fieldName"
            placeholder="请输入领域名称"
            maxlength="50"
          ></el-input>
        </el-form-item>
      </el-form>
      <div class="dialog-btns">
        <el-button
          type="primary"
          v-uem-record="{ operationModule: '保存评审领域' }"
          @click="saveInfo"
        >
          确定
        </el-button>
        <el-button
          type=""
          class="cancel"
          v-uem-record="{ operationModule: '取消新建/修改评审领域' }"
          @click="cancel"
        >
          取消
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus';

import { reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  addPublishReviewField,
  deletePublishReviewField,
  getPublishReviewField,
  updatePublishReviewField,
} from '@/api/api';
import useRouterActive from '@/hooks/routerActive.js';
import { useAppStore } from '@/stores/app';
import CentralWareHouseTable from "@/views/Publish/publishSetting/centralWareHouseTable.vue";
import { Back, Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

import reviewItemTable from './reviewItemTable.vue';

const app = useAppStore();
const router = useRouter();
const route = useRoute();
const active = useRouterActive();

const reviewFieldForm = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  fieldName: [{ required: true, message: '请输入', trigger: 'blur' }],
});

const fieldList = ref([]);
const checkedField = ref({
  id: '',
  fieldName: '',
});
const dialogFormInfor = ref({});
const dialogType = ref('');
const showDialog = ref(false);
const centralWareHouseData = ref({
  id: 'centralWareHouse',
  fieldName: '中心仓配置',
});

const goBack = () => {
  router.push({
    name: 'publishReview',
  });
};

const openDialog = (type, value) => {
  dialogType.value = type;
  showDialog.value = true;
  dialogFormInfor.value = { ...value } || {};
};

const getFieldList = () => {
  getPublishReviewField(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {},
    },
    {
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      if (res.code === 200) {
        fieldList.value = res.data;
        if (res.data && res.data.length > 0 && !checkedField.value.id) {
          checkedField.value = res.data[0];
        }
      }
    })
    .catch(() => {
      fieldList.value = [];
    });
};

const handleCheck = (item) => {
  checkedField.value = item;
};

const saveInfo = () => {
  if (!reviewFieldForm.value) {
    return;
  }
  reviewFieldForm.value.validate((valid) => {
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
  addPublishReviewField({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: dialogFormInfor.value,
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '添加成功',
      });
      showDialog.value = false;
      getFieldList();
    }
  });
};

const updateField = () => {
  updatePublishReviewField({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: dialogFormInfor.value,
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '修改成功',
      });
      showDialog.value = false;
      getFieldList();
    }
  });
};

const handleDelete = (item) => {
  ElMessageBox.confirm('是否确定删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deletePublishReviewField({
        params: {
          projectId: app.projectInfo?.projectId,
          id: item.id,
        },
      }).then((res) => {
        if (res.code === 200) {
          ElMessage({
            type: 'success',
            message: '删除成功',
          });
          checkedField.value = {
            id: '',
            fieldName: '',
          };
          getFieldList();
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

const cancel = () => {
  showDialog.value = false;
  dialogFormInfor.value = {};
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      const flag = route.meta.isPublishPlatform;
      if (app.projectInfo?.projectName === 'openEuler' && flag) {
        // openEuler社区跳转至openEuler社区定制版发布平台
        router.push({ name: 'openeulerPublishReview' });
        return;
      }
      getFieldList();
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.publish-setting-container {
  height: 100%;
  width: 100%;
  padding: 20px;
  .goback {
    display: flex;
    align-items: center;
    cursor: pointer;
    margin-bottom: 15px;
    width: 70px;
    .back-icon {
      margin-right: 6px;
    }
    &:hover {
      color: #4971ff;
    }
  }
  .main {
    height: calc(100% - 30px);
    display: flex;
    justify-content: space-between;
  }
  .flex-center {
    display: flex;
    align-items: center;
  }

  .left-part {
    height: 100%;
    width: 260px;
    background-color: #ffffff;
    padding: 15px;
    border-radius: 4px;
    .listBox {
      margin-bottom: 30px;
      &:last-child {
        margin-bottom: 0;
      }
    }
    .left-top {
      display: flex;
      justify-content: space-between;
      margin-bottom: 15px;
      .txt {
        color: #333333;
        font-weight: bold;
        font-size: 16px;
        img {
          margin-right: 8px;
        }
      }
      .el-button {
        padding: 6px;
      }
    }
    .left-list {
      .left-item {
        font-size: 16px;
        color: #333333;
        height: 45px;
        line-height: 45px;
        cursor: pointer;
        justify-content: space-between;
        .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          display: inline-block;
          background-color: #191a35;
          margin-right: 13px;
          margin-left: 4px;
        }
        .txt {
          width: 183px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          display: inline-block;
        }
        .icons {
          i {
            font-size: 14px;
            margin-left: 4px;
            color: #4971ff;
          }
        }
        &:hover,
        &.active {
          color: #4971ff;
          .dot {
            background-color: #4971ff;
          }
        }
      }
    }
  }
  .right-content {
    height: 100%;
    width: calc(100% - 280px);
    background-color: #ffffff;
    padding: 15px;
    border-radius: 4px;
  }
}
</style>
