
import { ref } from 'vue';

// 基本信息
const baseInfoConfig = ref([
  { label: '仓库', prop: 'repoName' },
  { label: '分支', prop: 'targetBranch' },
  { label: '创建人', prop: 'creatorName' },
  { label: '创建时间', prop: 'createTime' },
]);

//病毒扫描表格
const virusScanColumns = ref([
  { label: '总数', prop: 'total', fnName: 'openVirusScanDialog' },
  { label: '成功', prop: 'success' },
  { label: '失败', prop: 'fail' },
]);

//病毒扫描结果弹窗表格
const virusScanDialogColumns = ref([
  { label: '文件名称', prop: 'fileName', showToolTip: true, },
  { label: '扫描结果', prop: 'scanResult', type: 'txtColored', className: 'virusScanResultColor' },
  { label: '扫描详情', prop: 'scanDetails', showToolTip: true, },
]);

//病毒扫描结果颜色配置
const virusScanResultColors = ref({
  fail: 'red',
  success: 'lightGreen'
});

//发布仓地址表格
const publishWarehouseColumns = ref([
  { label: 'URL', prop: 'url', fnName: 'goPath' },
]);



export {
  baseInfoConfig,
  virusScanColumns,
  virusScanDialogColumns,
  publishWarehouseColumns,
  virusScanResultColors,
}