<script setup lang="ts">
import AccountBind from '@/views/UserInfo/AccountBind.vue';
import AccountSecurity from '@/views/UserInfo/AccountSecurity.vue';
import EmailControl from '@/views/UserInfo/EmailControl.vue';
import PersonalInfo from '@/views/UserInfo/PersonalInfo.vue';
</script>

<template>
  <div class="account-setting">
    <div class="account-setting-container table-format">
      <EmailControl class="item-format" />
      <AccountBind class="item-format" />
      <PersonalInfo class="item-format" />
      <AccountSecurity class="item-format" />
    </div>
  </div>
</template>

<style scoped lang="less">
@import '../../assets/css/table-format.less';
.account-setting {
  height: 100%;
  overflow-y: scroll;
  .account-setting-container {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 20px;
  }
  .item-format {
    padding: 0px;
    height: auto;
  }
}
</style>
