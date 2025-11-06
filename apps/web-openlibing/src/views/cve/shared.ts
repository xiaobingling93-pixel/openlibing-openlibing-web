import { ref } from 'vue';
import dayjs from 'dayjs';
import { vulnerabilityView } from './constant';
import { apiClientInstant } from '@/api/api';

export const cveFormInline = ref({
  community: '',
  version: [] as string[],
  maintenance: [] as string[],
  year: [
    dayjs(Date.now()).subtract(1, 'year').format('YYYY-MM'),
    dayjs(Date.now()).format('YYYY-MM'),
  ],
  repository: [] as string[],
  refresh: false,
});

export function resetCveFormInline() {
  cveFormInline.value.community = '';
  cveFormInline.value.version = [];
  cveFormInline.value.maintenance = [];
  cveFormInline.value.year = [
    dayjs(Date.now()).subtract(1, 'year').format('YYYY-MM'),
    dayjs(Date.now()).format('YYYY-MM'),
  ];
  cveFormInline.value.repository = [];
}

export function getOptions(
  tableComp: unknown,
  info: Record<string, unknown>,
  queryType: unknown,
  customOption: Record<string, unknown>,
) {
  const data = {
    organization: cveFormInline.value.community,
    queryField: info.queryField,
    pageSize: info.pageSize,
    pageNum: info.pageNum,
    screeningData: info.searchInfo,
    queryType,
    ...customOption,
  };
  apiClientInstant
    .post(
      `${vulnerabilityView}/cve-repair/get-cve-screeningData`,
      { data },
      { canCancel: true, disabledLoading: true },
    )
    .then(({ result }) => {
      result.type = info.prop;
      tableComp?.setOptions(result);
    })
    .catch(() => {
      // 暂且静默失败
    });
}
