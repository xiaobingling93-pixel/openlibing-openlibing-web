<template>
  <div class="basicInformation-content">
    <el-form
      :model="formInfo"
      label-width="auto"
      status-icon
      label-position="top"
      class="basicInformation-form"
      :disabled="isFormDisabled"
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
          placeholder=""
          @change="handleTemplateChange"
        >
          <el-option
            v-for="item in templateList"
            :key="item.id"
            :label="item.templateName"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <fieldset class="fieldset">
        <legend class="legend">
          <div class="legend-label">发布制品</div>
        </legend>
        <el-form-item label="发布内容" class="publish-info">
          <el-radio-group
            @change="changeDownloadType"
            v-model="formInfo.softwareDownloadType"
          >
            <el-radio :value="1">制品包</el-radio>
            <el-radio :value="2">源码包</el-radio>
          </el-radio-group>
        </el-form-item>
        <SubDetail class="publish-sub-detail" label="发布路径">
          <template #content>
            <template v-if="formInfo.softwareDownloadType === 1">
              <el-checkbox-group
                v-model="formInfo.releaseMethodList"
                @change="changeReleaseMethod"
                class="vertical-check-group"
              >
                <div class="check-row">
                  <el-checkbox value="1">
                    <span>自定义发布方式(华为云流水线)</span>
                  </el-checkbox>
                  <div
                    v-if="formInfo.releaseMethodList.includes('1')"
                    class="check-row-content"
                  >
                    <el-row :gutter="12" style="width: 100%">
                      <el-col :span="8">
                        <el-form-item
                          :required="getItemRequired('1')"
                          label="流水线"
                          class="inline-form-item"
                        >
                          <ConfigCloudPipelineSelect
                            v-model="cloudPipelineSelect"
                          />
                        </el-form-item>
                      </el-col>
                    </el-row>
                  </div>
                </div>
                <div class="check-row">
                  <el-checkbox value="2">
                    <span>代码仓发行版</span>
                  </el-checkbox>
                  <div
                    v-if="formInfo.releaseMethodList.includes('2')"
                    class="check-row-content"
                  >
                    <el-row :gutter="12" style="width: 100%">
                      <el-col :span="8">
                        <el-form-item
                          :required="getItemRequired('2')"
                          label="代码仓地址"
                          class="inline-form-item"
                        >
                          <el-select
                            v-model="formInfo.repoId"
                            filterable
                            placeholder="请选择代码仓地址"
                            @change="changeRepo"
                          >
                            <el-option
                              v-for="(item, index) in repoList"
                              :key="index"
                              :label="item.repoUrl"
                              :value="item.repoId"
                            />
                          </el-select>
                        </el-form-item>
                      </el-col>
                      <el-col :span="8">
                        <el-form-item
                          :required="getItemRequired('2')"
                          label="tag名称"
                          class="inline-form-item"
                        >
                          <el-input
                            v-model="formInfo.tagName"
                            @change="handleChange"
                            placeholder="请输入tag名称,最长不超过50个字符"
                          />
                        </el-form-item>
                      </el-col>
                      <el-col :span="8">
                        <el-form-item
                          :required="getItemRequired('2')"
                          label="tag描述"
                          class="inline-form-item"
                        >
                          <el-input
                            v-model="formInfo.tagMessage"
                            @change="handleChange"
                            placeholder="请输入tag描述"
                          />
                        </el-form-item>
                      </el-col>
                    </el-row>
                    <el-row :gutter="12" style="width: 100%">
                      <el-col :span="8">
                        <el-form-item
                          :required="getItemRequired('2')"
                          label="release名称"
                          class="inline-form-item"
                        >
                          <el-input
                            v-model="formInfo.releaseName"
                            @change="handleChange"
                            placeholder="名称"
                          />
                        </el-form-item>
                      </el-col>
                      <el-col :span="8">
                        <el-form-item
                          :required="getItemRequired('2')"
                          label="release描述"
                          class="inline-form-item"
                        >
                          <el-input
                            v-model="formInfo.releaseDescription"
                            @change="handleChange"
                            placeholder="描述"
                          />
                        </el-form-item>
                      </el-col>
                    </el-row>
                  </div>
                </div>
                <div class="check-row">
                  <el-checkbox value="3">
                    <span>PYPI</span>
                  </el-checkbox>
                  <div
                    v-if="formInfo.releaseMethodList.includes('3')"
                    class="check-row-content"
                  >
                    <el-row :gutter="12" style="width: 100%">
                      <el-col :span="8">
                        <el-form-item label="仓库地址" class="inline-form-item">
                          <el-select
                            v-model="formInfo.pypiRepoIds"
                            filterable
                            clearable
                            multiple
                            placeholder="请选择PYPI仓库地址"
                            @change="handleChange"
                          >
                            <template #label="row">
                              <span>{{
                                formInfo.centralRepoInfoList?.find(
                                  (item) => item.id === row.value,
                                )?.repoName
                              }}</span>
                            </template>
                            <el-option
                              v-for="(
                                item, index
                              ) in formInfo.centralRepoInfoList"
                              :key="index"
                              :label="`${item.repoName}(${item.repoUrl})`"
                              :value="item.id"
                            />
                          </el-select>
                        </el-form-item>
                      </el-col>
                    </el-row>
                  </div>
                </div>
              </el-checkbox-group>
            </template>
            <template v-else>
              <el-row :gutter="12" style="width: 100%">
                <el-col :span="8">
                  <el-form-item
                    required
                    label="代码仓地址"
                    class="inline-form-item"
                  >
                    <el-select
                      v-model="formInfo.repoId"
                      filterable
                      placeholder="请选择仓库"
                      @change="changeRepo"
                    >
                      <el-option
                        v-for="(item, index) in repoList"
                        :key="index"
                        :label="item.repoUrl"
                        :value="item.repoId"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item required class="inline-form-item radio-item">
                    <template #label>
                      <el-radio-group
                        v-model="formInfo.tagSource"
                        @change="changeTagSource"
                      >
                        <el-radio :label="1">分支</el-radio>
                        <el-radio :label="2">commitId</el-radio>
                      </el-radio-group>
                    </template>
                    <el-select
                      v-if="formInfo.tagSource === 1"
                      v-model="formInfo.tagSourceData"
                      filterable
                      placeholder="请选择分支信息"
                      @change="handleChange"
                    >
                      <el-option
                        v-for="(item, index) in branchList"
                        :key="index"
                        :label="item"
                        :value="item"
                      />
                    </el-select>
                    <el-input
                      v-else
                      v-model="formInfo.tagSourceData"
                      @change="handleChange"
                      filterable
                      placeholder="请输入commitId信息"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item
                    required
                    label="tag名称"
                    class="inline-form-item"
                  >
                    <el-input
                      v-model="formInfo.tagName"
                      @change="handleChange"
                      placeholder="请输入tag名称,最长不超过50个字符"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="12" style="width: 100%">
                <el-col :span="8">
                  <el-form-item
                    required
                    label="tag描述"
                    class="inline-form-item"
                  >
                    <el-input
                      v-model="formInfo.tagMessage"
                      @change="handleChange"
                      placeholder="请输入tag描述"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item
                    required
                    label="release名称"
                    class="inline-form-item"
                  >
                    <el-input
                      v-model="formInfo.releaseName"
                      @change="handleChange"
                      placeholder="请输入release名称"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item
                    required
                    label="release描述"
                    class="inline-form-item"
                  >
                    <el-input
                      v-model="formInfo.releaseDescription"
                      @change="handleChange"
                      placeholder="请输入release描述"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
            </template>
          </template>
        </SubDetail>
        <el-form-item
          v-if="formInfo.softwareDownloadType === 1"
          label="桶名称"
          class="publish-info"
        >
          <el-select
            v-model="formInfo.obsBucketName"
            filterable
            placeholder="请选择obs桶"
            style="width: 30%"
            @change="handleChange"
          >
            <el-option
              v-for="(item, index) in obsBucketList"
              :key="index"
              :label="item.bucketName"
              :value="item.bucketName"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="软件包/路径" class="row">
          <template #label>
            <span style="margin-right: 20px">软件包/路径</span>
            <template v-if="dataList.reviewStatus === -1">
              <el-button
                v-if="formInfo.softwareDownloadType !== 2"
                type="primary"
                @click="openDialog"
              >
                选择
              </el-button>
            </template>
          </template>
          <el-table
            :data="scanVirusScanVoList"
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
            <el-table-column label="路径" prop="filePath" />
            <el-table-column label="大小" prop="contentLengthStr" />
            <el-table-column label="最后修改时间" prop="lastModified" />
            <el-table-column label="病毒扫描结果" prop="scanResult">
              <template #default="{ row }">
                <div
                  class="status-result"
                  :class="getResultStatus('virus', row.scanResult)?.class"
                >
                  {{ getResultStatus('virus', row.scanResult)?.name }}
                </div>
              </template>
            </el-table-column>
            <el-table-column label="病毒扫描详情" prop="scanDetails" />
            <el-table-column label="完整性验证结果" prop="integrityCheck">
              <template #default="{ row }">
                <div
                  class="status-result"
                  :class="getResultStatus('int', row.integrityCheck)?.class"
                >
                  {{ getResultStatus('int', row.integrityCheck)?.name }}
                </div>
              </template>
            </el-table-column>
            <el-table-column label="sha256值" prop="sha256Sum" />
            <el-table-column label="验证时间" prop="updateTime" />
            <el-table-column
              v-if="isDataOwner && dataList.reviewStatus === -1"
              label="操作"
              prop="operate"
              width="100"
            >
              <template #default="scope">
                <el-tooltip
                  v-if="isFormDisabled"
                  effect="dark"
                  content="软件包扫描进行中"
                  placement="top"
                >
                  <el-icon color="#aaa" style="cursor: not-allowed">
                    <Delete />
                  </el-icon>
                </el-tooltip>
                <el-icon
                  v-else
                  v-uem-record="{ operationModule: '删除软件包路径' }"
                  style="cursor: pointer"
                  @click="subSoftwarePath(scope.$index)"
                >
                  <Delete />
                </el-icon>
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>
      </fieldset>
      <el-form-item label="评审方式" class="row" @change="handleChange">
        <el-radio-group v-model="formInfo.haveReview">
          <el-radio :value="1">线上评审</el-radio>
          <el-radio :value="2">线下评审</el-radio>
        </el-radio-group>
      </el-form-item>
      <reviewField
        v-if="formInfo.haveReview === 1 && !(dataList?.reviewStatus > -1)"
        :expert-list="userList"
        :current-review-template-id="dataList.templateId"
        :field-item-list="dataList.fieldItemList"
        @select-change="fieldSelectChange"
      />
    </el-form>
    <el-dialog
      title="选择软件包路径"
      v-model="showDialog"
      destroy-on-close
      append-to-body
      width="80%"
      :close-on-click-modal="false"
      class="dialog-common"
    >
      <softwarePath
        :bucket-name="formInfo.obsBucketName"
        @cancel="showDialog = false"
        @get-software-path="getSoftwarePath"
      />
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref, toRefs, watch, inject } from 'vue';

