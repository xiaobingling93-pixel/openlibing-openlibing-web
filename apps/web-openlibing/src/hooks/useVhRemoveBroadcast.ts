import { computed } from 'vue';
import { useAppStore } from '#/stores/app';

const BROADCAST_HEIGHT = 34;

export function useVhRemoveBroadcast(suffixPart?: string) {
  let suffix = '';
  let str = suffixPart?.trim();
  if (str) {
    // calc括号中操作符的左右有且只有1个空格
    suffix = ` ${str.replace(/\s*([+\-*/])\s*/g, ' $1 ')}`;
  }

  const app = useAppStore();

  const vhNoBc = computed(() => {
    let broadcastPart = '';
    if (app.showBroadcast === 'true') {
      broadcastPart = ` - ${BROADCAST_HEIGHT}px`;
    }
    if (!broadcastPart && !suffix) {
      return '100vh';
    }
    return `calc(100vh${broadcastPart}${suffix})`;
  });

  return {
    vhNoBc,
  }
}
