<template>
  <div class="no-permission-content">
    <p class="img">
      <img src="../assets/images/suo.png" alt="" />
    </p>
    <p class="title">
      服务器拒绝处理您的请求！您可能没有访问此页面的权限，<span
        @click="linkHome"
        class="link"
        >点击这里</span
      >返回首页
    </p>
  </div>
</template>

<script>
export default {
  name: 'NoPermission',
  methods: {
    linkHome() {
      this.$router.push('/');
    },
  },
};
</script>

<style lang="less" scoped>
.no-permission-content {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.img {
  text-align: center;
}
.title {
  text-align: center;
  font-size: 16px;
  margin: 20px 0 100px;
  .link {
    color: #409eff;
    cursor: pointer;
  }
}
</style>
