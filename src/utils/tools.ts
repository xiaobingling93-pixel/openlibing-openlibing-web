import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);

/**
    解析restful接口参数
 */
export const parseRestfulUrl = (url: string, restfulParams: any): string => {
  let tmpUrl = url;

  Object.keys(restfulParams).forEach(
    key => (tmpUrl = tmpUrl.replace(`{${key}}`, restfulParams[key])),
  );

  return tmpUrl;
};

export const convertSecondsToHMS = (start_Time, end_Time) => {
  const startTime = dayjs(start_Time); // 开始时间
  const endTime = dayjs(end_Time); // 结束时间
  const durationInSeconds = endTime.diff(startTime, 'second');
  // 计算小时、分钟和秒
  const hours = Math.floor(durationInSeconds / 3600); // 1小时 = 3600秒
  const minutes = Math.floor((durationInSeconds % 3600) / 60); // 余下秒数计算分钟
  const seconds = durationInSeconds % 60; // 余下秒数

  if (!!hours) {
    return `${hours}h ${minutes}m ${seconds}s`;
  } else if (!!minutes) {
    return `${minutes}m ${seconds}s`;
  } else if (!!seconds) {
    return `${seconds}s`;
  } else {
    return '';
  }
};

// 格式化UTC时间
export const formatUtcDate = (
  dateString: string,
  format = 'YYYY-MM-DD HH:mm:ss',
  useUTC = false,
) => {
  if (!dateString) return '';

  const date = useUTC
    ? dayjs.utc(dateString) // 强制使用 UTC 时间
    : dayjs.utc(dateString).local(); // 转换为本地时区

  return date.format(format);
};

export const getClassName = status => {
  let name = '';
  switch (status) {
    case 'FAILED':
      name = 'failed';
      break;
    case 'CANCELED':
      name = 'failed';
      break;
    case 'COMPLETED':
      name = 'completed';
      break;
    case 'RUNNING':
      name = 'running';
      break;
    case 'INIT':
      name = 'init';
      break;
    default:
      name = 'init';
  }
  return name;
};

export const getStatusName = status => {
  let name = '';
  switch (status) {
    case 'FAILED':
      name = '失败';
      break;
    case 'CANCELED':
      name = '已停止';
      break;
    case 'COMPLETED':
      name = '已完成';
      break;
    case 'RUNNING':
      name = '运行中';
      break;
    default:
      name = '';
  }
  return name;
};

export const saveMenuLastMemory = tag => {
  localStorage.setItem('openlibing_route_last_name', tag);
};

export const savePermissionLastMemory = tag => {
  localStorage.setItem('openlibing_permissionRoute_last_name', tag);
};

// 计算文件大小
export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '-';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i];
};

export const getRouteParamValue = (fullPath, paramName) => {
  const queryStringStart = fullPath.indexOf('?');
  if (queryStringStart === -1) {
    return null;
  }

  const queryString = fullPath.substring(queryStringStart + 1);
  const params = new URLSearchParams(queryString);

  return params.get(paramName);
};

export const removeRouteParam = (url, param) => {
  const urlParts = url.split('?');
  if (urlParts.length < 2) return url;

  const baseUrl = urlParts[0];
  const queryString = urlParts[1];
  const params = new URLSearchParams(queryString);
  params.delete(param);

  const updatedQueryString = params.toString();
  return updatedQueryString ? `${baseUrl}?${updatedQueryString}` : baseUrl;
};
