export const disableCopy = {
  mounted(el) {
    // 禁止复制
    el.addEventListener('copy', (e) => {
      e.preventDefault();
    });

    // 禁止剪切
    el.addEventListener('cut', (e) => {
      e.preventDefault();
    });

    // 拦截快捷键 (Ctrl+C/Ctrl+X)
    el.addEventListener('keydown', (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        ['c', 'x'].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
      }
    });
  },

  unmounted(el) {
    // 清理事件监听器
    el.removeEventListener('copy', () => {});
    el.removeEventListener('cut', () => {});
    el.removeEventListener('paste', () => {});
  },
};
