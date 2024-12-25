<template>
  <div class="apply">
    <el-dialog custom-class="dialogClass" v-if="dialogVisible" :visible.sync="dialogVisible" ref="applyDialog"
      width="1489px" top="3vh" @close="closeForm">
      <div class="content">
        <div class="img">
          <img src="../../assets/images/feedback.png" alt="" />
        </div>
        <div class="main">
          <div class="title">{{ $t('feedBack.onlineFeedback') }}</div>
          <div class="right-content">
            <el-form ref="form" :model="form" label-position="top" :rules="rules" label-width="50px">
              <el-form-item :label="$t('feedBack.serviceName')+'：'" class="service" prop="service" filterable>
                <el-select v-model="form.service" :placeholder="$t('common.pleaseSlect')" style="width: 230px" :popper-append-to-body="false">
                  <el-option :label="item.name" :value="item.name" v-for="item in form.serviceList" :key="item.value">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item :label="$t('issueTrack.manager')+'：'" class="service review" prop="managerId">
                <el-select v-model="form.managerId" :placeholder="$t('common.pleaseSlect')" style="width: 230px" filterable>
                  <el-option :label="item.supportNickname" :value="item.supportId" v-for="item in support" :key="item.id">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item :label="$t('workbench.questionType')+'：'" prop="type" class="service">
                <el-radio-group v-model="form.type" @change="handleConsult" :disabled="isEditor === 3">
                  <el-radio v-for="item in form.typeList" :key="item.value" :label="item.name" border>{{ $t(item.label) }}</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item
                v-if="isConsult"
                :label="$t('feedBack.contact')+'：'"
                class="service contact"
                prop="contact"
                :rules="[
                    { required: true, message: $t('feedBack.ConsultationRequired') },
                    {
                      pattern: this.contactReg,
                      message: $t('feedBack.contactTip')
                    }
                  ]"
                >
                <el-input :placeholder="$t('feedBack.contactRequired')" style="width: 230px;margin-left:10px" v-model="form.contact" />
                <span style="font-size: 12px; color: #f73131">{{ $t('feedBack.tipInfo') }}</span>
              </el-form-item>
              <el-form-item
                v-show="!isConsult"
                :label="$t('feedBack.contact')+'：'"
                class="service contact"
                prop="contact"
                :rules="[
                    { required: false },
                    {
                      pattern: this.contactReg,
                      message: $t('feedBack.contactTip')
                    }
                  ]"
              >
                <el-input :placeholder="$t('feedBack.optional')" style="width: 230px;margin-left:10px" v-model="form.contact" />
              </el-form-item>
              <el-form-item :label="$t('feedBack.billType')+'：'" prop="flag" class="service">
                <el-radio-group :disabled="isEditor === 2" v-model="form.flag">
                  <el-radio label="0" border>{{ $t('feedBack.selfBill') }}</el-radio>
                  <el-radio label="1" border>{{ $t('feedBack.inputBill') }}</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item :label="$t('feedBack.giteeIdentification')+'：'" class="service" prop="createrName" v-if="form.flag === '1'">
                <el-input style="width: 230px;margin-left:-8px" v-model="form.createrName" :placeholder="$t('feedBack.enter')">
                </el-input>
              </el-form-item>
              <el-form-item :label="$t('workbench.title')+'：'" prop="title">
                <el-input v-model="form.title" :placeholder="$t('feedBack.enter')" :disabled="isEditor === 2"></el-input>
              </el-form-item>
              <el-form-item :label="$t('feedBack.mainContent')+'：'" prop="content">
                <WangEditor ref="edter"
                            :content="xssFilter(form.content)"
                            :height="200"
                            id="feedBack-applySubmit"></WangEditor>
              </el-form-item>
            </el-form>
            <div class="button">
              <el-button type="primary" @click="submit" size="medium">
                {{ $t('feedBack.submit') }}
              </el-button>
              <el-button @click="closeForm">{{ $t('feedBack.cancel') }}</el-button>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { feedbackTypeList } from '../../mock/data'
