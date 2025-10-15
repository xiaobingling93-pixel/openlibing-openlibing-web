import { createApp } from 'vue';

import { disableCopy } from '@/directive/disableCopy';
import focusDirective from '@/directive/focus';
import selectScroll from '@/directive/selectScroll';
import uemRecord from '@/directive/uemRecord';
import stores from '@/stores';
import { useAppStore } from '@/stores/app';
import ScaPagination from '@/views/sca/component/Pagination/index.vue';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import ElementPlus from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn';

import App from './App.vue';
import i18n from './i18n';
import router from './router/router';

import '@/utils/jqueryMiddle';
import '@/utils/uem.js';

import './assets/main.css';
import '@/assets/reset.scss';

const app = createApp(App);
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}
app.component('ScaPagination', ScaPagination);
app.directive('uemRecord', {
  mounted(el, binding) {
    el.addEventListener('click', () => {
      uemRecord(binding.value || {});
    });
  },
});
app.directive('select-scroll', selectScroll);
app.directive('disable-copy', disableCopy);
app.directive(focusDirective.name, focusDirective);

app.config.globalProperties.$ebus = {
  $on() {},
};

app.config.globalProperties.canHandle = function (auth: string) {
  if (!auth) return true;

  const app = useAppStore();
  const user: any = app.user;
  return user.permissions && user.permissions.includes(auth);
};
app.config.globalProperties.$t = i18n.global.t;
app.use(i18n); // 使用 i18n
app.use(stores);
app.use(router);
app.use(ElementPlus, { locale: zhCn });

app.mount('#app');
