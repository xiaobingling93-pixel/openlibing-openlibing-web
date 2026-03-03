<template>
  <div class="policy-container">
    <div class="main">
      <div class="left-part">
        <div class="title" @click="toggle">
          <img
            src="@/assets/images/home/arrow.png"
            alt=""
            :class="{ rotate: !showTabs }"
          />
          {{ $t('userCenter.webProtocol') }}
        </div>
        <div class="tab-list" v-if="showTabs">
          <div
            v-for="(tab, index) in tabs"
            :key="index"
            :class="['tab', { active: activeName === tab.prop }]"
            @click="switchTab(tab)"
          >
            <span> - </span>{{ $t(tab.label) }}
          </div>
        </div>
      </div>
      <div class="right-part">
        <template v-if="activeName === 'policyStatement'">
          <privacy-policy />
        </template>
        <template v-if="activeName === 'cookieProtocol'">
          <cookie-protocol />
        </template>
        <template v-if="activeName === 'collectionChecklist'">
          <collection-checklist />
        </template>
        <template v-if="activeName === 'contactUs'">
          <contact-us />
        </template>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import PrivacyPolicy from './PrivacyPolicy.vue';
import cookieProtocol from './cookieProtocol.vue';
import collectionChecklist from './collectionChecklist.vue';
import ContactUs from './ContactUs.vue';
const router = useRouter();
const route = useRoute();
const tabs = [
  { label: 'userCenter.policyStatement', prop: 'policyStatement' },
  { label: 'userCenter.cookieProtocol', prop: 'cookieProtocol' },
  { label: 'userCenter.collectionChecklist', prop: 'collectionChecklist' },
  { label: 'userCenter.contactUs', prop: 'contactUs' },
];
const activeName = ref('policyStatement');
const showTabs = ref(true);

onMounted(() => {
  activeName.value = route.query.activeName;
});
const toggle = () => {
  showTabs.value = !showTabs.value;
};
const switchTab = (item) => {
  activeName.value = item.prop;
  router.replace({
    path: 'policy',
    query: {
      activeName: item.prop,
    },
  });
};
</script>
<style lang="less" scoped>
.policy-container {
  background-color: #f1f1f4;
  height: 100%;
  padding: 20px 0;
  display: flex;
  justify-content: center;

  .main {
    width: 1200px;
    height: 100%;
    display: flex;
    justify-content: space-between;

    .left-part {
      width: 245px;
      background-color: #ffffff;
      height: 100%;
      border-radius: 4px;
      padding: 20px 0 20px 20px;
      color: #000000;

      .title {
        display: flex;
        align-items: center;
        font-size: 16px;
        margin-bottom: 15px;
        cursor: pointer;

        img {
          margin-right: 10px;

          &.rotate {
            transform: rotate(180deg);
          }
        }
      }

      .tab-list {
        padding-left: 20px;

        .tab {
          height: 36px;
          line-height: 36px;
          cursor: pointer;
          color: #666;

          span {
            margin-right: 5px;
          }

          &.active {
            color: #4971ff;
          }
        }
      }
    }

    .right-part {
      width: 937px;
      background-color: #ffffff;
      height: 100%;
      border-radius: 4px;
      padding: 0 20px;
      overflow: auto;
    }
  }
}
</style>
