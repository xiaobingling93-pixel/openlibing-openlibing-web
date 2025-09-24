export default {
  name: 'focus',
  mounted(el) {
    // 处理 Element Plus 的 el-input 组件（查找原生 input）
    const inputElement = el.tagName === 'INPUT' ? el : el.querySelector('input');

    if (inputElement) {
      setTimeout(() => {
        inputElement.focus();
      }, 0);
    }
  },
};
