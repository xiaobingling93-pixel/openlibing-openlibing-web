<template>
  <div class="jump-intermediate">
    <div class="logo">
      <img src="@/majun/src/assets/images/logo/jump-logo.png" alt />
    </div>
    <div class="back">
      <div class="warn">
        <img src="@/majun/src/assets/images/警告.png" alt />
        <span>请注意你的财产和账号安全</span>
      </div>
      <div class="link-warn ellipsis">
        您即将离开MaJun,去往:<span class="link" :title="url">{{url}}</span>
      </div>
      <div class="jump-button">
        <el-button type="primary" plain @click="continueJump" size="medium">继续</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import { safeOpen } from '@/majun/src/utils/until';
export default {
  computed: {
    url () {
      return decodeURIComponent(this.$route.query.url) || '';
    }
  },
  methods: {
    continueJump () {
      safeOpen(this.url, '_self');
    }
  }
};
</script>
<style lang="less" scoped>
.jump-intermediate {
  height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: #f3f4f5;
  .logo {
    margin-bottom: 13px;
  }
  .back {
    background: white;
    border-radius: 5px;
    padding: 20px 30px;
    margin-bottom: 100px;
    .warn {
      font-size: 16px;
      color: #ff9f49;
      background: #fff7eb;
      height: 38px;
      display: flex;
      align-items: center;
      img {
        margin: 0 10px;
      }
    }
    .link-warn {
      margin: 20px 0 18px;
      max-width: 500px;
    }
    .link {
      color: #4971ff;
    }
    .jump-button {
      text-align: right;
    }
  }
}
</style>
