<template>
  <div class="email-container">
    <div class="right-top">
      <div class="search">
        <el-input
          v-model="keyword"
          :placeholder="$t('platformRelease.userNameKeyword')"
          prefix-icon="el-icon-search"
          clearable
          @change="search"
        >
        </el-input>
      </div>
      <div class="btns">
        <el-button
          v-if="(!canHandle('publish:add')) && hasReleaseAuth"
          type="primary"
          @click="openDialog('add')"
          >{{ $t('platformRelease.add') }}</el-button
        >
        <el-button
          v-if="(!canHandle('publish:delete')) && hasReleaseAuth"
          @click="openDialog('delete', null, 'items')"
          >{{ $t('platformRelease.deleteItems') }}</el-button
        >
      </div>
    </div>
    <div class="right-main">
      <PlatformTable
        :tableData="emailData"
        :columns="mailboxColumns"
        :pagination="pagination"
        :hasReleaseAuth="hasReleaseAuth"
        @sizeChange="sizeChange"
        @currentPageChange="currentPageChange"
        @selectionChange="selectionChange"
        @handleEdit="
          val => {
            openDialog('update', val)
          }
        "
        @handleDelete="
          val => {
            openDialog('delete', val)
          }
        "
        multiple
      />
    </div>
    <el-dialog
      :visible.sync="showDialog"
      :title="dialogTitle"
      :width="dialogType === 'delete' ? '380px' : '730px'"
      custom-class="releaseDialog"
      :close-on-click-modal="false"
      @close="showDialog = false"
    >
      <template v-if="dialogType === 'delete'">
        <DeleteConfirmBox 
          @confirm="saveInfo"
          @cancel="cancel"
        />
      </template>
      <template v-else>
        <el-form
          :model="formInfo"
          label-width="120px"
          :rules="emailRuleList"
          label-position="left"
          ref="emailForm"
        >
          <el-form-item
            prop="userLogin"
          >
            <div slot="label">
              {{ $t('platformRelease.giteeAccount') }}
              <el-tooltip
                popper-class="packageTooltip"
                effect="dark"
                :content="$t('platformRelease.gittAccountTip')"
                placement="top"
              >
                <img src="@/majun/src/assets/images/release/question.png" alt="" class="imgIcon">
              </el-tooltip>
            </div>
            <el-input
              v-model="formInfo.userLogin"
              :disabled="dialogType === 'update'"
              :placeholder="$t('platformRelease.giteeAccount')"
              maxlength="50"
            ></el-input>
          </el-form-item>
          <el-form-item
            v-if="projectId==='openeuler'"
            :label="$t('platformRelease.email')"
            prop="userEmail"
          >
            <el-input
              v-model="formInfo.userEmail"
              :placeholder="$t('platformRelease.email')"
            ></el-input>
          </el-form-item>
          <el-form-item
            v-if="projectId==='mindspore'"
            :label="$t('platformRelease.role')"
            prop="userRole"
          >
            <el-input
              v-model="formInfo.userRole"
              :placeholder="$t('platformRelease.role')"
            ></el-input>
          </el-form-item>
        </el-form>
        <div class="dialogBtns">
          <el-button type="primary" @click="saveInfo">{{
            $t('platformRelease.confirm')
          }}</el-button>
          <el-button type="" class="cancel" @click="cancel">{{
            $t('platformRelease.cancel')
          }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import PlatformTable from '../platformTable'
import DeleteConfirmBox from '../deleteConfirmBox'
import { mailboxColumns } from '../columns'
import { getPlatformReleaseInfo } from '@/majun/src/api/home'
import { mapGetters } from 'pinia'
function defaultPagination () {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}
export default {
  props: {
    projectId: {
      type: String,
      default: ''
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false
    }

  },
  data () {
    return {
      pagination: defaultPagination(),
      emailData: [],
      keyword: '',
      mailboxColumns: [],
      showDialog: false,
      dialogType: '',
      dialogTitle: '',
      formInfo: {},
      emailRuleList: {
        userName: [
          { required: true, message: '必填', trigger: 'blur' },
          { max: 50, message: '长度不超过50', trigger: 'blur' }
        ],
        email: [
          { required: true, message: '请输入邮箱地址', trigger: 'blur' },
          { type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] }
        ]
      },
      dialogTitleList: {
        openeuler: {
          add: 'platformRelease.email',
          update: 'platformRelease.email'
        },
        mindspore: {
          add: 'platformRelease.role',
          update: 'platformRelease.role'
        },
        delete: 'platformRelease.deletePrompt'
      },
      urls: {
        // 根据弹出框类型及包含功能组合
        add: '/publish/review/addReviewMemberInfo',
        update: '/publish/review/updateReviewMemberInfo',
        delete: '/publish/review/deleteReviewMemberInfo'
      },
      methods: {
        // 根据弹出框类型及包含功能组合
        add: 'POST',
        update: 'POST',
        delete: 'POST'
      },
      selectedData: [],
      deleteInfo: {}
    }
  },
  components: {
    PlatformTable,
    DeleteConfirmBox
  },
  mounted () {
    this.formatCols()
    this.getEmailList()
  },
  watch: {
  },
  computed: {
    ...mapGetters(['getUser'])
  },
  created () {},
  methods: {
    formatCols () {
      this.mailboxColumns = [...mailboxColumns]
      const col = this.projectId === 'openeuler' ? { label: 'platformRelease.email', prop: 'userEmail' }
        : { label: 'platformRelease.role', prop: 'userRole' }
      this.mailboxColumns.splice(1, 0, col)
    },
    openDialog (type, info, subType) {
      this.dialogType = type
      if (type === 'delete') {
        // 删除弹出框，判断批量删除是否勾选数据
        if (subType === 'items' && !info && !this.selectedData.length) {
          this.$message.warning('请选择需删除的数据！')
          return
        }
        this.deleteInfo = info ? { ...info.data } : {}
        this.dialogTitle = this.$t(this.dialogTitleList[type])
      } else {
        // 评审领域弹出框  评审项弹出框
        if (this.$refs[type]) {
          this.$refs[type].resetFields()
        }
        this.formInfo = info ? {
          ...info.data,
          email: info.data.userEmail
        } : {}
        this.dialogTitle = this.$t(this.dialogTitleList[this.projectId][type])
      }
      this.showDialog = true
    },
    cancel () {
      this.deleteInfo = {}
      this.showDialog = false
    },
    getEmailList () {
      const { currentPage, pageSize } = this.pagination
      const param = {
        userName: this.keyword || '',
        pageNum: currentPage,
        pageSize,
        projectId: this.projectId,
        userId: '',
        userEmail: '',
        userRole: ''
      }
      const url = '/publish/review/queryReviewMemberInfo'
      getPlatformReleaseInfo(url, 'POST', param).then(res => {
        if (res.code === 200) {
          let { totalCount, data } = res.result
          this.pagination.total = totalCount
          this.emailData = data
        } else {
          this.emailData = []
          this.$message.error(res.message)
        }
      }).catch(() => {
        this.emailData = []
      })
    },
    sizeChange (val) {
      this.pagination.currentPage = 1
      this.pagination.pageSize = val
      this.getEmailList()
    },
    currentPageChange (val) {
      this.pagination.currentPage = val
      this.getEmailList()
    },
    selectionChange (val) {
      this.selectedData = val
    },
    search () {
      this.pagination.currentPage = 1
      this.getEmailList()
    },
    saveInfo () {
      const dialogType = this.dialogType
      let url = this.urls[dialogType]
      let param = {}
      let data = {}
      let method = this.methods[dialogType]
      let flag = true
      if (dialogType === 'delete') {
        if (JSON.stringify(this.deleteInfo) !== '{}') {
          // 单条数据删除
          param = {
            id: this.deleteInfo.id
          }
        } else {
          // 批量删除
          param = {
            id: this.selectedData.map(item => item.id).join(',')
          }
        }
        param.projectId = this.projectId
      } else {
        this.$refs['emailForm'].validate(valid => {
          if (!valid) {
            flag = false
          }
        })
        data = { ...this.formInfo }
        data.projectId = this.projectId
      }
      if (!flag) return
      getPlatformReleaseInfo(url, method, data, param).then(res => {
        if (res.code === 200) {
          const msg =
            dialogType === 'add'
              ? this.$t('ruleConfigure.AddedSuccessfully')
              : dialogType === 'update'
                ? this.$t('ruleConfigure.ModifiedSuccessfully')
                : this.$t('ruleConfigure.DeleteSuccessfully')
          this.$message.success(msg)
          this.deleteInfo = {}
          this.formInfo = {}
          this.getEmailList()
        } else {
          this.$message.error(res.message)
        }
        this.showDialog = false
      }).catch(error => {
        this.$message.error(error.message)
      })
    }
  }
}
</script>
<style lang="less" scoped>
@import '../common.less';
</style>
