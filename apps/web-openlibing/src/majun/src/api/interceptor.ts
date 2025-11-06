import ApiClient from '@/api/ApiClient';

const apiClient = new ApiClient();

const service = (axiosConfig: any): any =>
  apiClient[axiosConfig.method](axiosConfig.url, axiosConfig);

export default service;
