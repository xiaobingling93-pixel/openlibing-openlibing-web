<template>
  <el-dialog
    class="dialog-common"
    v-model="dialogConfigVisible"
    :title="configDialog.title"
    width="800"
  >
    <el-form
      :model="form"
      label-width="auto"
      :rules="rules"
      ref="createImageForm"
    >
      <el-form-item label="构建任务" class="mirror-name" prop="buildTaskId">
        <!-- <div> -->
        <el-input
          v-model="form.buildTaskName"
          placeholder="请选择关联的构建任务"
        />
        <div @click="showSearch" class="mirror-name-mask"></div>
        <!-- </div> -->
      </el-form-item>
      <el-form-item label="镜像名称">
        <el-input disabled v-model="form.imageName" />
      </el-form-item>
      <el-form-item label="归属组织">
        <el-input disabled v-model="form.orgName" />
      </el-form-item>
      <el-form-item label="镜像版本" v-if="editFlag">
        <el-input v-model="form.buildTag" />
      </el-form-item>
      <el-form-item label="工作目录" v-if="editFlag">
        <el-input v-model="form.workDir" />
      </el-form-item>
      <el-form-item label="Dockerfile路径" v-if="editFlag">
        <el-input v-model="form.dockerFilePath" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogConfigVisible = false">取消</el-button>
        <el-button type="primary" @click="submit"> 确定 </el-button>
      </div>
    </template>
    <el-dialog
      class="dialog-common"
      v-model="innerVisible"
      width="1000"
      title="选择构建任务"
      append-to-body
    >
      <div class="nj-flex-center search-box">
        <el-input
          @keydown.enter="search"
          placeholder="请输入任务名称"
          v-model="mirrorName"
          class="mirror-input-name"
        />
        <el-button type="primary" @click="search">搜索</el-button>
      </div>
      <el-table
        v-if="innerVisible"
        class="table-common"
        :data="mirrorTableData"
        style="width: 100%"
        max-height="600px"
        highlight-current-row
        @row-click="handleCurrentSelect"
        @sort-change="sortChange"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          v-for="columnItem in mirrorTableColumn"
          :key="columnItem.prop"
          :column-key="columnItem.prop"
          :label="columnItem.label"
          :prop="columnItem.prop"
          :width="columnItem.width"
          :sortable="columnItem.sortable"
        >
          <template #default="{ row }">
            <div v-if="columnItem.prop === 'select'">
              <el-radio v-model="selectBuildId" :label="row.id">
                &nbsp;
              </el-radio>
            </div>
            <div v-else-if="columnItem.prop === 'last_build_time'">
              <div>
                <div class="nj-flex-center">
                  <el-icon size="14"><Calendar /></el-icon>
                  <span class="ml-5">
                    <div v-if="row.last_build_time">
                      {{
                        dayjs(row.last_build_time).format('YYYY-MM-DD HH:mm:ss')
                      }}
                    </div>
                    <div v-else>--</div>
                  </span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="pagination.total > 0" class="pagination-common">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.pageNum"
          :page-sizes="pagination.pageSizes"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          layout="sizes, total, prev, pager, next"
        />
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="innerVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSelectTask"> 确定 </el-button>
        </div>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue';
import {
  imageCreate,
  imageJobList,
  jobDetail,
  configDetail,
  imageConfigUpdate,
} from '@/api/MirrorImage/api';
import { ElMessage } from 'element-plus';
import { useAppStore } from '@/stores/app';
import dayjs from 'dayjs';
import Empty from '@/components/Empty.vue';
const app = useAppStore();
const dialogConfigVisible = defineModel();
const { configDialog } = defineProps(['configDialog']);
const editFlag = computed(() => {
  return configDialog.type === 'edit';
});
const mirrorTableColumn = ref([
  {
    label: '',
    prop: 'select',
    width: '50',
  },
  {
    label: '任务名称',
    prop: 'job_name',
  },
  {
    label: '最后构建时间',
    prop: 'last_build_time',
    sortable: 'custom',
  },
]);
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});
const handleSizeChange = (val) => {
  mirrorTableLoading.value = true;
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getImageJobList();
};

