<template>
  <div class="ruleconfigure-container">
    <el-form
      label-position="right"
      ref="addRuleForm"
      :model="formInfo"
      :rules="ruleList"
      label-width="auto"
    >
      <el-form-item
        :label="$t('daily.rule')"
        prop="ruleName"
      >
        <el-input v-model="formInfo.ruleName" :placeholder="$t('feedBack.enter')"></el-input>
      </el-form-item>
      <el-form-item
        :label="$t('ruleConfigure.ruleDescription')"
        prop="ruleDesc"
      >
        <el-input v-model="formInfo.ruleDesc" :placeholder="$t('feedBack.enter')"></el-input>
      </el-form-item>
      <el-form-item
        :label="$t('ruleConfigure.language')"
        prop="ruleLanguage"
        :rules="[{ required: true, message: $t('ruleConfigure.plzlanguage') }]"
      >
        <!-- <el-input v-model="formInfo.ruleLanguage"></el-input> -->
        <el-select
          v-model="formInfo.ruleLanguage"
          :placeholder="$t('ruleConfigure.plzlanguage')"
          clearable
        >
          <el-option
            v-for="item in language"
            :label="item.lg"
            :value="item.value"
            :key="item.lg"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item
        :label="$t('ruleConfigure.tag')"
        prop="tag"
      >
        <el-input v-model="formInfo.tag" :placeholder="$t('feedBack.enter')"></el-input>
      </el-form-item>
      <el-form-item
        :label="$t('ruleConfigure.rightExample')"
        prop="rightExample"
      >
        <el-input
          type="textarea"
          :autosize="{ minRows: 3 }"
          :placeholder="$t('ruleConfigure.PlsEnterSampleContent')"
          v-model="formInfo.rightExample"
        ></el-input>
      </el-form-item>
      <el-form-item
        :label="$t('ruleConfigure.errorExample')"
        prop="errorExample"
      >
        <el-input
          type="textarea"
          :autosize="{ minRows: 3 }"
          :placeholder="$t('ruleConfigure.PlsEnterSampleContent')"
          v-model="formInfo.errorExample"
        ></el-input>
      </el-form-item>
      <el-form-item
        :label="$t('ruleConfigure.updateExample')"
        prop="reviseOpinion"
      >
        <el-input
          type="textarea"
          :autosize="{ minRows: 3 }"
          :placeholder="$t('ruleConfigure.PlsEnterSuggestions')"
          v-model="formInfo.reviseOpinion"
        ></el-input>
      </el-form-item>
      <el-form-item
        :label="$t('ruleConfigure.ScannableFileSuffixes')"
        prop="fileIds"
        label-width="140px"
      >
        <el-input v-model="formInfo.fileIds"></el-input>
      </el-form-item>
      <el-form-item
        :label="$t('ruleConfigure.RepairChapterName')"
        prop="linkName"
        label-width="140px"
      >
        <el-input v-model="formInfo.linkName"></el-input>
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
import { addOrUpdatePoisonCheckRule } from '@/majun/src/api/ruleSet'
import { languageList } from '@/majun/src/utils/common'
import { CSV_RULE } from '@/majun/src/utils/until.js'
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
    }
  },
  data () {
    return {
      // formInfo: {},
      language: languageList,
      ruleList: {
        ruleName: [
          { required: true, message: this.$t('feedBack.enter') },
          CSV_RULE
        ],
        ruleDesc: [
          { required: true, message: this.$t('feedBack.enter') },
          CSV_RULE
        ],
        tag: [ CSV_RULE ],
        rightExample: [ CSV_RULE ],
        errorExample: [ CSV_RULE ],
        reviseOpinion: [ CSV_RULE ],
        fileIds: [ CSV_RULE ],
        linkName: [ CSV_RULE ]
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
      this.$refs['addRuleForm'].validate(valid => {
        if (valid) {
          const url = `checkRule/${this.type === 'add' ? 'create' : 'update'}/rule`
          addOrUpdatePoisonCheckRule(url, this.formInfo).then(res => {
            if (res && res.code === 200) {
              this.$message.success(this.type === 'add' ? this.$t('ruleConfigure.AddedSuccessfully') : this.$t('ruleConfigure.ModifiedSuccessfully'))
              this.$emit('closeDialog', 'refresh', this.type)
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
    }
  }
}
</script>
