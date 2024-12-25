<template>
  <div class="cmt-mng">
    <div class="cl-cmt-btn">
      <div class="subTitle">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('issueTrack.personManage') }}
      </div>
      <div class="queryList">
        <el-form label-width="80px" :model="formInfo">
          <el-form-item :label="$t('platformRelease.giteeAccount')">
            <el-input
              v-model="formInfo.supportIdName"
              :placeholder="$t('feedBack.enter')"
              @blur="search"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item :label="$t('feedBack.serviceName')">
            <el-select
              :placeholder="$t('common.pleaseSlect')"
              clearable
              v-model="formInfo.serviceModule"
              @change="search"
            >
              <el-option
                v-for="item in feedbackModuleList"
                :key="item.value"
                :label="item.name"
                :value="item.name"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('common.userGroupManage')" label-width="50px">
            <el-select
              v-model="formInfo.role"
              @change="search"
              clearable
            >
              <el-option :label="$t('issueTrack.PM')" value="项目经理"></el-option>
              <el-option :label="$t('issueTrack.moduleResPerson')" value="模块责任人"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
        <el-button
          type="primary"
          @click="openDialog"
          ><i class="el-icon-plus"></i> {{ $t('CVETable.add') }}</el-button
        >
      </div>
    </div>
    <div class="issue-table">
      <el-table
        border
        :data="tableData"
        style="width: 100%"
      >
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column prop="supportId" label="giteeID"> </el-table-column>
        <el-table-column prop="supportIdName" :label="$t('platformRelease.giteeAccount')">
        </el-table-column>
        <el-table-column prop="supportNickname" :label="$t('issueTrack.nickname')"></el-table-column>
        <el-table-column prop="role" :label="$t('common.userGroupManage')"></el-table-column>
        <el-table-column prop="serviceModule" :label="$t('feedBack.serviceName')"> </el-table-column>
        <el-table-column
          prop="contact"
          :label="$t('feedBack.contact')"
          :show-overflow-tooltip="true"
          min-width="200"
        >
          <template slot-scope="{ row }">
            {{ handleContact(row.contacts) }}
          </template>
        </el-table-column>

        <el-table-column prop="operated" :label="$t('platformRelease.operation')" width="100">
          <template slot-scope="{ row }">
            <el-button
              @click="handleDeleteSupport(row.id)"
              type="text"
              class="buttonIcon"
              >
                <i class="iconfont icon-shanchu"></i>
              </el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pageNum"
          :page-sizes="[10, 20, 50,100]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        ></el-pagination>
      </div>
    </div>
    <div class="cl-dialog">
      <el-Dialog
        v-if="dialog"
        :title="title"
        :visible.sync="dialog"
        width="40%"
        custom-class="backendDialog"
      >
        <el-form
          :model="leaderInForm"
          :rules="leaderRules"
          label-position="right"
          label-width="120px"
          ref="leaderInForm"
        >
          <el-form-item :label="$t('common.userGroupManage')" prop="role">
            <el-radio-group v-model="leaderInForm.role">
              <el-radio :label="$t('issueTrack.PM')" value="项目经理"></el-radio>
              <el-radio :label="$t('issueTrack.moduleResPerson')" value="模块责任人"></el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item :label="$t('platformRelease.giteeAccount')" prop="supportIdName">
            <el-input
              v-model="leaderInForm.supportIdName"
              :placeholder="$t('feedBack.enter')"
            ></el-input>
          </el-form-item>
          <el-form-item
            :label="$t('feedBack.serviceName')"
            prop="serviceModule"
            v-if="leaderInForm.role !== '项目经理'"
          >
            <el-select
              v-model="leaderInForm.serviceModule"
              :placeholder="$t('feedBack.serviceName')"
              style="width: 100%"
            >
              <el-option
                v-for="item in feedbackModuleList"
                :key="item.value"
                :label="item.name"
                :value="item.name"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            :label="$t('feedBack.contact')"
            class="contact"
            :required="true"
            :error="errorMessage"
          >
            <div class="wrap">
              <div v-for="item in contacts" :key="item.id" class="con-item">
                <el-input
                  class="c-name"
                  v-model="item.contactType"
                  :disabled="true"
                  :placeholder="$t('issueTrack.contactType')"
                ></el-input>
                <el-input
                  v-model="item.contact"
                  :placeholder="$t('issueTrack.contactTip2')"
                ></el-input>
              </div>
            </div>
          </el-form-item>
        </el-form>
        <div class="dialogBtns">
          <el-button @click="handleAddSupport" type="primary" size="small"
            >{{ $t('common.confirm') }}</el-button
          >
          <el-button @click="handleClear" type="info" size="small">{{ $t('feedBack.cancel') }}</el-button>
        </div>
      </el-Dialog>
    </div>
  </div>
