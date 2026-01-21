import { computed, onMounted, ref } from 'vue';
import { useResizeObserver } from '@vueuse/core';

const VBEN_MAIN_CONTENT_ELEMENT_ID = '__vben_main_content';

export function useVbenMainContentHeight(
  pxRemoved: number = 0,
  minValue: number = 0,
) {
  const mainHeight = ref(0);

  const computedHeight = computed(() => {
    if (mainHeight.value) {
      let px = mainHeight.value - pxRemoved;
      if (px < minValue) {
        px = minValue;
      }
      return `${px}px`;
    }
    return `calc(100vh - 122px - ${pxRemoved}px)`;
  });

  onMounted(() => {
    const mainEl = window.document.getElementById(VBEN_MAIN_CONTENT_ELEMENT_ID);
    if (mainEl) {
      useResizeObserver(mainEl, (entries) => {
        const entry = entries[0];
        const { height } = entry.contentRect;
        mainHeight.value = height;
      });
    }
  });

  return {
    computedHeight,
  }
}
