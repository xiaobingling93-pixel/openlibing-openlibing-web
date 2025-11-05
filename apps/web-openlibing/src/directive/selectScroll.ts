import type { Directive } from 'vue';
const selectScroll: Directive = {
  mounted(el, binding) {
    const className = `.${el.dataset.class}`;
    const element = document
      .querySelector(className)
      ?.querySelector('.el-select-dropdown .el-select-dropdown__wrap');
    element?.addEventListener('scroll', () => {
      scrollSelect(element, binding);
    });
  },
  beforeUnmount(el, binding) {
    const className = `.${el.dataset.class}`;
    const element = document
      .querySelector(className)
      ?.querySelector('.el-select-dropdown .el-select-dropdown__wrap');
    element?.removeEventListener('scroll', () => {
      scrollSelect(element, binding);
    });
  },
};

const scrollSelect = (element: any, binding: any) => {
  const { scrollTop, scrollHeight, clientHeight } = element;
  const scrollDistance = scrollHeight - scrollTop - clientHeight;
  if (scrollDistance <= 0) {
    binding.value();
  }
};

export default selectScroll;
