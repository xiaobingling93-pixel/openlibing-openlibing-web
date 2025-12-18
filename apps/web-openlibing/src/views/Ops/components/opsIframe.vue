<template>
  <iframe class="iframe" :src="src" :key="src"></iframe>
</template>
<script setup>
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { useAppStore } from '@/stores/app';
import { useRouter } from 'vue-router';
import ApiClient from '@/api/ApiClient';

const props = defineProps({
  path: {
    type: String,
    required: true,
  },
  origin: {
    type: String,
    default: window.location.origin,
  },
});
const app = useAppStore();
const router = useRouter();

const src = computed(() => {
  const { origin, path } = props;
  return `${origin}${path}`;
});

const handleMsg = (e) => {
  if (e.origin !== window.location.origin) {
    return;
  }
  if (e.data?.type === 'login') {
    ApiClient.logout();
  }
  if (e.data?.type === 'noPermission') {
    router.replace({ name: 'entryCheckNew' });
  }
};
onMounted(() => {
  window.addEventListener('message', handleMsg);
});
onBeforeUnmount(() => {
  window.removeEventListener('message', handleMsg);
});
</script>

<style scoped>
.iframe {
  border: none;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
