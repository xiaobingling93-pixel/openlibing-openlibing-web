<script>
import StaticSeverityPage from './StaticSeverityPage.vue';

export default {
  name: 'StaticSeverity',
  components: {
    StaticSeverityPage,
  },
  data() {
    return {};
  },
};
</script>

<template>
  <StaticSeverityPage :key="`${$route.name}_${$route.params?.taskid || ''}`" />
</template>
