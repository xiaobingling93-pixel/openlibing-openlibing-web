import { ref, onDeactivated, onActivated } from 'vue';

export default function useRouterActive() {
  const active = ref(true);

  onActivated(() => {
    active.value = true;
  });

  onDeactivated(() => {
    active.value = false;
  });

  return active;
}
