<template>
  <div style="width: 100%; height: 100%; overflow: hidden">
    <div v-if="!app.appTokenInfo.initToken" class="empty-wrapper">
      <div><img style="height: 300px" :src="emptyPic" /></div>
      <div class="tip-text">
        需要绑定代码托管平台，请到<span class="link" @click="goToAccountCenter"
          >个人中心</span
        >绑定 gitee 或 gitcode 账号，具体操作可参考<span
          class="link"
          @click="goToHelpCenter2"
          >指导</span
        >。
      </div>
    </div>
    <iframe
      v-else
      :key="
        app.projectInfo.projectName +
        app.appTokenInfo.initToken +
        app.appTokenInfo.projectName
      "
      id="majun-iframe"
      :src="finalUrl"
      style="border: none; width: 100%; height: 100%"
    ></iframe>
  </div>
</template>

<script setup>
import {
  defineProps,
  watch,
  nextTick,
  onUnmounted,
  onMounted,
  computed,
} from 'vue';
import { useAppStore } from '@/stores/app.ts';
import { ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import { saveMenuLastMemory } from '@/utils/tools.ts';
import emptyPic from '@/assets/images/common/no-data.png';

const host = import.meta.env.VITE_APP_IFRAME_URL;
const props = defineProps(['url']);
const app = useAppStore();
const hideFeedback = computed(() => {
  return app?.user?.accountPlatform === 'uniportal' ? '&hideFeedback=1' : '';
});
const router = useRouter();
const finalUrl = computed(() => {
  const tmpUrl = `${host}${decodeURIComponent(props.url)}`;
  const parsedUrl = new URL(tmpUrl);

  const addQuery =
    (parsedUrl.search ? '&' : '?') +
    `openlibing=1&p=${app.appTokenInfo.projectName}${hideFeedback.value}`;

  return tmpUrl + addQuery;
});

function readMsg(e) {
  if (e.data?.type === 'login') {
    app.initAppToken();
  }

  if (e.data?.type === 'jumpWiki') {
    const wikiId = e.data.wikiId;

    goToHelpCenter();
    router.push({ name: 'helpCenter', query: { id: wikiId } });
  }
}

function goToHelpCenter() {
  const tag = { name: 'helpCenter', label: '帮助中心' };
  const index = app.tagList.findIndex((item) => item.name === tag.name);

  if (index < 0) {
    app.tagList.push(tag);
  }

  setTagsList();
  saveMenuLastMemory(tag.name);
}

function setTagsList() {
  sessionStorage.setItem(
    'appTags',
    JSON.stringify({
      tagsList: app.tagList,
    }),
  );
}

function init() {
  const style = document.createElement('style');

  style.id = 'style-element-reset';
  style.textContent = `
    .el-loading-spinner { display: none; }
  `;

  document.head.appendChild(style);
}

init();

onMounted(() => {
  window.addEventListener('message', readMsg);
});

onUnmounted(() => {
  window.removeEventListener('message', readMsg);

  document.getElementById('style-element-reset')?.remove();
});

watch(
  () => app.appTokenInfo.initToken,
  () => {
    if (app.appTokenInfo.initToken && app.appTokenInfo?.token?.message) {
      ElMessageBox.close();
      ElMessageBox.alert(
        '该功能需绑定代码托管平台账号，确认是否跳转绑定？',
        '通知',
        {
          confirmButtonText: '确认',
          callback: (action) => {
            if (action === 'confirm') {
              router.push({ name: 'accountBind' });
            }
          },
        },
      );
    }
  },
);

watch(
  [() => app.projectInfo.projectName, () => app.appTokenInfo.initToken],
  () => {
    nextTick(() => {
      if (app.appTokenInfo.initToken) {
        const dom = document.querySelector('#majun-iframe');

        dom.onload = function () {
          dom.contentWindow.postMessage({ ...app.appTokenInfo.token }, host);
        };
      }
    });
  },
  { immediate: true, deep: true },
);

const goToAccountCenter = () => {
  router.push({ name: 'accountBind' });
};

const goToHelpCenter2 = () => {
  router.push({
    name: 'helpCenter',
    query: {
      id: 66,
    },
  });
};
</script>

<style lang="less" scoped>
.empty-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  flex-direction: column;
  background-color: white;

  .tip-text {
    font-size: 16px;
    color: #999;
    margin-top: 10px;

    .link {
      color: #5e7ce0;
      font-weight: bold;
      cursor: pointer;
    }
  }
}
</style>
