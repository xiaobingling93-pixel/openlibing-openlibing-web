<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="title">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('CVETable.person') }}
      </div>
      <div class="queryList">
        <div class="topBtns">
          <!-- <el-upload
            accept=".xlsx,.xls"
            :http-request="uploadLabel"
            :before-upload="fileVaild"
            :file-list="fileList"
            :show-file-list="false"
            v-if="!canHandle('person_liable_data:import')"
          >
            <div class="icon-btn">
              <i class="iconfont icon-download16418061978571"></i>
              {{ $t('cve.uploadExcel') }}
            </div>
          </el-upload> -->
          <div class="icon-btn" @click="downloadExcel" v-if="!canHandle('person_liable_data:download')">
            <i class="iconfont icon-download16418061978571"></i>
            {{ $t('cve.dataReportExport') }}
          </div>
          <el-button
            v-if="!canHandle('person_liable_data:add')"
            type="primary"
            @click="openDiolog(null)"
          >
            {{ $t('CVETable.add') }}
          </el-button>
        </div>
      </div>
    </div>
    <div id="person">
      <my-table
        v-loading="tableLoading"
        :dataList="personList"
        :columns="personColumns"
        @sizeChange="personSizeChange"
        @pageChange="personCurrentChange"
        :pagination="pagination"
        border
        @handleUpdate="
          val => {
            openDiolog(val)
          }
        "
        @handleDelete="handleDeletePerson"
        @filter="personFilter"
        @getOptions="getOptions"
        :options="{
          community: formInline.community,
          queryType: 'person_label'
        }"
        ref="table"
      />
    </div>
    <my-dialog
      :showDialog="showDialog"
      :showConfirm="false"
      :showCancel="false"
      :title="(dialogType === 'add' ? $t('CVETable.add') : $t('platformRelease.modify')) + $t('CVETable.person')"
      width="70%"
      @cancelClick="showDialog = false"
      @close="showDialog = false"
    >
      <el-form
        :model="personInfo"
        :rules="ruleList"
        ref="personInfoForm"
        label-width="100px"
      >
        <template v-for="(item, itemIndex) in personFormItems">
          <el-form-item
            :label="$t(item.label)"
            :prop="item.prop"
            :key="itemIndex"
          >
            <el-input
              v-model="personInfo[item.prop]"
              :placeholder="item.placeholder"
              :type="item.type"
            ></el-input>
          </el-form-item>
        </template>
        <el-form-item
          :label="$t('cve.modifyReason')"
          v-if="dialogType === 'update'"
        >
          <el-input v-model="personInfo.reason"></el-input>
        </el-form-item>
      </el-form>
      <div class="dialogBtns">
        <el-button type="primary" class="txt-btn" @click="savePersonInfo">{{
          $t('CVETable.save')
        }}</el-button>
      </div>
    </my-dialog>
  </div>