import {
  getPublishReviewConfigRepoList,
  getPublishReviewConfigUserList,
  getPublishReviewTemplateData,
  obsInfoQueryBucketAxios,
  queryRepoBranchListAxios,
} from '@/api/api';
import Empty from '@/components/Empty.vue';
import { useAppStore } from '@/stores/app';
import { formatBytes } from '@/utils/tools.js';
import { Delete } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import _ from 'lodash';

import reviewField from '../../configReview/reviewField.vue';
import SubDetail from '../components/subDetail.vue';
import softwarePath from './softwarePath.vue';
import ConfigCloudPipelineSelect from '../../components/ConfigCloudPipelineSelect.vue';

const props = defineProps(['dataList']);
const emit = defineEmits(['dataChange', 'fieldDataChange', 'templateIdChange']);
const { dataList } = toRefs(props);

const saveLoading = inject('reviewSaveLoadingInjectionKey', ref(false));
const submitLoading = inject('reviewSubmitLoadingInjectionKey', ref(false));

const app = useAppStore();
const templateList = ref([]);
const repoList = ref([]);
const userList = ref([]);
const obsBucketList = ref([]);
const branchList = ref([]);
const formInfo = ref({
  scanVirusScanVoList: [],
  obsBucketName: '',
  templateId: '',
  releaseMethodList: [],
});
const cloudPipelineSelect = computed({
  get: () => {
    if (!formInfo.value?.pipelineId) {
      return undefined;
    }
    return {
      value: formInfo.value.pipelineId,
      label: formInfo.value.pipelineName || formInfo.value.pipelineId,
    };
  },
  set: (val) => {
    formInfo.value = {
      ...formInfo.value,
      pipelineId: val?.value || '',
      pipelineName: val?.label || val?.value || '',
    }
    handleChange();
  }
});
const showDialog = ref(false);
const scanVirusScanVoList = ref([]);
const initFlag = ref(true);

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
      repoList.value = code === 200 ? data : [];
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
      userList.value = code === 200 ? data : [];
      userList.value = userList.value.filter(i => i.userId !== app.loginInfo?.openLiBingUserInfo?.userId);
    })
    .catch(() => {
      userList.value = [];
    });
};

