<script setup lang="ts">
import AccountBind from '@/views/UserInfo/AccountBind.vue';
import AccountSecurity from '@/views/UserInfo/AccountSecurity.vue';
import EmailControl from '@/views/UserInfo/EmailControl.vue';
import PersonalInfo from '@/views/UserInfo/PersonalInfo.vue';
</script>

<template>
  <div class="account-setting">
    <div class="account-setting-container table-format">
      <div class="bgc-w">
        <EmailControl class="item-format" />
      </div>
      <div class="bgc-w">
        <AccountBind class="item-format" />
      </div>
      <div class="bgc-w">
        <PersonalInfo class="item-format" />
      </div>
      <div class="bgc-w">
        <AccountSecurity class="item-format" />
      </div>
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
  .bgc-w {
    background-color: #fff;
  }
  .item-format {
    padding: 0px;
    height: auto;
  }
}
</style>
