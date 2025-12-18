<template>
  <div class="contact-container">
    <el-form-item prop="accountPlatform" class="select">
      <el-select
        v-model="userForm.accountPlatform"
        style="width: 150px"
        @change="handleSelectChange"
      >
        <el-option
          v-for="item in MEMBER_TYPE_OPTIONS"
          :key="item.prop"
          :label="item.label"
          :value="item.prop"
        />
      </el-select>
    </el-form-item>
    <el-form-item
      v-if="userForm.accountPlatform === 'email'"
      prop="userEmail"
      class="input"
    >
      <el-input
        v-model="userForm.userEmail"
        @change="getFormInfor"
        placeholder="示例：example@xxx.com"
      />
    </el-form-item>
    <el-form-item
      v-else-if="userForm.accountPlatform === 'uniportal'"
      prop="accountLogin"
      class="input"
    >
      <el-input
        v-model="userForm.accountLogin"
        @change="getFormInfor"
        placeholder="示例：x00123456"
      />
    </el-form-item>
    <el-form-item v-else prop="accountLogin" class="input">
      <el-input
        v-model="userForm.accountLogin"
        @change="getFormInfor"
        placeholder="示例：xxx"
        @keydown.enter="getFormInfor"
      />
    </el-form-item>
  </div>
</template>

<script setup lang="ts">
import { toRefs } from 'vue';
import { MEMBER_TYPE_OPTIONS } from '#/utils/common';

const props = defineProps({
  userForm: {
    type: Object,
    default: () => {
      return {
        userEmail: '',
        accountLogin: '',
        accountPlatform: 'email',
      };
    },
  },
});
const { userForm } = toRefs(props);
const emit = defineEmits(['getFormInfor']);

function handleSelectChange() {
  userForm.value.userEmail = '';
  userForm.value.accountLogin = '';
}

function getFormInfor() {
  emit('getFormInfor', {
    ...userForm.value,
  });
}
</script>

<style lang="less">
.contact-container {
  width: 100%;
  display: flex;
  align-items: center;
  .select.el-form-item {
    margin-right: 12px !important;
    margin-bottom: 0 !important;
    .el-select__wrapper {
      min-width: 0 !important;
    }
  }
  .input.el-form-item {
    width: calc(100% - 162px);
  }
}
</style>
