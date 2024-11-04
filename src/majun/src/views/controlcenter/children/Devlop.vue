<template>
  <div class="cl-devlop">
    <el-image :src="develop" style="width: 240px; height: 240px"></el-image>
  </div>
</template>

<script>
import develop from '../../../assets/images/development.jpeg';
export default {
  data() {
    return {
      develop,
    };
  },

  components: {},

  computed: {},

  mounted() {},

  methods: {},
};
</script>
<style lang="less" scoped>
.cl-devlop {
  width: 100%;
  height: 100%;
  background-color: rgb(246, 246, 246);
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
