import axios from '@/majun/src/api/interceptor.ts'
import { exportExcel } from '@/majun/src/utils/xlsx.js'
import { vulnerabilityView } from '@/majun/src/api/apiConfig'
function filterData (fields, data) {
  const result = []
  data.forEach(item => {
    const element = {}
    for (const i of fields) {
      element[i] = (!item[i] || item[i] === 'null') ? '' : item[i]
    }
    result.push(element)
  })
  return result
}
function downloadFile (fileStream, fileName) {
  if (!fileStream) {
    return
  }
  const url = window.URL.createObjectURL(new Blob([fileStream]))
  const aLink = document.createElement('a')
  aLink.style.display = 'none'
  aLink.href = url
  aLink.setAttribute('download', (fileName + '.xls'))
  document.body.appendChild(aLink)
  aLink.click()
  document.body.removeChild(aLink)
  window.URL.revokeObjectURL(url)
}

function exportExcelData (url, data, fileName) {
  return new Promise((resolve, reject) => {
    axios({
      url: `${vulnerabilityView}/excel/v1/${url}`,
      method: 'post',
      responseType: 'blob',
      data,
      headers: { hide: true }
    }).then(res => {
      if (res) {
        downloadFile(res, fileName + Date.now())
        resolve(true)
      } else {
        this.$message.error(res.message)
      }
    })
  })
}
export { filterData, downloadFile, exportExcelData }
