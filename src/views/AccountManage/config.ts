import { ref } from 'vue';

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

export {
  expirationDateList,
};