<template>
  <div class="container-static-check">
    <el-form :model="formInline">
      <el-row :gutter="20" style="width:calc(100% + 10px)">
        <el-col :span="4">
          <el-form-item :label="$t('common.repo')">
            <el-select
              filterable
              @change="handleRepoChanged"
              v-model="formInline.repoName"
              :placeholder="$t('home.hint.plzSelectRepo')"
              clearable
              style="width:100%"
            >
              <el-option
                v-for="(item, index) of repoList"
                :key="`${item}/${index}`"
                :label="item"
                :value="item"
              >
              </el-option>
            </el-select>
            <!-- 分支 -->
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item :label="$t('CVETable.branchFrom')">
            <el-select
              filterable
              @change="handleBranchChanged"
              v-model="formInline.branch"
              :placeholder="$t('home.hint.plzSelectBranch')"
              clearable
              style="width:100%"
            >
              <template v-for="(item, index) in branchOptions">
                <el-option
                  v-if="item"
                  :key="`${item}/${index}`"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </template>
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
              :picker-options="pickerOptions"
              value-format="YYYY-MM-DD HH:mm:ss"
              @change="handleTimeChange"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item :label="$t('daily.mrId')">
            <el-input
              :placeholder="$t('home.hint.plzInputPR')"
              v-model="formInline.mrId"
              @change="handlePrChanged"
              clearable
            >
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6" class="head-right-options">
          <div class="header-option" @click="goPath">
            <el-icon size="16">
              <Stamp />
            </el-icon>
            {{ $t('staticCheck.reviewInfor') }}
          </div>
          <TableSetting
            :columns="columns"
            @changeColumn="changeColumn"
            :mark="'inc'"
          >
          </TableSetting>
        </el-col>
      </el-row>
      <!-- 仓库 -->
    </el-form>
    <div class="view-container">
      <IncrementCheckList ref="incrementCheckList" :tableCol="tableCol" />
    </div>
  </div>
</template>

<script>
import { mapState } from 'pinia'
import { Stamp } from '@element-plus/icons-vue';
import { useAppStore } from '@/stores/app.ts'
import IncrementCheckList from './IncrementCheckList.vue'
import { columns } from '../tableConfig.ts'
import TableSetting from '../TableSetting.vue'
import { formInlineGating, resetFormInline, getSelect } from '../shared.ts'

const pickerOptions = {
  shortcuts: [
    {
      text: '最近一个月',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
        picker.$emit('pick', [start, end])
      }
    },
    {
      text: '最近三个月',
      onClick (picker) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
        picker.$emit('pick', [start, end])
      }
    },
  ]
}

export default {
  name: 'GatingCheck',
  components: {
    IncrementCheckList,
    TableSetting,
    Stamp
  },
  setup() {
    return {
      columns,
      formInline: formInlineGating,
      pickerOptions
    }
  },
  data () {
    return {
      tableCol: [],
      formLabelAlign: {
        name: '',
        region: '',
        type: ''
      },
      branchOptions: [],
      repoList: [],
      targetDomain: {}
    }
  },
  computed: {
    ...mapState(useAppStore, ['projectInfo'])
  },
  methods: {
    goPath() {
      this.$router.push({ name: 'entryCheckReview' }) // selfShieldData.vue
    },
    changeColumn (col) {
      this.tableCol = col
    },
    handleTimeChange () {
      this.$refs['incrementCheckList']?.triggerFormInlineChange()
    },
    handleBranchChanged () {
      this.$refs['incrementCheckList']?.triggerFormInlineChange()
    },
    handlePrChanged () {
      this.$refs['incrementCheckList']?.triggerFormInlineChange()
    },
    handleRepoChanged () {
      this.branchOptions = []
      this.formInline.branch = ''
      this.branchOptions = [...(this.targetDomain[this.formInline.repoName] || [])].sort((v1, v2) => {
        let keyA = v1.toUpperCase()
        let keyB = v2.toUpperCase()
        return keyA > keyB ? 1 : -1
      })
      this.$refs['incrementCheckList']?.triggerFormInlineChange()
    },

    handleSelectPro (projectId, projectName) {
      getSelect({
        type: 'code_detail',
        isTrue: false,
        // ID为主要查询条件
        projectName,
        projectId
      }).then(res => {
        this.targetDomain = res?.data || {}
        try {
          this.repoList = []
          this.repoList = Object.keys(this.targetDomain).sort((v1, v2) => {
            let keyA = v1.toUpperCase()
            let keyB = v2.toUpperCase()
            return keyA > keyB ? 1 : -1
          })
          this.branchOptions = []
          this.formInline.branch = ''
          this.formInline.repoName = ''
          this.formInline.mrId = ''
          this.$refs['incrementCheckList']?.triggerFormInlineChange()
        } catch (error) {
          this.$refs['incrementCheckList']?.triggerFormInlineChange()
        }
      })
    }
  },
  watch: {
    projectInfo: {
      handler: function (nv, ov) {
        if (!nv?.projectId || ov?.projectId === nv.projectId) {
          return
        }
        resetFormInline(this.formInline)
        this.repoList = []
        this.branchOptions = []
        // init
        this.formInline.projectName = nv.projectName
        this.formInline.projectId = `${nv.projectId}`
        this.handleSelectPro(nv.projectId, nv.projectName)
      },
      deep: true,
      immediate: true
    }
  }
}
</script>
<style lang="less" scoped>
@import '@/assets/css/shared/majun/code_check_header.less';

.header-menu {
  margin-top: -16px;
}
.container-static-check {
  height: 100%;
  overflow-y: auto;
  width: 100%;
  background-color: #fff;
  padding: 20px 20px 0;
  .el-form-item {
    margin-bottom: 12px;
    :deep(.el-form-item__content) {
      display: flex;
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
  cursor: pointer;
  color: #000;
  i {
    margin-right: 4px;
  }
}
</style>
