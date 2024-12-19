import axios from 'axios';
import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import { parseRestfulUrl } from '@/utils/tools';
import { ElMessage } from 'element-plus';
import router from '@/router/index';

const methods = ['get', 'post', 'put', 'patch', 'delete'];
const sourceTokenMap: any = {};

export interface ApiClientSetting {
    canCancel?: boolean; // 连续调用可中断上次请求
    fullRes?: boolean; // 需要获取响应得所有数据请配置
    restfulParams?: any; // restfull接口的替换映射对象
    enabledErrorMsg?: boolean; // 屏蔽错误提示
    disableToken?: boolean; // 屏蔽鉴权，接口401也不会跳转到登录
}

type ApiRequestFunc = (
    p: string,
    a?: AxiosRequestConfig,
    s?: ApiClientSetting,
) => AxiosResponse<any, any> | any;

export default class ApiClient {
    get: ApiRequestFunc = () => {};
    post: ApiRequestFunc = () => {};
    put: ApiRequestFunc = () => {};
    patch: ApiRequestFunc = () => {};
    delete: ApiRequestFunc = () => {};

    constructor() {
        methods.forEach((method: any) => {
            (this as any)[method] = async (
                path: string,
                axiosConfig: AxiosRequestConfig,
                setting: ApiClientSetting = {},
            ) => {
                const { canCancel = false, fullRes = false, restfulParams, enabledErrorMsg = true, disableToken } = setting;

                const requestConfig: any = { ...axiosConfig };

                if (canCancel) {
                    sourceTokenMap[path]?.cancel();

                    sourceTokenMap[path] = axios.CancelToken.source();
                    requestConfig.cancelToken = sourceTokenMap[path].token;
                }

                requestConfig.headers = {
                    'Content-Type': 'application/json; charset=UTF-8',
                    ...requestConfig.headers,
                };

                const config = {
                    url: restfulParams ? parseRestfulUrl(path, restfulParams) : path,
                    method,
                    withCredentials: true,
                    ...requestConfig,
                };

                return axios(config)
                    .then(res => {
                        const { data } = res;

                        if (data?.code && data?.code === 401 && !disableToken) ApiClient.logout();

                        if (data?.code && data?.code !== 200 && enabledErrorMsg) {
                            ElMessage.closeAll();
                            ElMessage.error(data?.msg || '未知错误');
                        }

                        if (data?.code && data?.code !== 200 && data?.code && data?.code !== 403) {
                            return Promise.reject(data?.msg || '未知错误');
                        }

                        return fullRes ? res : data;
                    })
                    .catch(error => {
                        const msg = typeof error === 'string' ? error : (error?.response?.statusText || '网络错误')

                        if (error?.response?.status === 401 && !disableToken) {
                            ApiClient.logout();
                        }

                        if (enabledErrorMsg) {
                            ElMessage.closeAll();
                            ElMessage.error(msg);
                        }

                        return Promise.reject(error);
                    });
            };
        });
    }

    static async logout() {
        await router.push({ name: 'login' })

        window.location.reload();
    }
}