import WangEditor from '@/majun/src/components/WangEditor.vue'
import {
  applyBill,
  updateFeedback,
  remakeFeedback,
  recommitBill,
  uploadFile,
  updateUploadFile,
  getSupportSelect
} from '@/majun/src/api/home'
import { mapGetters, mapActions } from 'pinia'
const formatString = '<p>【背景】</p><p>&nbsp; &nbsp;&nbsp;<br/></p><p>【详情】<br/></p><p>&nbsp;&nbsp;</p>'
export default {
  data () {
    return {
      fileList: [],
      newFile: [],
      oldFiles: [],
      errorTip: '',
      form: {
        type: '新需求',
        title: '',
        service: '',
        content: formatString,
        serviceList: [],
        typeList: feedbackTypeList,
        contact: '',
        managerId: '',
        flag: '0', // 提单类型：0 自提单，1：录入单
        createrName: ''
      },
      support: [],
      rules: {
        type: [{ required: true, message: this.$t('common.pleaseSlect'), trigger: 'blur' }],
        title: [{ required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }],
        service: [{ required: true, message: this.$t('common.pleaseSlect'), trigger: 'blur' }],
        content: [{ required: true, message: this.$t('feedBack.enter') }],
        managerId: [
          { required: true, message: this.$t('common.pleaseSlect'), trigger: 'blur' }
        ],
        flag: [{ required: true, message: this.$t('common.pleaseSlect'), trigger: 'blur' }],
        createrName: [
          { required: true, message: this.$t('feedBack.enter'), trigger: 'blur' }
        ]
      },
      isConsult: false,
      dialogVisible: false,
      more5MTimer: null,
      moreThen10Timer: null,
      repeatTimer: null,
      contactReg: /^([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|1[3-9]\d{9})$/
    }
  },
  props: {
    row: {
      type: Object
    },
    optionType: {
      // add:新增,editor:修改,recommit:旧单重提
      type: String,
      default: 'add'
    }
  },
  computed: {
    ...mapGetters(['getUser']),
    isEditor () {
      let type = ''
      this.optionType === 'add'
        ? (type = 1)
        : this.optionType === 'editor'
          ? (type = 2)
          : (type = 3)
      return type
    }
  },
  components: {
    WangEditor
  },
  methods: {
    async openDialog () {
      if (this.row) {
        this.fileList = []
        this.oldFiles = []
        this.form.title = this.row.title
        this.form.content = this.row.content
        this.form.type = this.row.problemType
        this.form.service = this.row.serviceModule
        this.form.contact = this.row.contactWay
        this.form.managerId = this.row.managerId
        this.form.createrName = this.row.createrName
        this.form.flag = this.row.enteredPersonId ? '1' : '0'
        this.row.attachments &&
          this.row.attachments.forEach(item => {
            this.oldFiles.push({ name: item })
          })
        this.fileList = [...this.oldFiles]
      } else {
        Object.assign(this.form, {
          type: '新需求',
          title: '',
          service: '',
          content: formatString,
          contact: '',
          managerId: '',
          flag: '0', // 提单类型：0 自提单，1：录入单
          createrName: ''
        })
      }
      this.isConsult = false
      this.dialogVisible = true
      if (!this.support.length) {
        this.getSupports()
      }
      if (!this.form.serviceList || !this.form.serviceList.length) {
        this.form.serviceList = await this.getServiceModules()
      }
    },
    closeForm () {
      Object.assign(this.form, {
        type: '新需求',
        title: '',
        service: '',
        content: formatString,
        contact: '',
        managerId: '',
        flag: '0', // 提单类型：0 自提单，1：录入单
        createrName: ''
      })
      this.$refs['form'] || this.$refs['form'].resetFields()
      this.dialogVisible = false
      this.$emit('close')
    },
    handleConsult (value) {
      if (value === '咨询类') {
        this.isConsult = true
      } else {
        this.isConsult = false
      }
    },
    submit () {
      this.form.content = this.$refs['edter'].getEditorHtml()
      this.$refs['form'].validate(valid => {
        if (valid) {
          let data = {
            problemType: this.form.type,
            serviceModule: this.form.service,
            title: this.form.title,
            content: this.form.content,
            contactWay: this.form.contact,
            managerId: this.form.managerId
          }
          if (this.form.flag === '1') {
            data.createrName = this.form.createrName
          }
          if (this.isEditor === 2) {
            this.updateBill(data)
          } else if (this.isEditor === 1) {
            this.applyBill(data)
          } else {
            this.recommitBill(data)
          }
        } else {
          return false
        }
      })
    },
    recommitBill (data) {
      data.status = 0
      remakeFeedback(data, this.row.id)
        .then(res => {
          if (res.code === 200) {
            this.$message({
              message: '重提单成功',
              type: 'success'
            })
            this.$emit('applySubmit')
            this.dialogVisible = false
          } else {
            this.$message.error(res.message)
          }
        })
        .catch(error => {
          throw new Error(error.message)
        })
    },
    applyBill (data) {
      applyBill(data, this.form.flag)
        .then(res => {
          if (res.code === 200) {
            this.$message({
              message: '提单成功',
              type: 'success'
            })

            this.dialogVisible = false
          } else {
            this.$message.error(res.message)
          }
        })
        .catch(error => {
          throw new Error(error.message)
        })
    },
    updateBill (data) {
      updateFeedback(
        {
          content: data.content,
          contactWay: data.contactWay,
          managerId: data.managerId,
          problemType: data.problemType,
          createrName: data.createrName,
          serviceModule: data.serviceModule
        },
        this.row.id
      ).then(res => {
        if (res.code === 200) {
          this.$emit('applySubmit')
          this.$message({
            message: this.$t('ruleConfigure.ModifiedSuccessfully'),
            type: 'success'
          })
          this.dialogVisible = false
        } else {
          this.$message.error(res.message)
        }
      })
    },
    getFileList (file, fileList) {
      if (fileList.length > 10) {
        if (this.moreThen10Timer) clearTimeout(this.moreThen10Timer)
        this.moreThen10Timer = setTimeout(() => {
          this.$message({ type: 'error', message: '单次只能上传10个问题' })
        }, 5)
        return
      }
      if (file.size / 1024 / 1024 > 5) {
        if (this.more5MTimer) clearTimeout(this.more5MTimer)
        this.more5MTimer = setTimeout(() => {
          this.$message({ type: 'error', message: '文件存在大于5M的文件' })
        }, 5)
        this.fileList = this.newFile.filter(
          v => v.size && v.size / 1024 / 1024 < 5
        )
        return
      }
      let isExit = this.fileList.find(k => k.name === file.name)
      if (isExit) {
        if (this.repeatTimer) clearTimeout(this.repeatTimer)
        this.repeatTimer = setTimeout(() => {
          this.$message({ type: 'warning', message: '不能重复上传文件' })
        }, 5)
      } else {
        this.newFile.push(file)
      }
      this.newFile = this.newFile.filter(
        v => v.size && v.size / 1024 / 1024 < 5
      )
      if (this.isEditor === 1 || !this.oldFiles.length) {
        this.fileList = this.newFile
      } else {
        this.fileList = Array.from(new Set([...this.fileList, ...this.newFile]))
      }
    },
    async uploadFile (id) {
      try {
        if (this.fileList.length) {
          let formData = new FormData()
          this.fileList.forEach(item => {
            formData.append('attachmentFiles', item.raw)
          })
          await uploadFile(id, formData)
        }
      } catch (error) {
        throw new Error(error.message)
      }
    },
    async updateUploadFile (id, type) {
      try {
        let formData = new FormData()
        this.newFile.forEach(item => {
          formData.append('attachmentFiles', item.raw)
        })
        this.oldFiles.forEach(item => {
          formData.append('originalFilenames', item.name)
        })
        await updateUploadFile(id, type, formData)
        this.$emit('applySubmit')
      } catch (error) {
        throw new Error(error.message)
      }
    },

    handleRemove (file) {
      this.oldFiles = this.oldFiles.filter(item => item.name !== file.name)
      this.newFile = this.newFile.filter(item => item.name !== file.name)
      this.fileList = this.fileList.filter(item => item.name !== file.name)
    },
    getSupports () {
      getSupportSelect({
        role: 'manager'
      }).then(res => {
        if (res && res.code === 200) {
          this.support = res.result
        } else {
          this.support = []
        }
      }).catch(() => {
        this.support = []
      })
    }
  }
}
</script>

<style lang="less" scoped>
.apply {
  text-align: left;
  .content {
    display: flex;
    .img {
      margin-right: 26px;
      > img {
        min-width: 300px;
        height: 86vh;
      }
    }
    .main {
      height: 86vh;
      .title {
        font-size: 18px;
        font-weight: 500;
        height: 20px;
      }
      flex: 1;
      .right-content {
        margin-top: 20px;
        height: calc(86vh - 50px);
        overflow-y: auto;
        padding-right: 10px;
      }
      .tip {
        font-size: 10px;
        color: #aaaaaa;
      }
      .button {
        text-align: center;
        margin-top: 40px;
      }

      .contact {
        padding-bottom: 10px;
      }

      .file-list {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        margin-top: 10px;
        .file {
          height: 50px;
          width: 23%;
          margin-right: 2%;
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          background: #f5f6f8;
          border-radius: 8px;
          .file-info {
            flex: 1;
            width: 0;
            flex-shrink: 0;
          }
        }
      }
      .upload-file {
        .upload-title {
          font-size: 14px;
          font-weight: 550px;
          margin-top: 26px;
        }
        .upload {
          width: 100%;
        }
      }
      .el-upload__text {
        width: 100%;
        text-align: center;
        line-height: 50px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }
  }
}
</style>
<style lang="less">
.apply {
  .dialogClass {
    border-radius: 10px;
    margin-right: 151px;
  }
  .el-dialog__header {
    padding: 10px !important;
  }
  .el-dialog__body {
    padding: 0 20px 20px !important;
  }
  .right-content {
    .el-radio-group {
      .el-radio__input {
        display: none;
      }
      .is-checked {
        background: #4971ff;
        span {
          color: white;
        }
      }
      .el-radio {
        margin-right: 15px;
      }
    }
    .el-select,
    .el-input,
    .w-e-text {
      background: #f5f6f8 !important;
      input {
        background: #f5f6f8 !important;
      }
    }
    .el-upload-dragger {
      width: 100%;
      height: 52px;
    }
    .el-upload.el-upload--text {
      width: 100%;
    }
  }
  .type,
  .service {
    display: flex;
    .el-form-item__label {
      margin-right: 10px;
    }
  }
  .review {
    .el-form-item__label {
      margin-right: 23px;
    }
  }
  .upload-file {
    margin: 5px 0 20px;
  }
}
</style>
