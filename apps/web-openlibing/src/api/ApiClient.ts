import type { AxiosRequestConfig, AxiosResponse } from 'axios';

import { useAppStore } from '@/stores/app';
import { parseRestfulUrl, savePermissionLastMemory } from '@/utils/tools';
import axios from 'axios';
import { ElLoading, ElMessage } from 'element-plus';
import Cookies from 'js-cookie';

import { router } from '#/router';
import { entryCacheControl } from '#/utils/tools';

const methods = ['get', 'post', 'put', 'patch', 'delete'];
const sourceTokenMap: any = {};
let loadingCount = 0;
let loading = null;
let timer = null;

export interface ApiClientSetting {
  canCancel?: boolean; // 连续调用可中断上次请求
  fullRes?: boolean; // 需要获取响应得所有数据请配置
  restfulParams?: any; // restfull接口的替换映射对象
  enabledErrorMsg?: boolean; // 显示错误提示
  disableToken?: boolean; // 屏蔽鉴权，接口401也不会跳转到登录
  disabledLoading?: boolean; // 屏蔽全局loading
  enabledAuth?: boolean; // 接口403跳转权限申请页面
}

const errorCodeMap = {
  403: '暂无权限',
};

const whiteError = {
  404: 1,
  401: 1,
  403: 1,
};

type ApiRequestFunc = (
  p: string,
  a?: AxiosRequestConfig,
  s?: ApiClientSetting,
) => any | AxiosResponse<any, any>;

export default class ApiClient {
  constructor() {
    methods.forEach((method: any) => {
      (this as ApiClient)[method] = async (
        path: string,
        axiosConfig: AxiosRequestConfig,
        setting: ApiClientSetting = {},
      ) => {
        const {
          canCancel,
          fullRes,
          restfulParams,
          disableToken,
          disabledLoading,
          enabledAuth = true,
        } = setting;
        let { enabledErrorMsg = true } = setting;
        const requestConfig: any = { ...axiosConfig };
        const app = useAppStore();

        if (!disabledLoading) {
          loadingCount += 1;
          app.loading = loadingCount;
        }

        this.loadControl();

        if (canCancel) {
          enabledErrorMsg = false;
          sourceTokenMap[path]?.cancel();

          sourceTokenMap[path] = axios.CancelToken.source();
          requestConfig.cancelToken = sourceTokenMap[path].token;
        }

        requestConfig.headers = {
          'Content-Type': 'application/json; charset=UTF-8',
          'Csrf-Token-Open-Li-Bing':
            Cookies.get('csrf-token-open-li-bing') || '',
          ...requestConfig.headers,
        };

        const config = {
          url: restfulParams ? parseRestfulUrl(path, restfulParams) : path,
          method,
          withCredentials: true,
          ...requestConfig,
        };

        return axios(config)
          .then((res) => {
            const { data } = res;
            const code = data?.code;

            if (code !== undefined && code !== 200) {
              throw data;
            }

            return fullRes ? res : data;
          })
          .catch((error) => {
            const code = error?.response?.status || error?.code || 500;
            const msg =
              error?.msg ||
              errorCodeMap[code] ||
              error?.response?.statusText ||
              error?.message ||
              '系统错误';

            if (code === 401 && !disableToken) {
              app.simpleAuth
                ? ApiClient.autoLoginPlatform()
                : ApiClient.logout();
            }

            if (app.simpleAuth && code === 4001 && !disableToken) {
              ApiClient.autoLoginPlatform();
            }

            if (code === 403 && enabledAuth) {
              savePermissionLastMemory(router.currentRoute.value.name);
              router.push({ name: 'noPermissionApply' });
            }

            if (enabledErrorMsg && !whiteError[code]) {
              ElMessage.closeAll();
              ElMessage.error(msg);
            }

            throw error;
          })
          .finally(() => {
            if (!disabledLoading) {
              loadingCount -= 1;
              app.loading = loadingCount;
            }

            if (loadingCount === 0) {
              loading?.close();
            }
          });
      };
    });
  }

  static autoLoginPlatform() {
    const app = useAppStore();

    localStorage.setItem(
      'auto-login-fullpath',
      router.currentRoute.value.fullPath,
    );

    if (app.autoLoginComplete) {
      ElMessage.error('自动授权失败，请刷新后重试');

      return;
    }

    const platform = {
      gitee: 'gitee',
      gitcode: 'gitlib',
    }[router.currentRoute.value.query.codeHostingPlatformFlag];

    if (platform) {
      window.location.href = {
        gitee: '/gateway/oauth2/authorization/gitee?autoLogin=complete',
        gitlib: '/gateway/oauth2/authorization/gitcode?autoLogin=complete',
      }[platform];
    }
  }

  static async logout() {
    if (
      router.currentRoute.value.name === 'login' ||
      router.currentRoute.value.fullPath === '/'
    ) {
      return;
    }

    const tmpPathObj = router.resolve(router.currentRoute.value.fullPath);
    delete tmpPathObj.query.codeHostingPlatformFlag;

    entryCacheControl.setCache(router.resolve(tmpPathObj).fullPath);

    await router.push({ name: 'login', query: { loginFlag: 'true' } });
  }

  delete: ApiRequestFunc = () => {};
  get: ApiRequestFunc = () => {};
  loadControl() {
    clearTimeout(timer);

    timer = setTimeout(() => {
      if (loadingCount) {
        loading?.close();

        const loadingOptions = {
          lock: true,
          text: 'Loading...',
          fullscreen: false,
          background: 'rgba(0, 0, 0, 0)',
        };

        const contentEle = document.querySelector<HTMLElement>('#ob-content-c');

        if (contentEle) {
          loadingOptions.target = contentEle;
        } else {
          loadingOptions.fullscreen = true;
        }

        loading = ElLoading.service(loadingOptions);
      }
    }, 300);
  }

  patch: ApiRequestFunc = () => {};

  post: ApiRequestFunc = () => {};

  put: ApiRequestFunc = () => {};
}
