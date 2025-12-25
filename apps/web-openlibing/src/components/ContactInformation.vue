<template>
  <div class="contact-container" :class="{ 'contact-hybrid': isHybrid }">
    <el-form-item
      v-if="!isHybrid"
      prop="accountPlatform"
      class="select-form-item"
    >
      <MemberTypeSelect />
    </el-form-item>
    <el-form-item
      v-if="userForm.accountPlatform === 'email'"
      prop="userEmail"
      class="input-form-item"
    >
      <el-input
        v-model="userForm.userEmail"
        @change="getFormInfor"
        placeholder="示例：example@xxx.com"
      >
        <template #prepend v-if="isHybrid">
          <MemberTypeSelect />
        </template>
      </el-input>
    </el-form-item>
    <el-form-item
      v-else-if="userForm.accountPlatform === 'uniportal'"
      prop="accountLogin"
      class="input-form-item"
    >
      <el-input
        v-model="userForm.accountLogin"
        @change="getFormInfor"
        placeholder="示例：x00123456"
      >
        <template #prepend v-if="isHybrid">
          <MemberTypeSelect />
        </template>
      </el-input>
    </el-form-item>
    <el-form-item v-else prop="accountLogin" class="input-form-item">
      <el-input
        v-model="userForm.accountLogin"
        @change="getFormInfor"
        placeholder="示例：xxx"
        @keydown.enter="getFormInfor"
      >
        <template #prepend v-if="isHybrid">
          <MemberTypeSelect />
        </template>
      </el-input>
    </el-form-item>
  </div>
</template>

<script setup lang="ts">
import { h, toRefs } from 'vue';
import { ElSelect, ElOption } from 'element-plus'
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
  isHybrid: {
    type: Boolean,
    default: false,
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

const MemberTypeSelect = {
  setup() {
    return () => h(
      ElSelect,
      {
        modelValue: userForm.value.accountPlatform,
        'onUpdate:modelValue': (val) => userForm.value.accountPlatform = val,
        style: { width: '150px' },
        onChange: handleSelectChange,
      },
      () => MEMBER_TYPE_OPTIONS.map(item => h(ElOption, {
        key: item.prop,
        label: item.label,
        value: item.prop,
      })),
    );
  },
}
</script>

<style lang="less" scoped>
.contact-container {
  width: 100%;
  display: flex;
  align-items: center;
  .select-form-item {
    margin-right: 12px;
    margin-bottom: 0;
  }
  .input-form-item {
    width: calc(100% - 162px);
    :deep .el-input-group__prepend {
      background-color: var(--el-input-bg-color);
    }
  }

  &.contact-hybrid .input-form-item {
    width: 100%;
    margin-right: 0;
  }
}
</style>
