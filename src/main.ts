import './assets/main.css';
import '@/assets/reset.scss';
import '@/utils/jqueryMiddle';
import "@/utils/uem.js"
import { createApp } from 'vue';
import stores from '@/stores';
import ElementPlus from 'element-plus';
import i18n from './i18n';
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import App from './App.vue';
import router from './router';
import { useAppStore } from '@/stores/app';
import uemRecord from '@/directive/uemRecord';
import selectScroll from '@/directive/selectScroll';
import { disableCopy } from '@/directive/disableCopy';
import focusDirective from '@/directive/focus';
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import ScaPagination from '@/views/sca/component/Pagination/index.vue'


const app = createApp(App);
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
app.component('sca-pagination', ScaPagination);
app.directive('uemRecord', {
  mounted(el, binding) {
    el.onclick = () => {
      uemRecord(binding.value || {});
    }
  },
})
app.directive('select-scroll', selectScroll);
app.directive('disable-copy', disableCopy);
app.directive(focusDirective.name, focusDirective);

app.config.globalProperties.$ebus = {
  '$on': function () { }
};

app.config.globalProperties.canHandle = function (auth: string) {
  if (!auth) return true;

  const app = useAppStore();
  const user: any = app.user;
  return user.permissions && user.permissions.includes(auth);
}
app.config.globalProperties.$t = i18n.global.t;
app.use(i18n); // 使用 i18n
app.use(stores);
app.use(router);
app.use(ElementPlus, { locale: zhCn, });


app.mount('#app');
