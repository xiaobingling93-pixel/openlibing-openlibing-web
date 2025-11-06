import dayjs from 'dayjs';
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from './constant.ts';

function filterData(fields, data) {
  const result = [];
  data.forEach((item) => {
    const element = {};
    for (const i of fields) {
      element[i] = !item[i] || item[i] === 'null' ? '' : item[i];
    }
    result.push(element);
  });
  return result;
}

function downloadFile(fileStream, fileName) {
  if (!fileStream) {
    return;
  }
  const url = window.URL.createObjectURL(new Blob([fileStream]));
  const aLink = document.createElement('a');
  aLink.style.display = 'none';
  aLink.href = url;
  aLink.setAttribute('download', fileName + '.xls');
  document.body.appendChild(aLink);
  aLink.click();
  document.body.removeChild(aLink);
  window.URL.revokeObjectURL(url);
}

function exportExcelData(url, data, fileName) {
  return new Promise((resolve) => {
    apiClientInstant
      .post(
        `${vulnerabilityView}/excel/v1/${url}`,
        {
          data,
          responseType: 'blob',
        },
        { disabledLoading: true },
      )
      .then((res) => {
        if (res) {
          downloadFile(res, `${fileName}${dayjs().format('YYYYMMDDHHmmss')}`);
          resolve(true);
        } else {
          this.$message.error(res.message);
        }
      });
  });
}
export { filterData, downloadFile, exportExcelData };
