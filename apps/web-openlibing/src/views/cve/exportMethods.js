import dayjs from 'dayjs';
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from './constant.ts';
import { ElMessage, ElMessageBox } from 'element-plus';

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

    ElMessageBox.confirm('是否确定导出？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    .then(() => {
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
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      });
    });
  });
}
export { filterData, downloadFile, exportExcelData };
