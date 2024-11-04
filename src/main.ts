// import 'element-plus/dist/index.css';
import './assets/main.css';
import '@/assets/reset.scss';
import '@/utils/jqueryMiddle';
import { createApp } from 'vue';
import stores from '@/stores';
import ElementPlus from 'element-plus';
import i18n from './i18n';
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import App from './App.vue';
import router from './router';

const app = createApp(App);

app.config.globalProperties.$ebus = {
    '$on': function () {}
};

app.config.globalProperties.canHandle = function (auth: string, repoName: any) {
  // const state: any = stores.state
  // const user: any = state.user
  // if (repoName) {
  //   let findPermission = user.repoPermissions.find(
  //     (item: { repoFullName: any }) => item.repoFullName === null
  //   )
  //   let permissions = findPermission ? findPermission.permission : []
  //   if (!permissions.includes(auth)) {
  //     let findPermission = user.repoPermissions.find(
  //       (item: { repoFullName: any }) => item.repoFullName === repoName
  //     )
  //     let permissions = findPermission ? findPermission.permission : []
  //     return !permissions.includes(auth)
  //   } else {
  //     return false
  //   }
  // } else {
  //   return !user.permissions.includes(auth)
  // }
  return false
}

app.use(i18n); // 使用 i18n
app.use(stores);
app.use(router);
app.use(ElementPlus, { locale: zhCn, });

app.mount('#app');
