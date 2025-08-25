import { ref } from 'vue';
import { HUAWEI_CLOUD } from '@/assets/js/config.json';

// 授权有效期
const expirationDateList = ref([
  { label: '十分钟', value: '4-10' },
  { label: '一天', value: '2-1' },
  { label: '三天', value: '2-3' },
  { label: '一周', value: '2-7' },
  { label: '一个月', value: '1-1' },
  { label: '三个月', value: '1-3' },
  { label: '六个月', value: '1-6' },
  { label: '一年', value: '0-1' },
  { label: '永久', value: 'null' },
]);

const huaweiCloudHref = ref(`${HUAWEI_CLOUD}/authui/federation/websso?domain_id=4d29a984c4fe4e6eb5d404a853d0084e&idp=openlibing_saml_iam_idp_test&protocol=saml&service=https://devcloud.cn-southwest-2.huaweicloud.com/cloudtestportal/project/709968f4a69145deba5559c5faf4eca8/testplan`);

export {
  expirationDateList,
  huaweiCloudHref
};