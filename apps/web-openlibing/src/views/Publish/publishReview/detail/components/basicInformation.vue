<template>
  <div class="basicInformation-content">
    <el-form
      :model="formInfo"
      label-width="auto"
      status-icon
      label-position="top"
      class="basicInformation-form"
    >
      <el-form-item label="创建人">
        <el-input v-model="formInfo.creatorName" disabled />
      </el-form-item>
      <el-form-item label="创建时间">
        <el-input v-model="formInfo.createTime" disabled />
      </el-form-item>
      <el-form-item label="产品名称">
        <el-input v-model="formInfo.productName" disabled />
      </el-form-item>
      <el-form-item label="版本号">
        <el-input v-model="formInfo.productVersion" disabled />
      </el-form-item>
      <el-form-item label="发布模板" class="row">
        <el-select
          v-model="formInfo.templateId"
          filterable
          @change="handleChange"
        >
          <el-option
            v-for="item in templateList"
            :key="item.id"
            :label="item.templateName"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="终端节点">
        <el-input
          v-model="formInfo.obsEndpoint"
          placeholder="请输入"
          @change="handleChange"
        />
      </el-form-item>
      <el-form-item label="桶名称">
        <el-input
          v-model="formInfo.obsBucketName"
          placeholder="请输入"
          @change="handleChange"
        />
      </el-form-item>
      <el-form-item label="发布路径">
        <el-radio-group
          v-model="formInfo.releaseMethod"
          @change="handleChange"
        >
          <el-radio :value="1">华为云流水线</el-radio>
          <el-radio :value="2">代码仓发行版</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item
        v-if="formInfo.releaseMethod === 1"
        label="流水线id"
      >
        <el-input v-model="formInfo.pipelineId" @change="handleChange" />
      </el-form-item>
      <el-form-item
        v-if="formInfo.releaseMethod === 2"
        label="代码仓地址"
      >
        <el-select
          v-model="formInfo.repoId"
          filterable
          @change="handleChange"
        >
          <el-option
            v-for="(item, index) in repoList"
            :key="index"
            :label="item.repoUrl"
            :value="item.repoId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="软件包/路径" class="row">
        <template #label>
          <span style="margin-right: 20px;">软件包/路径</span>
          <el-button
            type="primary"
            @click="showDialog = true"
          >
            选择
          </el-button>
        </template>
        <el-table
          :data="softwarePackageList"
          max-height="300px"
          show-overflow-tooltip
          style="width: 100%"
          class="table-common"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column label="序号" width="55">
            <template #default="scope">
              <span>{{ scope.$index + 1 }}</span>
            </template>
          </el-table-column>
          <el-table-column label="路径" prop="path"></el-table-column>
          <el-table-column label="操作" prop="operate" width="100">
            <template #default="scope">
              <el-icon
                v-uem-record="{ operationModule: '删除软件包路径' }"
                style="cursor: pointer;"
                @click="subSoftwarePath(scope.$index)"
              >
                <Delete />
              </el-icon>
            </template>
          </el-table-column>
        </el-table>
      </el-form-item>
      <el-form-item
        label="评审方式"
        class="row"
        @change="handleChange"
      >
        <el-radio-group v-model="formInfo.haveReview">
          <el-radio :value="1">线上评审</el-radio>
          <el-radio :value="2">线下评审</el-radio>
        </el-radio-group>
      </el-form-item>
      <reviewField
        v-if="formInfo.haveReview === 1"
        :expertList="userList"
        :currentReviewTemplateId="dataList.templateId"
        @selectChange="fieldSeleceChange"
      />

    </el-form>
    <el-dialog
      title="选择软件包路径"
      v-model="showDialog"
      destroy-on-close
      append-to-body
      width="1000px"
      :close-on-click-modal="false"
      class="dialog-common"
    >
      <softwarePath
        @cancel="showDialog = false"
        @getSoftwarePath="getSoftwarePath"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, toRefs, onMounted, watch } from 'vue';
import { useAppStore } from '@/stores/app';
const props = defineProps(['dataList']);
const emit = defineEmits(['dataChange', 'fieldDataChange']);
const { dataList } = toRefs(props);
const app = useAppStore();
import {
  getPublishReviewConfigRepoList,
  getPublishReviewConfigUserList,
} from '@/api/api';
import reviewField from '../../configReview/reviewField.vue';
import softwarePath from './softwarePath.vue';
import Empty from '@/components/Empty.vue';
import { Remove, Delete } from '@element-plus/icons-vue';
const templateList = ref([]);
const repoList = ref([]);
const userList = ref([]);
const formInfo = ref({
  softwarePackageList: []
});
const showDialog = ref(false);
const softwarePackageList = ref([]);

const getRepoOptions = () => {
  getPublishReviewConfigRepoList(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        repoUrl: '',
      },
    },
    {
      disabledLoading: true,
    },
  )
    .then((res) => {
      const { code, data } = res;
      if (code === 200) {
        repoList.value = data;
      } else {
        repoList.value = [];
      }
    })
    .catch(() => {
      repoList.value = [];
    });
};

const getUserOptions = () => {
  getPublishReviewConfigUserList(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        userName: '',
      },
    },
    {
      disabledLoading: true,
    },
  )
    .then((res) => {
      const { code, data } = res;
      if (code === 200) {
        userList.value = data;
      } else {
        userList.value = [];
      }
    })
    .catch(() => {
      userList.value = [];
    });
};

const handleChange = () => {
  emit('dataChange', formInfo.value);
};

const fieldSeleceChange = (data) => {
  emit('fieldDataChange', data);
};

const getSoftwarePath = (val) => {
  softwarePackageList.value = softwarePackageList.value.concat(val);
  // 去重
  softwarePackageList.value = Array.from(
    new Map(softwarePackageList.value.map(item => [item.path, item])).values()
  );
  handleSoftwarePathChange();
  showDialog.value = false;
};

const subSoftwarePath = (index) => {
  softwarePackageList.value.splice(index, 1);
  handleSoftwarePathChange();
};

const handleSoftwarePathChange = () => {
  formInfo.value.softwarePackageList = softwarePackageList.value.map(item => item.path);
  handleChange();
};

watch(
  () => dataList.value,
  () => {
    formInfo.value = {
      // ...formInfo.value,
      ...dataList.value,
    };
    softwarePackageList.value = dataList.value.softwarePackageList
      ? dataList.value.softwarePackageList.map(item => {
          return {
            path: item
          };
        })
        : []
  },
  {
    immediate: true,
  },
);

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      getRepoOptions();
      getUserOptions();
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.basicInformation-content{
  .el-form{
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    .el-form-item{
      width: calc(50% - 15px);
      &.row{
        width: 100%;
      }
    }
    .software-path{
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 12px;
      .el-input{
        margin-right: 30px;
      }
    }
  }
}
</style>

<style lang="less">
.basicInformation-content{
  .el-form{
    .el-form-item{
      .el-input.is-disabled{
        .el-input__wrapper{
          background-color: #ffffff;
        }
        .el-input__inner {
          -webkit-text-fill-color: #191919;
        }
      }
    }
  }
}
</style>
