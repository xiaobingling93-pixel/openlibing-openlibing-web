<template>
  <div>
    <el-form
      ref="ruleForm"
      :model="ruleForm"
      :rules="shieldRules"
      label-width="auto"
      label-position="top"
      class="rule-form form-common"
    >
      <el-form-item prop="vendor" class="row">
        <template #label>
          <div>
            供应商
            <el-tooltip placement="top">
              <template #content>
                <div>完全匹配</div>
              </template>
              <el-icon class="el-icon-question"><question-filled /></el-icon>
            </el-tooltip>
          </div>
        </template>
        <el-input v-model="ruleForm.vendor" />
      </el-form-item>
      <el-form-item prop="shieldRole" class="row">
        <template #label>
          <div>
            组件名称
            <el-tooltip placement="top">
              <template #content>
                <div>
                  模糊匹配，*全部屏蔽，例如open，匹配规则可设置为o*、*p*、*n
                </div>
              </template>
              <el-icon class="el-icon-question"><question-filled /></el-icon>
            </el-tooltip>
          </div>
        </template>
        <el-input v-model="ruleForm.shieldRole" @blur="getHitNumber" />
      </el-form-item>
      <el-form-item v-if="hitNumber || hitNumber === 0">
        <el-tag style="margin-left: 86px" type="warning">
          此规则能屏蔽问题个数：{{ hitNumber }}
        </el-tag>
      </el-form-item>
    </el-form>
    <div class="dialog-btns">
      <el-button type="primary" @click="submitForm('ruleForm')">确定</el-button>
      <el-button @click="resetForm('ruleForm')">重置</el-button>
    </div>
  </div>
</template>
<script>
import systemConfiguration from '@/api/scaApi/systemConfiguration';

const shieldRules = {
  vendor: [{ required: true, message: '请选择供应商', trigger: 'blur' }],
  shieldRole: [{ required: true, message: '请输入屏蔽规则', trigger: 'blur' }],
};
export default {
  name: 'addRule',
  components: {},
  props: {
    chooseDatas: {
      type: Object,
      default: () => {
        return {};
      },
      require: true,
    },
    childChooseDatas: {
      type: Object,
      default: () => {
        return {};
      },
      require: true,
    },
  },
  data() {
    return {
      ruleForm: {
        vendor: '',
        shieldRole: '',
      },
      shieldRules,
      hitNumber: null,
    };
  },
  computed: {},
  watch: {},
  created() {},
  methods: {
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.confirmAddShield();
        } else {
          return false;
        }
      });
    },
    resetForm(formName) {
      this.$refs[formName].resetFields();
      this.hitNumber = null;
    },
    confirmAddShield() {
      const params = {
        communityName: this.chooseDatas.community,
        repository: this.childChooseDatas.repository,
        vendor: this.ruleForm.vendor,
        shieldRole: this.ruleForm.shieldRole,
        platform: this.childChooseDatas?.platform || '',
      };
      systemConfiguration
        .shieldAdd({ data: params })
        .then((res) => {
          this.$message({
            type: 'success',
            message: res && res.message,
          });
          this.resetForm('ruleForm');
          this.$emit('submitForm');
        })
        .catch((e) => {
          this.$message({
            type: 'error',
            message: e?.message || '添加失败',
          });
        });
    },
    getHitNumber() {
      const { vendor, shieldRole } = this.ruleForm;
      if (!vendor || !shieldRole) {
        return;
      }
      const params = {
        scanId: this.childChooseDatas.id,
        vendor: vendor,
        component: shieldRole,
      };
      systemConfiguration
        .getHitNumber({ params })
        .then((res) => {
          if (res && res.code === 200) {
            this.hitNumber = res.data;
          } else {
            this.hitNumber = null;
          }
        })
        .catch((e) => {
          this.hitNumber = null;
          this.$message({
            type: 'error',
            message: e && e.message,
          });
        });
    },
  },
};
</script>

<style lang="less" scoped>
.el-icon-question {
  color: #a7a8bc;
}
</style>
<style lang="less">
.rule-form.el-form {
  .el-form-item__label {
    display: flex;
    align-items: center;
    justify-content: flex-start;
  }
}
</style>