</template>

<script>
import MyDialog from '../../../../components/myDialog.vue'
import { deleteTip } from '@/majun/src/utils/loading'
import {
  addSupport,
  getSupportInfo,
  deleteSupport
} from '@/majun/src/api/home'
import { nanoid } from 'nanoid'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  props: {
    feedbackModuleList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data () {
    return {
      tableData: [],
      dialog: false,
      title: '',
      isAdd: true,
      contacts: [],
      leaderInForm: {
        supportIdName: '',
        serviceModule: '',
        role: ''
      },
      leaderRules: {
        role: [
          { required: true, message: this.$t('issueTrack.required'), trigger: 'blur' }
        ],
        supportIdName: [
          { required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }
        ],
        serviceModule: [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'blur' }
        ]
      },
      errorMessage: '',
      formInfo: {},
      pageNum: 1,
      pageSize: 10,
      total: 0
    }
  },
  components: { MyDialog, Empty },
  async mounted () {
    this.search()
  },
  methods: {
    handleContact (contacts) {
      let conStr = ''
      contacts.forEach(item => {
        conStr += `${item.contactType}:${item.contact} / `
      })
      return conStr.substring(0, conStr.length - 2)
    },
    openDialog () {
      this.contacts = [{ id: nanoid(), contactType: '华为邮箱', contact: '' }]
      this.dialog = true
      this.isAdd = true
      this.title = this.$t('CVETable.add')
    },
    search () {
      this.pageNum = 1
      this.handleGetSupport()
    },
    handleSizeChange (pageSize) {
      this.pageSize = pageSize
      this.pageNum = 1
      this.handleGetSupport()
    },
    handleCurrentChange (pageNUmer) {
      this.pageNum = pageNUmer
      this.handleGetSupport()
    },
    handleGetSupport () {
      const data = {
        ...this.formInfo,
        pageSize: this.pageSize,
        pageNum: this.pageNum
      }
      getSupportInfo(data).then(res => {
        if (res && res.code === 200) {
          const { data, count } = res.result
          this.tableData = data
          this.total = count
        } else {
          this.tableData = []
          this.total = 0
        }
      }).catch(() => {
        this.tableData = []
        this.total = 0
      })
    },
    handleAddSupport () {
      const reg = /^[a-zA-Z0-9._%+-]+@(huawei\.com|h-partners\.com|huawei-partners\.com)$/
      let isEmpty = this.contacts.some(
        item => !item.contactType || !item.contact
      )
      const notMatchReg = this.contacts.some(item => !reg.test(item.contact.trim()))
      if (isEmpty) {
        this.errorMessage = this.$t('issueTrack.contactTip1')
        return
      } else if(notMatchReg) {
        this.errorMessage = this.$t('issueTrack.contactTip2')
        return
      } else {
        this.errorMessage = ''
      }
      this.$refs.leaderInForm.validate(valid => {
        if(valid) {
          let data = {
            ...this.leaderInForm,
            contacts: this.contacts
          }
          addSupport(data).then(res => {
            if (res.code === 200) {
              this.$message({ type: 'success', message: res.message })
              this.dialog = false
              this.search()
            } else {
              this.$message({ type: 'error', message: res.message })
            }
          }).catch(error => {
            this.$message({ type: 'error', message: error.message })
          })
        }
      })
    },
    async handleDeleteSupport (id) {
      let code = await deleteTip({
        id,
        tipMessage: '此负责人',
        deleteCb: deleteSupport
      })
      code === 200 && this.search()
    },
    handleClear () {
      this.leaderInForm = {
        serviceModule: '',
      }
      this.errorMessage = ''
      this.dialog = false
    }
  }
}
</script>
<style lang="less" scoped>
.cmt-mng {
  height: 100%;
  overflow-y: auto;
  padding: 0 20px 20px 20px;
  .cl-cmt-btn {
    margin-bottom: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .subTitle{
      margin-bottom: 0;
    }
    .queryList{
      display: flex;
      justify-content: space-between;
      align-items: center;
      .el-form{
        display: flex;
        margin-right: 20px;
      }
    }
  }
  .cl-dialog {
    .el-form {
      .contact {
        .wrap {
          max-height: 200px;
          overflow-y: auto;
          box-sizing: border-box;
          .con-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
            .c-name {
              width: 120px;
              margin-right: 10px;
            }
          }
        }
      }
    }
  }
}
.pagination {
  display: flex;
  justify-content: flex-end;
  width: 100%;
  height: 35px;
  margin-top: 35px;
  bottom: 10px;
  background: #fff;
}
</style>
