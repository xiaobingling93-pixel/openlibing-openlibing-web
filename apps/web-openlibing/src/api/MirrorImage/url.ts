const GATEWAY = '/gateway';
const IMAGE = GATEWAY + '/openlibing-cicd';
const LOCAL = '/local';

export const IMAGE_JOB_LIST = IMAGE + '/build/v1/job/list';
export const IMAGE_BUILD_TASK_START = IMAGE + '/image/v1/build-task/start';
export const IMAGE_BUILD_TASK_STOP = IMAGE + '/image/v1/build-task/stop';
export const IMAGE_CREATE = IMAGE + '/image/v1/create';
export const JOB_DETAIL = IMAGE + '/build/v1/job/detail';
export const CONFIG_DETAIL = IMAGE + '/image/v1/detail';
export const IMAGE_LIST = IMAGE + '/image/v1/list';
export const IMAGE_TAG_LIST = IMAGE + '/image/v1/tags';
export const IMAGE_DELETE = IMAGE + '/image/v1/delete';
export const IMAGE_CONFIG_UPDATE = IMAGE + '/image/v1/update';
export const IMAGE_SYNC_SWR = IMAGE + '/image/v1/sync/swr';