</template>
<script>
import { getPersonInfo } from '@/majun/src/api/home.ts'
import myTable from '@/majun/src/components/myTable.vue'
import myDialog from '@/majun/src/components/myDialog.vue'
import { filterData, exportExcelData, downloadFile } from './exportMethods'
import { vulnerabilityView } from '@/majun/src/api/apiConfig'
import {
  PERSON_COLUMNS,
  PERSON_FORMITEMS,
  formatSeriesTime
} from './columns'
import { exportExcel } from '@/majun/src/utils/xlsx.js'
import { personDataHeader } from './excelHeader.js'
import request from '@/majun/src/api/interceptor.ts'
import { mapGetters } from 'pinia'
import { CSV_RULE } from '@/majun/src/utils/until.js'
function paginationSetting () {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}
export default {
  props: ['formInline', 'active', 'cveActive', 'contentWidth'],
  components: {
    myTable,
    myDialog
  },
  data () {
    return {
      personList: [],
      personColumns: PERSON_COLUMNS,
      personFormItems: PERSON_FORMITEMS,
      changeScreen: true,
      pagination: paginationSetting(),
      fileList: [],
      showDialog: false,
      personInfo: {},
      ruleList: {
        software: [
          { required: true, message: '必填', trigger: 'blur' },
          CSV_RULE
        ],
        sig: [
          { required: true, message: '必填', trigger: 'blur' },
          CSV_RULE
        ],
        personLabel: [
          { required: true, message: '必填', trigger: 'blur' },
          CSV_RULE
        ],
        person: [ CSV_RULE ]
      },
      dialogType: 'add',
      queryList: {
        software: [],
        sig: [],
        person: [],
        personLabel: [],
        personNotices: []
      },
      tableLoading: false
    }
  },
  mounted () {},
  computed: {
    ...mapGetters(['getUser'])
  },
  methods: {
    getPersonData () {
      this.tableLoading = true
      const url = `/cve-repair/get-maintenance-respons/${this.formInline.community}`
      const params = {
        seriesTime: formatSeriesTime(this.formInline.year),
        pageNum: this.pagination.currentPage,
        pageSize: this.pagination.pageSize,
        ...this.queryList
      }
      getPersonInfo(url, 'POST', params)
        .then(res => {
          if (res.code === 200) {
            this.personList = res.result.list.map(item => {
              item.personNotice = item.personNotices
                ? item.personNotices.join(';')
                : ''
              return { ...item }
            })
            this.pagination.total = res.result.count
          } else {
            this.personList = []
            this.Pagination.total = 0
            this.$message.error(res.message)
          }
          this.tableLoading = false
        })
        .catch(() => {
          this.tableLoading = false
          this.pagination.total = 0
          this.personList = []
        })
    },
    initData () {
      if (!this.formInline.community) {
        this.personList = []
        return
      }
      this.queryList = {}
      this.pagination.currentPage = 1
      this.getPersonData()
      this.changeScreen = false
    },
    formatOption (data) {
      let res = []
      if (data && data.length) {
        res = data.map(d => {
          return { label: d, value: d }
        })
      }
      return res
    },
    personCurrentChange (val) {
      this.pagination.currentPage = val
      this.getPersonData()
    },
    personSizeChange (val) {
      this.pagination.currentPage = 1
      this.pagination.pageSize = val
      this.getPersonData()
    },
    personFilter ({ name, data }) {
      this.queryList[name] = data.map(item => item.value)
      this.pagination.currentPage = 1
      this.getPersonData()
    },
    downloadExcel () {
      if (this.personList.length) {
        const options = {
          seriesTime: formatSeriesTime(this.formInline.year),
          ...this.queryList
        }
        exportExcelData(
          `cveRepair/export-maintenance-respons-info/${this.formInline.community}`,
          options,
          '责任人报表'
        )
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty')
        })
      }
    },
    fileVaild (file) {
      const fileSuffix = file.name.split('.').pop()
      if (fileSuffix !== 'xls' && fileSuffix !== 'xlsx') {
        this.$message.error({
          message: this.$t('cve.uploadTip')
        })
        return false
      }
      return true
    },
    openDiolog (param) {
      this.showDialog = true
      if (this.$refs['personInfoForm']) {
        this.$refs['personInfoForm'].resetFields()
      }
      this.personInfo = param
        ? {
          ...param.row
        }
        : {}
      this.dialogType = param ? 'update' : 'add'
    },
    savePersonInfo () {
      this.$refs['personInfoForm'].validate(valid => {
        if (valid) {
          const url = `/cve-repair/add-or-update-personLabel/${this.formInline.community}`
          const {
            software,
            sig,
            personLabel,
            person,
            personNotice,
            reason
          } = this.personInfo
          const personNotices = personNotice ? personNotice.split(';') : []
          const data = {
            personNotices,
            software,
            sig,
            personLabel,
            person
          }
          if (this.dialogType === 'update') {
            data.id = this.personInfo.id
          }
          getPersonInfo(url, 'POST', data).then(res => {
            if (res.code === 200) {
              const msg = this.dialogType === 'add' ? this.$t('ruleConfigure.AddedSuccessfully') : this.$t('ruleConfigure.ModifiedSuccessfully')
              this.$message.success(msg)
              this.getPersonData()
              this.showDialog = false
            } else {
              this.$message.error(res.message)
            }
          }).catch(error => {
            this.$message.error(error.message)
          })
        } else {
          return false
        }
      })
    },
    handleDeletePerson (param) {
      this.$confirm(this.$t('ruleConfigure.confirmDelete'), this.$t('ruleConfigure.tipTitle'), {
        confirmButtonText: this.$t('platformRelease.confirm'),
        cancelButtonText: this.$t('feedBack.cancel')
      })
        .then(() => {
          const id = param.row.id
          const url = `/cve-repair/delete-personLabel/${this.formInline.community}/${id}`
          getPersonInfo(url, 'POST', {}).then(res => {
            if (res.code === 200) {
              this.$message.success(this.$t('ruleConfigure.DeleteSuccessfully'))
              this.getPersonData()
              this.showDialog = false
            } else {
              this.$message.error(res.message)
            }
          })
            .catch((error) => {
              this.$message.error(error.message)
            })
        })
        .catch(() => {
          this.$message.info(this.$t('ruleConfigure.Canceled'))
        })
    }
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'configure' && this.cveActive === 'person') {
          this.initData()
        } else {
          this.changeScreen = true
        }
      },
      deep: true
    },
    cveActive: function (newVal) {
      if (this.active === 'configure' && newVal === 'person') {
        if (this.changeScreen) {
          this.initData()
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'configure' && this.cveActive === 'person') {
        if (this.changeScreen) {
          this.initData()
        }
      }
    },
    '$i18n.locale': function () {
      this.initData()
    }
  }
}
</script>
<style lang="less" scoped>
.icon-btn{
  font-size: 14px;
  color: #000000;
  margin-right: 35px;
  cursor: pointer;
  .iconfont{
    font-size: 16px;
    margin-right: 4px;
  }
  &:hover{
    color: #4971FF;
  }
}
</style>
