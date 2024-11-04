<template>
  <div class="cmt-mng">
    <div class="cl-cmt-btn">
      <div class="subTitle">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        服务名称管理
      </div>
      <el-button
        type="primary"
        @click="openDialog"
        ><i class="el-icon-plus"></i> 新增</el-button
      >
    </div>
    <el-table
      border
      :data="tableData"
      style="width: 100%"
    >
      <template slot="empty">
        <Empty />
      </template>
      <el-table-column prop="serviceModuleName" label="服务名称"> </el-table-column>
      <el-table-column prop="operated" label="操作" width="450">
        <template slot-scope="{ row }">
          <el-button
            @click="handleEdit(row)"
            type="text"
            class="buttonIcon iconTxt"
            >
            <i class="iconfont icon-bianji1-copy"></i>
            修改
            </el-button>
          <el-button
            @click="handleDeleteServiceModule(row.id)"
            type="text"
            class="buttonIcon iconTxt"
            >
              <i class="iconfont icon-shanchu"></i>
              删除
            </el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <div class="cl-dialog">
      <el-Dialog
        v-if="dialog"
        :title="isAdd ? '新增' : '修改'"
        :visible.sync="dialog"
        width="380px"
        custom-class="backendDialog"
      >
        <el-form
          :model="leaderInForm"
          :rules="leaderRules"
          label-position="right"
          label-width="90px"
        >
          <el-form-item
            label="服务名称"
            prop="serviceModuleName"
          >
            <el-input
              v-model="leaderInForm.serviceModuleName"
              placeholder="请输入服务名称"
            ></el-input>
          </el-form-item>
          <el-form-item label="责任人" class="contact" :error="errorMessage" v-if="isAdd">
            <div class="wrap">
              <div v-for="(item, index) in supportUsers" :key="item.id" class="con-item">
                <el-select placeholder="请选择责任人" clearable v-model="item.supportId" @change="handleChange">
                  <el-option
                    v-for="option in supports"
                    :key="option.id"
                    :label="option.supportNickname"
                    :value="option.supportId"
                    :disabled="option.disabled"
                  >
                  </el-option>
                </el-select>
                <i
                  class="el-icon-circle-plus-outline"
                  @click="addContact(index)"
                ></i>
                <i
                  class="el-icon-remove-outline"
                  @click="subContact(index)"
                  v-if="supportUsers.length > 1"
                ></i>
              </div>
            </div>
          </el-form-item>
        </el-form>
        <div class="dialogBtns">
          <el-button @click="handleConfirmServiceModule" type="primary"
            >确认</el-button
          >
          <el-button @click="dialog = false" type="info">取消</el-button>
        </div>
      </el-Dialog>
    </div>
  </div>
</template>

<script>
import { deleteTip } from '@/majun/src/utils/loading'
import {
  getServiceModule,
  deleteServiceModule,
  addServiceModule,
  updateServiceModule
} from '@/majun/src/api/home'
import { nanoid } from 'nanoid'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  name: 'ServiceModule',
  props: {
    feedbackModuleList: {
      type: Array,
      default: () => {
        return []
      }
    },
    supportList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  watch: {
    supportList: {
      deep: true,
      handler: function (newVal) {
        this.supports = [ ...newVal ]
      }
    }
  },
  data () {
    return {
      tableData: [],
      dialog: false,
      isAdd: true,
      supportUsers: [],
      leaderInForm: {
        serviceModuleName: ''
      },
      leaderRules: {
        serviceModuleName: [
          { required: true, message: '请输入服务名称', trigger: 'blur' }
        ]
      },
      errorMessage: '',
      formInfo: {},
      supports: []
    }
  },
  components: { Empty },
  async mounted () {
    this.getServiceModules()
    this.supports = [ ...this.supportList ]
  },
  methods: {
    openDialog () {
      this.supportUsers = [{}]
      this.dialog = true
      this.isAdd = true
      this.handleChange()
    },
    getServiceModules () {
      getServiceModule().then(res => {
        res.result && res.result.length && (this.tableData = res.result)
      })
    },
    handleConfirmServiceModule () {
      if (this.isAdd) {
        let supportUsers = []
        this.supportUsers.length && this.supportUsers.forEach((item) => {
          if (item.supportId) {
            const supportor = this.supports.find(support => support.supportId === item.supportId)
            const { contacts, supportId, supportIdName, supportNickname } = supportor
            supportUsers.push({
              contacts, supportId, supportIdName, supportNickname
            })
          }
        })
        let data = {
          ...this.leaderInForm,
          supportUsers
        }
        addServiceModule(data)
          .then(res => {
            if (res.code === 200) {
              this.$message({ type: 'success', message: res.message })
              this.dialog = false
              this.getServiceModules()
              this.$emit('refreshModuleList')
            } else {
              this.$message({ type: 'error', message: res.message })
            }
          })
          .catch(error => {
            this.$message({ type: 'error', message: error.message })
          })
      } else {
        const { id, serviceModuleName } = this.leaderInForm
        updateServiceModule(id, serviceModuleName).then(res => {
          if (res.code === 200) {
            this.$message({ type: 'success', message: res.message })
            this.dialog = false
            this.getServiceModules()
            this.$emit('refreshModuleList')
          } else {
            this.$message({ type: 'error', message: res.message })
          }
        })
      }
    },
    async handleDeleteServiceModule (id) {
      let code = await deleteTip({
        id,
        tipMessage: '此服务名称',
        deleteCb: deleteServiceModule
      })
      code === 200 && this.getServiceModules()
    },
    handleEdit (data) {
      this.dialog = true
      this.isAdd = false
      this.leaderInForm = { ...data }
    },
    addContact (index) {
      this.supportUsers.splice(this.supportUsers.length, 0, { supportId: '' })
    },
    subContact (index) {
      this.supportUsers.splice(index, 1)
      this.handleChange()
    },
    handleChange () {
      this.supports.forEach(item => {
        const tmp = this.supportUsers.find(sup => sup.supportId === item.supportId)
        if (tmp) {
          item.disabled = true
        } else {
          item.disabled = false
        }
      })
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
              width: 180px;
              margin-right: 10px;
            }
            i{
              margin-left: 5px;
              cursor: pointer;
              color: #4971FF;
              font-size: 16px;
              &.el-icon-remove-outline{
                color: #EF124B;
              }
            }
          }
        }
      }
    }
  }
  .iconTxt{
    margin-right: 10px;
    &:hover{
      color: #4971FF !important;
    }
  }
}
</style>
