<template>
  <div class="license">
    <iframe :src="licenseUrl" frameborder="0" width="100%" height="100%" />
  </div>
</template>

<script>
import { LICENSE_URl } from '@/majun/src/assets/js/config.json'
export default {
  data() {
    return {
      licenseUrl: LICENSE_URl
    }
  }
}
</script>
<style lang="less" scoped>
.license {
	width: 100%;
	height: calc(100% - 6px);
	background: #fff;
	box-shadow: 0 0 2px #fff;
}
</style>
