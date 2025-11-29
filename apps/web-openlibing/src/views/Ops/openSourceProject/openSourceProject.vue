<template>
  <iframe class="iframe" :src="src"></iframe>
</template>
<script setup>
const src = `${window.location.origin}/ops/dashboard/open-source-project`;
</script>

<style scoped>
.iframe {
  border: none;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