const getTemplateData = () => {
  getPublishReviewTemplateData(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        pageNum: 1,
        pageSize: 100,
        groupId: '',
        templateName: '',
      },
    },
    {
      disabledLoading: true,
    },
  ).then((res) => {
    const { code, data } = res;
    if (code === 200) {
      const { list } = data;
      templateList.value = list;
    }
  });
};

const changeDownloadType = (val) => {
  formInfo.value.scanVirusScanVoList = [];
  if (val === 1) {
    formInfo.value.releaseMethodList = ['2'];
    formInfo.value.releaseMethod = '2';
    formInfo.value.pipelineId = '';
    formInfo.value.pypiRepoIds = [];
  } else {
    formInfo.value.releaseMethod = '2';
  }
  handleChange();
};

const changeRepo = () => {
  queryBranchList();
  handleChange();
};

const changeReleaseMethod = () => {
  formInfo.value.releaseMethod =
    formInfo?.value?.releaseMethodList?.join(',') || '';
  handleChange();
};

const changeTagSource = (value) => {
  formInfo.value.tagSourceData = '';
  if (value === 1) {
    queryBranchList();
  }
  handleChange();
};

const handleChange = () => {
  emit('dataChange', formInfo.value);
};

const fieldSelectChange = (data) => {
  emit('fieldDataChange', data);
};

