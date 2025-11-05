<template>
  <div class="ruleconfigure-container">
    <el-form
      ref="addRuleForm"
      :model="formInfo"
      :rules="ruleList"
      label-position="right"
      label-width="auto"
    >
      <el-form-item :label="$t('daily.rule')" prop="ruleName">
        <el-input
          v-model="formInfo.ruleName"
          :placeholder="$t('feedBack.enter')"
        />
      </el-form-item>

      <el-form-item
        :label="$t('ruleConfigure.ruleDescription')"
        prop="ruleDesc"
      >
        <el-input
          v-model="formInfo.ruleDesc"
          :placeholder="$t('feedBack.enter')"
        />
      </el-form-item>

      <el-form-item
        :label="$t('ruleConfigure.language')"
        prop="ruleLanguage"
        :rules="[{ required: true, message: $t('ruleConfigure.plzlanguage') }]"
      >
        <el-select
          v-model="formInfo.ruleLanguage"
          clearable
          :placeholder="$t('ruleConfigure.plzlanguage')"
        >
          <el-option
            v-for="item in language"
            :key="item.lg"
            :label="item.lg"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item :label="$t('ruleConfigure.tag')" prop="tag">
        <el-input v-model="formInfo.tag" :placeholder="$t('feedBack.enter')" />
      </el-form-item>

      <el-form-item
        :label="$t('ruleConfigure.rightExample')"
        prop="rightExample"
      >
        <el-input
          v-model="formInfo.rightExample"
          type="textarea"
          :autosize="{ minRows: 3 }"
          :placeholder="$t('ruleConfigure.PlsEnterSampleContent')"
        />
      </el-form-item>

      <el-form-item
        :label="$t('ruleConfigure.errorExample')"
        prop="errorExample"
      >
        <el-input
          v-model="formInfo.errorExample"
          type="textarea"
          :autosize="{ minRows: 3 }"
          :placeholder="$t('ruleConfigure.PlsEnterSampleContent')"
        />
      </el-form-item>

      <el-form-item
        :label="$t('ruleConfigure.updateExample')"
        prop="reviseOpinion"
      >
        <el-input
          v-model="formInfo.reviseOpinion"
          type="textarea"
          :autosize="{ minRows: 3 }"
          :placeholder="$t('ruleConfigure.PlsEnterSuggestions')"
        />
      </el-form-item>

      <el-form-item
        :label="$t('ruleConfigure.ScannableFileSuffixes')"
        prop="fileIds"
        label-width="140px"
      >
        <el-input v-model="formInfo.fileIds" />
      </el-form-item>

      <el-form-item
        :label="$t('ruleConfigure.RepairChapterName')"
        prop="linkName"
        label-width="140px"
      >
        <el-input v-model="formInfo.linkName" />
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
        />
      </el-form-item>
    </el-form>

    <div class="dialogBtns">
      <el-button type="primary" @click="submitForm">
        {{ $t('common.confirm') }}
      </el-button>
      <el-button type="info" @click="$emit('closeDialog')">
        {{ $t('feedBack.cancel') }}
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, toRefs } from 'vue';
import { ElMessage } from 'element-plus';
import { languageList } from '@/majun/src/utils/common';
import { CSV_RULE } from '@/utils/until.js';
import {
  createAntiPoisonRules,
  updateAntiPoisonRules,
} from '@/api/ruleSetAndInspection/api';

const props = defineProps({
  formInfo: { type: Object, default: () => ({}) },
  type: { type: String, default: '' },
});

const { formInfo, type } = toRefs(props);

const emit = defineEmits(['closeDialog']);

const language = languageList;

const ruleList = ref({
  ruleName: [{ required: true, message: '请输入' }, CSV_RULE],
  ruleDesc: [{ required: true, message: '请输入' }, CSV_RULE],
  tag: [CSV_RULE],
  rightExample: [CSV_RULE],
  errorExample: [CSV_RULE],
  reviseOpinion: [CSV_RULE],
  fileIds: [CSV_RULE],
  linkName: [CSV_RULE],
});

const addRuleForm = ref();

function submitForm() {
  addRuleForm.value.validate((valid) => {
    if (!valid) return;
    const api =
      type.value === 'add' ? createAntiPoisonRules : updateAntiPoisonRules;
    api({
      data: {
        ...formInfo.value,
      },
    })
      .then((res) => {
        if (res?.code === 200) {
          ElMessage.success(props.type === 'add' ? '添加成功' : '修改成功');
          emit('closeDialog', 'refresh', props.type);
        } else {
          ElMessage.error(res.message);
        }
      })
      .catch((err) => ElMessage.error(err.message));
  });
}
</script>

<style lang="less" scoped>
.dialogBtns {
  text-align: center;
}
</style>
