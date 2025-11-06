import Vue from 'vue';
import { ElMessage } from 'element-plus';

export default function install() {
  Vue.prototype.$message = ElMessage;
}