const getSoftwarePath = (val) => {
  scanVirusScanVoList.value = scanVirusScanVoList.value.concat(val);
  scanVirusScanVoList.value = [
    ...new Map(
      scanVirusScanVoList.value.map((item) => [item.filePath, item]),
    ).values(),
  ];
  handleSoftwarePathChange();
  showDialog.value = false;
};

const getResultStatus = (type, status) => {
  // type: virus/int
  if (type === 'virus' && !status) {
    if (dataList.value?.virusScanStatus === 1) {
      return {
        name: '扫描中',
        class: 'notVerified',
      };
    }
  }
  const nameMap = {
    success: '成功',
    failed: '失败',
    NotVerified: formInfo.value.softwareDownloadType === 1 ? '校验中' : '--',
  };
  const classMap = {
    success: 'success',
    failed: 'failed',
    NotVerified: formInfo.value.softwareDownloadType === 1 ? 'notVerified' : '',
  };
  return {
    name: nameMap[status],
    class: classMap[status]
  }
};

const subSoftwarePath = (index) => {
  scanVirusScanVoList.value.splice(index, 1);
  handleSoftwarePathChange();
};

const handleSoftwarePathChange = () => {
  formInfo.value.scanVirusScanVoList = _.cloneDeep(scanVirusScanVoList.value);
  handleChange();
};

const openDialog = () => {
  if (!formInfo.value.obsBucketName) {
    ElMessage({
      type: 'warning',
      message: '请输入桶名称',
    });
    return;
  }
  showDialog.value = true;
};

const handleTemplateChange = () => {
  const templateInfo = templateList.value.find(item => item.id === formInfo.value.templateId);
  emit('templateIdChange', templateInfo);
};

const getItemRequired = (value) => {
  return formInfo.value.releaseMethodList?.includes(value);
};

