<script setup lang="ts">
import { h, toRefs } from 'vue';

import { ElOption, ElSelect } from 'element-plus';

import { MEMBER_TYPE_OPTIONS } from '#/utils/common';

const props = defineProps({
  userForm: {
    type: Object,
    default: () => {
      return {
        accountLogin: '',
        accountPlatform: 'gitcode',
      };
    },
  },
  isHybrid: {
    type: Boolean,
    default: false,
  },
  formLabel: {
    type: String,
    default: '',
  },
});
const emit = defineEmits(['getFormInfor']);
const { userForm } = toRefs(props);
function handleSelectChange() {
  userForm.value.accountLogin = '';
}

function getFormInfor() {
  emit('getFormInfor', {
    ...userForm.value,
  });
}

const MemberTypeSelect = {
  setup() {
    return () =>
      h(
        ElSelect,
        {
          modelValue: userForm.value.accountPlatform,
          'onUpdate:modelValue': (val) =>
            (userForm.value.accountPlatform = val),
          onChange: handleSelectChange,
        },
        () =>
          MEMBER_TYPE_OPTIONS.map((item) =>
            h(ElOption, {
              key: item.prop,
              label: item.label,
              value: item.prop,
            }),
          ),
      );
  },
};
</script>

<template>
  <div
    class="contact-container contact-container-unscoped"
    :class="{ 'contact-hybrid': isHybrid }"
  >
    <el-form-item
      v-if="!isHybrid"
      prop="accountPlatform"
      class="select-form-item"
      :label="formLabel"
    >
      <MemberTypeSelect />
    </el-form-item>
    <el-form-item
      v-if="userForm.accountPlatform === 'uniportal'"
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

<style lang="less">
.backend-main .el-dialog .el-dialog__body .el-form {
  .contact-container-unscoped {
    .el-form-item {
      margin: 0;
      &:last-child {
        margin: 0;
      }
      &.select-form-item {
        margin-right: 12px;
      }
    }
  }
}
</style>

<style lang="less" scoped>
.contact-container {
  width: 100%;
  display: flex;
  align-items: center;
  :deep > .el-form-item {
    margin: 0;
  }
  > .el-form-item.select-form-item {
    margin-bottom: 0;
    :deep .el-select {
      width: 150px;
      > .el-select__wrapper {
        min-width: 150px;
      }
    }
  }
  > .el-form-item.input-form-item {
    width: calc(100% - 162px);
    :deep > .el-form-item__content > .el-input-group--prepend {
      & > .el-input-group__prepend {
        background-color: var(--el-input-bg-color);
        > .el-select {
          width: 150px;
          > .el-select__wrapper {
            min-width: 150px;
          }
        }
      }
    }

    :deep > .el-form-item__content {
      margin-left: 0 !important;
    }
  }

  &.contact-hybrid .input-form-item {
    width: 100%;
    margin-right: 0;
  }
}
</style>