const handleCurrentChange = (val) => {
  mirrorTableLoading.value = true;
  pagination.value.pageNum = val;
  getImageJobList();
};
const rules = reactive({
  buildTaskId: [
    { required: true, message: '请选择关联任务', trigger: 'change' },
  ],
});
// 弹出搜索弹窗
const innerVisible = ref(false);
const showSearch = () => {
  selectBuildId.value = '';
  selectBuildTask.value = {};
  innerVisible.value = true;
  getImageJobList();
};
const createImageForm = ref(null);
// 创建镜像
const emit = defineEmits(['updateImageList']);
const submit = () => {
  createImageForm.value.validate((valid, fields) => {
    if (valid) {
      if (!form.imageName) {
        ElMessage.error('无法关联：请在构建任务中添加并执行‘上传镜像至 SWR');
      } else {
        // 创建
        if (configDialog.type === 'add') {
          imageCreate({ data: form })
            .then((res) => {
              if (res.code === 200) {
                // 创建成功
                ElMessage.success(res.msg || '创建成功');
                dialogConfigVisible.value = false;
                emit('updateImageList');
              }
              mirrorTableLoading.value = false;
            })
            .catch(() => {
              mirrorTableLoading.value = false;
            });
        } else {
          Object.assign(form, { imageId: configDialog.row.id });
          imageConfigUpdate({ data: form })
            .then((res) => {
              if (res.code === 200) {
                ElMessage.success(res.msg || '配置成功');
                dialogConfigVisible.value = false;
                emit('updateImageList');
              }
              mirrorTableLoading.value = false;
            })
            .catch(() => {
              mirrorTableLoading.value = false;
            });
        }
      }
    }
  });
};
// 查询构建任务列表
const mirrorTableData = ref([]);
const mirrorTableLoading = ref(false);
const mirrorName = ref('');
const getImageJobList = () => {
  console.log(123);
  const params = {
    projectId: app.projectInfo?.projectId,
    pageNumber: pagination.value.pageNum,
    pageSize: pagination.value.pageSize,
    jobNameContain: mirrorName.value,
    ...filterObj,
  };
  mirrorTableLoading.value = true;
  imageJobList({ data: params })
    .then((res) => {
      if (res.code === 200) {
        mirrorTableData.value = res.data.job_list;
        pagination.value.total = res.data.total;
      }
      mirrorTableLoading.value = false;
    })
    .catch(() => {
      mirrorTableData.value = [];
      pagination.value.total = 0;
      mirrorTableLoading.value = false;
    });
};
// 搜索
const search = () => {
  getImageJobList();
};
// 表单
const form = reactive({
  projectId: app.projectInfo?.projectId,
  buildTaskId: '',
  buildTaskName: '',
  imageName: '',
  orgName: '',
  region: '',
  buildTaskStatus: '',
  hwProjectId: '',
  hwBuildProjectId: '',
  workDir: '',
});
const selectBuildId = ref('');
const selectBuildTask = ref({});
// 创建镜像记录   /create  必填入参，openlibing项目id（ProjectId），关键构建任务id（buildTaskId），任务名称（buildTaskName），镜像名称(imageName)，所属组织（orgName），构建任务推送区域（Region），构建任务启用/禁用状态（buildTaskStatus，1或者0,1 是启用）
const handleCurrentSelect = (val) => {
  selectBuildId.value = val.id;
  selectBuildTask.value = val;
};
const handleSelectTask = () => {
  if (selectBuildId.value) {
    form.buildTaskName = selectBuildTask.value.job_name;
    form.buildTaskId = selectBuildTask.value.id;
    form.buildTaskStatus = !selectBuildTask.value.disabled;
    form.hwProjectId = selectBuildTask.value.project_id;
    getJobDetail(form.buildTaskId);
  }
  innerVisible.value = false;
};
// 获取构建任务详情
// const details = reactive({});
const getJobDetail = async (buildTaskId) => {
  // mirrorTableLoading.value = true;
  await jobDetail({
    data: {
      projectId: app.projectInfo?.projectId,
      buildTaskId: buildTaskId,
    },
  })
    .then((res) => {
      // mirrorTableLoading.value = false;
      if (res.code === 200) {
        // details = res.data;
        if (res.data.steps && res.data.steps.length > 0) {
          let obj = res.data.steps[0].properties;
          form.imageName = obj.imageName;
          form.orgName = obj.organization;
          form.region = obj.selectRegion;
          form.dockerFilePath = obj.dockerFilePath;
          form.buildTag = obj.tag;
          form.workDir = obj.contextPath;
        } else {
          form.imageName = '';
          form.orgName = '';
          form.region = '';
          form.dockerFilePath = '';
          form.buildTag = '';
          form.workDir = '';
        }
        // jobDetailsObj.value = res.data.result.scms;
      } else {
        ElMessage.error(res.msg || '未知错误');
      }
    })
    .catch(() => {
      // mirrorTableLoading.value = false;
    });
};
const getConfigDetails = () => {
  configDetail({
    data: {
      id: configDialog.id,
    },
  })
    .then((res) => {
      // mirrorTableLoading.value = false;
      if (res.code === 200) {
        if (res.data.steps && res.data.steps.length > 0) {
          let obj = res.data.steps[0].properties;
          form.imageName = obj.imageName;
          form.orgName = obj.organization;
          form.region = obj.selectRegion;
          form.dockerFilePath = obj.dockerFilePath;
          form.buildTag = obj.tag;
        } else {
          form.imageName = '';
          form.orgName = '';
          form.region = '';
          form.dockerFilePath = '';
          form.buildTag = '';
        }
        // jobDetailsObj.value = res.data.result.scms;
      } else {
        ElMessage.error(res.msg || '未知错误');
      }
    })
    .catch(() => {
      // mirrorTableLoading.value = false;
    });
};
// 排序
// 列表排序
let filterObj = {};
const sortChange = (val) => {
  if (val.order) {
    filterObj = {
      sortField: 'lastBuildTime',
      sortOrder: val.order === 'ascending' ? 'ASC' : 'DESC',
    };
  } else {
    filterObj = {};
  }
  getImageJobList();
};
onMounted(() => {
  // 查询配置详情
  if (configDialog.type === 'edit' && configDialog.row.buildTaskId) {
    form.buildTaskName = configDialog.row.buildTaskName;
    form.buildTaskId = configDialog.row.buildTaskId;
    form.buildTaskStatus = configDialog.row.buildTaskStatus;
    // form.hwProjectId = selectBuildTask.value.project_id;
    getJobDetail(configDialog.row.buildTaskId, 'edit');
  }
});
</script>
<style lang="less" scoped>
.mirror-name {
  position: relative;
}
.mirror-name-mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}
.search-box {
  margin-bottom: 10px;
  width: 300px;
}
.mirror-input-name {
  margin-right: 5px;
}
.nj-flex-center {
  display: flex;
  align-items: center;
}
</style>