const queryObsBucket = () => {
  obsBucketList.value = [];
  const param = {
    pageNum: 1,
    pageSize: 100,
    projectId: app.projectInfo.projectId,
  };
  obsInfoQueryBucketAxios(
    {
      data: { ...param },
    },
    {
      disabledLoading: true,
    },
  ).then((res) => {
    if (res.code === 200) {
      obsBucketList.value = res?.data?.data || [];
    }
  });
};

const queryBranchList = () => {
  branchList.value = [];
  if (!formInfo.value.repoId) {
    return;
  }
  queryRepoBranchListAxios(
    {
      params: {
        repoId: formInfo.value.repoId,
        branchName: '',
      },
    },
    {
      disabledLoading: true,
    },
  ).then((res) => {
    if (res.code === 200) {
      branchList.value = res.data || [];
    }
  });
};

const isVirusScanning = computed(
  () => dataList.value?.virusScanStatus === 1
);

const isDataOwner = computed(
  () => dataList.value?.creatorId === app?.user?.userId
);

const isFormDisabled = computed(() => {
  if (!isDataOwner.value) {
    // 非当前用户数据不可编辑
    return true;
  }
  if (saveLoading.value || submitLoading.value) {
    // http请求中
    return true;
  }
  if (isVirusScanning.value) {
    // 软件扫描进行中
    return true;
  }
  // 已提交评审
  return dataList.value?.reviewStatus !== -1;
});

watch(
  () => dataList.value,
  (val) => {
    scanVirusScanVoList.value = _.cloneDeep(
      val?.scanVirusScanVoList?.map((item) => {
        return {
          ...item,
          contentLengthStr: formatBytes(item.contentLength),
        };
      }) || [],
    );
    if (
      (initFlag.value && formInfo.value.softwareDownloadType) ||
      val.repoId !== dataList.value?.repoId
    ) {
      initFlag.value = false;
      formInfo.value.repoId = dataList.value?.repoId || '';
      queryBranchList();
    }
    formInfo.value = {
      ...val,
    };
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
      getTemplateData();
      queryObsBucket();
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.basicInformation-content {
  width: 100%;
  .fieldset {
    width: 100%;
    padding: 15px 20px;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    margin-bottom: 20px;
    display: flex;
    flex: 1;
    min-width: 0;
    flex-wrap: wrap;
    justify-content: space-between;
    .legend {
      display: flex;
      align-items: center;
      padding: 0 15px;
      .legend-label {
        color: #333333;
        font-weight: 700;
        display: flex;
        align-items: center;
      }
    }
  }
  .publish-sub-detail {
    margin-bottom: 10px;
    width: 100%;
  }
  .el-form {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    .el-form-item {
      width: calc(50% - 15px);
      &.row {
        width: 100%;
      }
    }
    .publish-info {
      width: 100%;
    }
    .software-path {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 12px;
      .el-input {
        margin-right: 30px;
      }
    }
    .vertical-check-group {
      width: 100%;
      display: flex;
      flex-direction: column;
      .check-row {
        width: 100%;
        display: flex;
        flex-direction: column;
        .el-checkbox {
          width: 250px;
        }
        .check-row-content {
          width: 100%;
          margin-top: 5px;
        }
      }
    }
    .inline-form-item {
      width: 80%;
      &.radio-item {
        :deep(.el-form-item__label) {
          margin-bottom: -2px;
        }
      }
    }
  }
  .table-common {
    :deep(.cell) {
      .status-result {
        border-radius: 10px;
        padding: 0 5px;
        &.success {
          background-color: #41cf79;
          color: white;
        }
        &.failed {
          background-color: #f06077;
          color: white;
        }
        &.notVerified {
          background-color: #409eff;
          color: white;
        }
      }
    }
  }
}
</style>

<style lang="less">
.basicInformation-content {
  .el-form {
    .el-form-item {
      .el-select__wrapper.is-disabled {
        background-color: #ffffff;
        -webkit-text-fill-color: #191919;
      }

      .el-input.is-disabled {
        .el-input__wrapper {
          background-color: #ffffff;
        }

        .el-input__inner {
          -webkit-text-fill-color: #191919;
        }
      }

      .el-radio__input.is-disabled + span.el-radio__label {
        color: #191919;
      }

      margin-bottom: 10px;
    }
  }
}
</style>
