<template>
  <ops-iframe :path="src"></ops-iframe>
</template>
<script setup>
import OpsIframe from '../components/opsIframe.vue';
const src = `/ops/dashboard/open-source-project`;
</script>

<style scoped></style>
