<template>
  <el-dialog
    class="dialog-common"
    v-model="dialogConfigVisible"
    title="执行配置"
    width="1000"
  >
    <div class="wrap">
      <div class="build-config-title">任务信息</div>
      <el-form :model="form" label-width="auto" :inline="true">
        <el-form-item label="构建任务" class="mirror-name form-inline-width">
          <el-input disabled v-model="form.buildTaskName" />
        </el-form-item>
        <el-form-item label="镜像名称" class="form-inline-width">
          <el-input disabled v-model="form.imageName" />
        </el-form-item>
        <el-form-item label="归属组织" class="form-inline-width">
          <el-input disabled v-model="form.orgName" />
        </el-form-item>
        <el-form-item label="镜像版本" class="form-inline-width">
          <el-input disabled v-model="form.buildTag" />
        </el-form-item>
        <el-form-item label="工作目录" class="form-inline-width">
          <el-input disabled v-model="form.workDir" />
        </el-form-item>
        <el-form-item label="Dockerfile路径" class="form-inline-width">
          <el-input disabled v-model="form.dockerFilePath" />
        </el-form-item>
      </el-form>
      <el-form :model="jobDetailsObj" label-width="auto">
        <div class="build-config-title">代码源</div>
        <el-table :data="jobDetailsObj">
          <el-table-column label="名称" prop="url">
            <template #default="{ row }">
              <el-link @click="goToNotice(row.web_url)">{{ row.url }}</el-link>
            </template>
          </el-table-column>
          <el-table-column label="构建类型" prop="build_type" width="240px">
            <template #default="{ row }">
              <el-select v-model="row.build_type" placeholder="Select">
                <el-option
                  v-for="item in options"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="分支" fixed="right" width="240px">
            <template #default="{ row }">
              <el-input placeholder="请输入" v-model="row.branch" />
            </template>
          </el-table-column>
        </el-table>
        <!-- 折叠面板 -->
        <el-collapse class="no-border" v-model="expand">
          <el-collapse-item title="" name="1">
            <template #title>
              <div class="build-config-run-params">运行时参数</div>
            </template>
            <el-table :data="form2" max-height="500">
              <el-table-column label="名称" prop="name" width="300">
                <template #default="{ row }"
                  ><el-input placeholder="请输入" v-model="row.name"
                /></template>
              </el-table-column>
              <!-- <el-table-column label="类型">
                <template #default="{ row }">
                  <el-select v-model="row.type" placeholder="Select">
                    <el-option
                      v-for="item in options1"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </template>
              </el-table-column> -->
              <el-table-column label="参数值" fixed="right">
                <template #default="{ row }"
                  ><el-input placeholder="请输入" v-model="row.value"
                /></template>
              </el-table-column>
              <!-- <el-table-column label="参数描述" fixed="right">
                <template #default="{ row }"
                  ><el-input placeholder="请输入" v-model="row.fenzhi"
                /></template>
              </el-table-column> -->
              <el-table-column label="操作" fixed="right" width="100px">
                <template #default="{ $index }">
                  <el-icon class="add-params" @click="addParams"
                    ><Plus
                  /></el-icon>
                  <el-icon class="remove-params" @click="removeParams($index)"
                    ><Delete /></el-icon
                ></template>
              </el-table-column>
              <template #empty>
                <el-empty>
                  <el-button @click="addParams" type="primary"
                    >立即新建</el-button
                  >
                </el-empty>
              </template>
            </el-table>
          </el-collapse-item>
        </el-collapse>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="sure"> 确定 </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import { useAppStore } from '@/stores/app';
import { goToNotice } from '@/utils/until.js';
const { taskInfo } = defineProps(['taskInfo']);
const app = useAppStore();
import {
  jobDetail,
  configDetail,
  imageBuildTaskStart,
} from '@/api/MirrorImage/api';
const options = [
  {
    value: 'branch',
    label: '分支',
  },
  {
    value: 'Tag',
    label: 'Tag',
  },
  {
    value: 'CommitID',
    label: 'CommitID',
  },
];
const options1 = [
  {
    value: 'branch',
    label: '字符串',
  },
  {
    value: 'Tag',
    label: '枚举',
  },
  {
    value: 'CommitID',
    label: '自增长',
  },
];
const dialogConfigVisible = defineModel();
const form = reactive({
  name: '',
  region: '',
  date1: '',
  date2: '',
  delivery: false,
  type: [],
  resource: '',
  desc: '',
  buildConfig: [
    {
      name: 'cicd-demo',
      buildType: '',
      fenzhi: '',
    },
  ],
});
const form2 = reactive([]);
const emit = defineEmits(['updateImageList']);
const sure = () => {
  let scm = jobDetailsObj.value[0] || {};
  imageBuildTaskStart({
    data: {
      imageId: taskInfo.value.id,
      projectId: app.projectInfo?.projectId,
      jobId: taskInfo.value.buildTaskId,
      scm: {
        url: scm.url,
        scmType: scm.scm_type,
        webUrl: scm.web_url,
        branch: scm.branch,
        buildType: scm.build_type,
        buildTag: '',
      },
      parameter: form2.filter((x) => {
        return x.value !== '' && x.name !== '';
      }),
    },
  }).then((res) => {
    if (res.code === 200) {
      emit('updateImageList');
      dialogConfigVisible.value = false;
    } else {
      ElMessage.error(res.msg || '未知错误');
    }
  });
};
const cancel = () => {
  dialogConfigVisible.value = false;
};
const addParams = () => {
  form2.push({ name: '', value: '' });
};
const removeParams = (index) => {
  form2.splice(index, 1);
};
const jobDetailsObj = ref([]);
const expand = ref('');
// 获取构建任务详情
const getJobDetail = async () => {
  await jobDetail({
    data: {
      projectId: app.projectInfo?.projectId,
      buildTaskId: taskInfo.value.buildTaskId,
    },
  }).then((res) => {
    if (res.code === 200) {
      form.buildTaskName = res.data.jobName;
      if (res.data.parameters) {
        res.data.parameters.forEach((e) => {
          if (e.params && e.params.length > 0) {
            let obj = {};
            e.params.forEach((x) => {
              if (x.name === 'name') {
                obj.name = x.value;
              }
              if (x.name === 'defaultValue') {
                obj.value = x.value;
              }
            });
            form2.push(obj);
          }
        });
      }
      if (form2.length > 0) {
        expand.value = '1';
      }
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

      jobDetailsObj.value = res.data.scms;
    } else {
      ElMessage.error(res.msg || '未知错误');
    }
  });
};
// const getConfigDetail = async () => {
//   await configDetail({
//     data: {
//       projectId: app.projectInfo?.projectId,
//       id: taskInfo.value.id,
//     },
//   }).then((res) => {
//     if (res.code === 200) {
//       console.log(res);
//     } else {
//       ElMessage.error(res.msg || '未知错误');
//     }
//   });
// };
onMounted(() => {
  getJobDetail();
  // getConfigDetail();
});
</script>
<style lang="less" scoped>
.wrap {
  overflow: hidden;
}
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
.build-config-title {
  font-size: 14px;
  margin-bottom: 12px;
  font-weight: 700;
}
.build-config-run-params {
  font-size: 14px;
  font-weight: 700;
}
.no-border {
  border: none;
}
.form-inline {
  .el-input {
    --el-input-width: 220px;
  }
}
.el-dialog.dialog-common .el-dialog__body {
  overflow: hidden;
}
.add-params {
  font-size: 20px;
  margin-right: 20px;
}
.remove-params {
  font-size: 20px;
}
.form-inline-width {
  width: 445px;
}
</style>
