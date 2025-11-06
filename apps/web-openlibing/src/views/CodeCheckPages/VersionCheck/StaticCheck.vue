<template>
  <div class="container-static-check">
    <el-form label-width="auto" :model="formInline" class="el-form">
      <el-row :gutter="20" style="margin-right: 0; width: 100%">
        <el-col :span="4">
          <el-form-item :label="$t('common.repo')">
            <el-select
              style="width: 100%"
              filterable
              @change="handleRepoChanged"
              v-model="formInline.repoName"
              :placeholder="$t('home.hint.plzSelectRepo')"
              clearable
            >
              <el-option
                v-for="(item, index) of repoList"
                :key="`${item}/${index}`"
                :label="item"
                :value="item"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item :label="$t('home.branch')">
            <el-select
              style="width: 100%"
              filterable
              @change="handleBranchChanged"
              v-model="formInline.branch"
              :placeholder="$t('home.hint.plzSelectBranch')"
              clearable
            >
              <el-option
                v-for="(item, index) in branchOptions"
                :key="`${item}/${index}`"
                :label="item"
                :value="item"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item :label="$t('daily.date')">
            <el-date-picker
              style="width: 100%"
              v-model="formInline.time"
              type="datetimerange"
              :range-separator="$t('daily.to')"
              :start-placeholder="$t('daily.start')"
              :end-placeholder="$t('daily.end')"
              value-format="YYYY-MM-DD HH:mm:ss"
              :picker-options="pickerOptions"
              @change="handleTimeChange"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="10" class="head-right-options">
          <div class="header-option" @click="goPath">
            <el-icon size="16">
              <Stamp />
            </el-icon>
            {{ $t('staticCheck.reviewInfor') }}
          </div>
          <TableSetting
            :columns="fullColumns"
            @changeColumn="changeColumn"
            :mark="'full'"
          >
          </TableSetting>
        </el-col>
      </el-row>
    </el-form>
    <div class="view-container">
      <StaticCheckList ref="staticCheckListRef" :tableCol="tableCol" />
    </div>
  </div>
</template>

<script>
import { mapState } from 'pinia';
import { Stamp } from '@element-plus/icons-vue';
import TableSetting from '../TableSetting.vue';
import StaticCheckList from './StaticCheckList.vue';
import { useAppStore } from '@/stores/app.ts';
import { fullColumns } from '@/views/CodeCheckPages/tableConfig.ts';
import {
  formInlineVersion,
  resetFormInline,
  getSelect,
} from '@/views/CodeCheckPages/shared.ts';

const pickerOptions = {
  shortcuts: [
    {
      text: '最近一个月',
      onClick(picker) {
        const end = new Date();
        const start = new Date();
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
        picker.$emit('pick', [start, end]);
      },
    },
    {
      text: '最近三个月',
      onClick(picker) {
        const end = new Date();
        const start = new Date();
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
        picker.$emit('pick', [start, end]);
      },
    },
    {
      text: '最近一年',
      onClick(picker) {
        const end = new Date();
        const start = new Date();
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 365);
        picker.$emit('pick', [start, end]);
      },
    },
  ],
};

export default {
  name: 'incrementCheck-Home',
  setup() {
    return {
      fullColumns,
      formInline: formInlineVersion,
      pickerOptions,
    };
  },
  data() {
    return {
      tableCol: [],
      lock: false,
      authOptions: [
        {
          label: 'Login',
          value: '',
        },
      ],
      formLabelAlign: {
        name: '',
        region: '',
        type: '',
      },
      branchOptions: [],
      sigList: [],
      repoList: [],
      isDisabled: false,
      selectAllList: [],
      targetDomain: {},
    };
  },
  components: {
    StaticCheckList,
    TableSetting,
    Stamp,
  },
  computed: {
    ...mapState(useAppStore, ['projectInfo']),
    isCompile() {
      return this.$route.path === '/compile/compileresult';
    },
  },
  methods: {
    changeColumn(col) {
      this.tableCol = col;
    },
    handleTimeChange() {
      this.$refs['staticCheckListRef']?.triggerFormInlineChange();
    },
    goPath() {
      this.$router.push({ name: 'versionCheckReview' }); // selfShieldData.vue
    },
    handleBranchChanged() {
      this.$refs['staticCheckListRef']?.triggerFormInlineChange();
    },
    handleRepoChanged() {
      this.branchOptions = [];
      this.formInline.branch = '';
      this.branchOptions = [
        ...(this.targetDomain[this.formInline.repoName] || []),
      ].sort((v1, v2) => {
        let keyA = v1.toUpperCase();
        let keyB = v2.toUpperCase();
        return keyA > keyB ? 1 : -1;
      });
      this.$refs['staticCheckListRef']?.triggerFormInlineChange();
    },

    async handleSelectPro(projectId, projectName) {
      const resp = await getSelect({
        type: 'code_detail',
        isTrue: true, // ??????
        // 已经改用ID查询，name应该不用了
        projectName,
        projectId,
      });
      this.targetDomain = resp?.data || [];
      try {
        this.repoList = [];
        this.repoList = Object.keys(this.targetDomain).sort((v1, v2) => {
          let keyA = v1.toUpperCase();
          let keyB = v2.toUpperCase();
          return keyA > keyB ? 1 : -1;
        });
        this.branchOptions = [];
        this.formInline.branch = '';
        this.formInline.repoName = '';
        this.$refs['staticCheckListRef']?.triggerFormInlineChange();
      } catch (error) {
        this.$refs['staticCheckListRef']?.triggerFormInlineChange();
      }
    },
  },
  created() {
    this.checkType = this.isCompile ? '编译型检查' : '普通检查';
  },
  watch: {
    projectInfo: {
      handler: function (nv, ov) {
        if (!nv?.projectId || ov?.projectId === nv.projectId) {
          return;
        }
        resetFormInline(this.formInline);
        this.repoList = [];
        this.branchOptions = [];
        // init
        this.formInline.projectName = nv.projectName;
        this.formInline.projectId = `${nv.projectId}`;
        this.handleSelectPro(nv.projectId, nv.projectName);
      },
      deep: true,
      immediate: true,
    },
  },
};
</script>
<style lang="less" scoped>
@import '@/assets/css/shared/majun/code_check_header.less';

.container-static-check {
  height: 100%;
  overflow-y: auto;
  width: 100%;
  background-color: #fff;
  padding: 20px 20px 15px;
  .el-form {
    display: flex;
    .el-form-type {
      flex-shrink: 0;
      margin-right: 20px;
    }
  }
  .el-form-item {
    margin-bottom: 12px;
    :deep(.el-form-item__content) {
      display: flex;
    }
  }
  .container-header {
    justify-content: flex-start;
    flex-wrap: wrap;
    min-height: 100px;
    // margin-left: -30px;
    > div {
      &.select-item {
        margin-left: 30px;
        margin-bottom: 18px;
      }
      &.right {
        .login {
          margin-left: 15px;
        }
      }
    }
  }
  .list {
    .ci-number {
      color: rgb(19, 135, 255);
      text-decoration: underline;
      &:hover {
        cursor: pointer;
      }
    }
  }
  .pagination {
    margin-top: 35px;
    justify-content: flex-end;
  }
}

.judge-btn-inline {
  margin-right: 20px;
  padding: 8px 10px;
  display: inline-block;
  vertical-align: top;
}

.head-right-options {
  display: flex;
  justify-content: flex-end;
}
.header-option {
  margin-right: 16px;
  height: 32px;
  display: flex;
  align-items: center;
  color: #000;
  cursor: pointer;
  i {
    margin-right: 4px;
  }
}
</style>
