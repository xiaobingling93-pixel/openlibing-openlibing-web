<template>
  <el-dialog
    title="新建反馈"
    v-model:visible="createDialog"
    width="900px"
    @closed="closeCreateDialog"
  >
    <div class="addDialog">
      <el-form
        ref="addForm"
        :model="addRuleForm"
        :rules="rules"
        label-width="80px"
        label-position="left"
        class="required"
      >
        <el-form-item label="标题" prop="title">
          <el-input
            v-model.trim="addRuleForm.title"
            size="small"
            placeholder="请输入标题"
          />
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <editor
            v-if="createDialog"
            :able-edit="false"
            :height="200"
            v-model:target="wangeditorObj"
            v-model:value="addRuleForm.content"
          />
        </el-form-item>
        <el-form-item label="处理人" prop="handleUser">
          <el-select
            v-model="addRuleForm.handleModule"
            size="small"
            class="handle-select"
            placeholder="请选择模块"
            @change="handleModuleChange"
          >
            <el-option
              v-for="(item, index) in moduleOptions"
              :key="index"
              :label="item.name"
              :value="item.moudle"
            />
          </el-select>
          <el-select
            v-model="addRuleForm.handleUser"
            size="small"
            class="handle-select"
            placeholder="请选择处理人"
          >
            <el-option
              v-for="(item, index) in moduleOwners"
              :key="index"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <div class="btns">
        <el-button
          class="button"
          size="small"
          @click="closeCreateDialog"
        >取 消</el-button>
        <el-button
          class="button"
          size="small"
          type="primary"
          @click="submit"
        >确 定</el-button>
        <span @click="createDialog = false">
          <router-link
            v-if="$route.path !== '/MyReply'"
            to="/MyReply"
            class="myReply"
          >我的反馈</router-link>
        </span>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import editor from '@/sca/src/components/wangEditor'
import { mapGetters } from 'pinia'

export default {
  name: 'AddQuestionDialog',
  components: {
    editor
  },
  props: {
    'isFloat': {
      type: Boolean,
      default: false
    },
    'show': {
      type: Boolean
    }
  },
  data() {
    const contentReg = (rule, value, callback) => {
      if (value === '<p><br></p>') {
        callback(new Error('请输入内容'))
      } else {
        callback()
      }
    }
    return {
      moduleOptions: [],
      moduleOwners: [],
      addRuleForm: {
        title: '',
        content: '',
        handleModule: '',
        handleUser: ''
      },
      rules: {
        title: [
          { required: true, message: '反馈标题不能为空', trigger: 'blur' },
          { min: 1, max: 200, message: '标题长度在 1 到 200 个字符', trigger: 'blur' }
        ],
        content: [
          { required: true, trigger: 'blur', validator: contentReg }
        ],
        handleModule: [{
          required: true,
          message: '请选择问题模块',
          trigger: 'blur'
        }],
        handleUser: [{
          required: true,
          message: '请选择处理人',
          trigger: 'blur'
        }]
      },
      wangeditorObj: {}
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'handleUserOptions']),
    createDialog: {
      get() {
        return this.show
      },
      set(val) {
        this.$emit('update:show', val)
      }
    }
  },
  mounted() {
    this.getMoudleOptions()
  },
  methods: {
    getMoudleOptions() {
      this.moduleOptions = this.handleUserOptions.modules
    },
    handleModuleChange(val) {
      const list = this.handleUserOptions.moduleOwners || []
      list.forEach(item => {
        if (item.moudle === val) {
          this.moduleOwners = item.name
          this.addRuleForm.handleUser = item.name[0]
        }
      })
    },

    // 关闭添加弹窗
    closeCreateDialog() {
      this.createDialog = false
      this.addRuleForm.title = ''
      this.addRuleForm.content = ''
      this.addRuleForm.handleModule = ''
      this.addRuleForm.handleUser = ''
      this.$refs['addForm'].resetFields()
    },

    // 新增问题反馈提交
    submit() {
      this.addRuleForm.content = this.wangeditorObj.txt.html()
      this.$refs['addForm'].validate((valid) => {
        if (valid) {
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
    .addDialog {
        .handle-select{
            width: 49.5%;
        }
    }
    .btns {
        display: flex;
        justify-content: center;
        align-items: center;
        margin-top: 30px;
        margin-bottom: -10px;
        .button {
            width: 96px;
        }
        .myReply{
            color: #1B8ADB;
            text-decoration: underline;
            margin-left: 15px;
        }
    }
</style>
