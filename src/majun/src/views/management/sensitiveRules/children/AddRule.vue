<template>
  <div class="ruleconfigure-container">
    <el-form
      label-position="right"
      ref="addSensitiveForm"
      :model="formInfo"
      :rules="ruleList"
      label-width="110px"
    >
      <el-form-item
        :label="$t('ruleConfigure.regularExpression')"
        prop="sensitiveValue"
      >
        <el-input
          type="textarea"
          :autosize="{ minRows: 3 }"
          :placeholder="$t('ruleConfigure.plzEnterRegularExpression')"
          v-model="formInfo.sensitiveValue"
        ></el-input>
      </el-form-item>
      <el-form-item
        :label="$t('ruleConfigure.SensitiveDesc')"
        prop="sensitiveDesc"
      >
        <el-input
          :placeholder="$t('ruleConfigure.plzEnterRegularExpressionDescription')"
          v-model="formInfo.sensitiveDesc"
        ></el-input>
      </el-form-item>
      <el-form-item
        :label="$t('ruleConfigure.SensitiveWordTypes')"
        prop="type"
      >
        <el-select
          v-model="formInfo.type"
          :placeholder="$t('ruleConfigure.plzSelectSensitiveType')"
          clearable
        >
          <el-option
            v-for="(item, key) in sensitiveTypes"
            :label="item"
            :value="key"
            :key="key"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item
        :label="$t('ruleConfigure.uniqueIdentification')"
        prop="sensitiveId"
      >
        <el-input v-model="formInfo.sensitiveId" :placeholder="$t('ruleConfigure.plzEnterUniqueIdentifier')"></el-input>
      </el-form-item>
      <el-form-item
        :label="$t('ruleConfigure.IsItEnabled')"
        prop="status"
        class="alignRight"
      >
        <el-switch
          v-model="formInfo.status"
          active-value="1"
          inactive-value="0"
        ></el-switch>
      </el-form-item>
    </el-form>
    <div class="dialogBtns">
      <el-button @click="submitForm" type="primary"
        >{{ $t('common.confirm') }}</el-button
      >
      <el-button @click="$emit('closeDialog')" type="info">{{ $t('feedBack.cancel') }}</el-button>
    </div>
  </div>
</template>

<script>
import { addOrUpdateSensitive } from '@/majun/src/api/ruleSet'
export default {
  name: 'AddRule',
  props: {
    formInfo: {
      type: Object,
      default: () => {
        return {}
      }
    },
    type: {
      type: String,
      default: ''
    },
    sensitiveTypes: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data () {
    return {
      ruleList: {
        type: [
          { required: true, message: this.$t('ruleConfigure.plzSelectSensitiveType'), trigger: 'change' }
        ],
        sensitiveValue: [
          { required: true, message: this.$t('ruleConfigure.plzEnterRegularExpression'), trigger: 'blur' }
        ],
        sensitiveId: [
          { required: true, message: this.$t('ruleConfigure.plzEnterUniqueIdentifier'), trigger: 'blur' }
        ]
      }
    }
  },

  components: {

  },

  computed: {

  },

  created () {
  },
  beforeDestroy () {

  },

  methods: {
    submitForm () {
      this.$refs['addSensitiveForm'].validate(valid => {
        if (valid) {
          const url = this.type === 'add' ? 'create' : 'update'
          addOrUpdateSensitive(url, this.formInfo).then(res => {
            if (res && res.code === 200) {
              this.$message.success(this.type === 'add' ? this.$t('ruleConfigure.AddedSuccessfully') : this.$t('ruleConfigure.ModifiedSuccessfully'))
              this.$emit('closeDialog', 'refresh', this.type)
            } else {
              this.$message.error(res.message)
            }
          })
        } else {
          return false
        }
      })
    }
  }
}
</script>
