<template>
  <div class="re-load">
    <div class="re-load-message">
      <div class="warn">
      <i class="el-icon-warning"></i>
      </div>
      <div class="main">
        <h3>版本更新</h3>
        <p style="font-size:12px">版本已更新,为保证服务质量，请刷新页面</p>
        <div class="load-button">
          <el-button type="primary" @click="reload(true)" size="medium">
            刷新页面
          </el-button>
          <!-- <el-button type="primary" @click="reload(false)" size="medium">
            取消
          </el-button> -->
        </div>
      </div>

      <div class="close--button">
        <i class="el-icon-close" @click="reload(false)"></i>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  methods: {
    reload (state) {
      this.$emit('reload', state)
    }
  }
}
</script>

<style lang="less" scoped>
.re-load {
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 100%;
  background: rgba(0, 0, 0, 0.144);
  z-index: 90000;
  .re-load-message {
    position: fixed;
    top: 60px;
    right: 50px;
    width: 300px;
    border-radius: 8px;
    border: 1px solid #ebeef5;
    padding: 14px 14px 14px 13px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    background: white;
    display: flex;
    .warn{
      font-size: 20px;
      color: #e6a23d;
      margin: -2px 5px 5px 0;
    }
    .main{
      flex: 1;
      >h3{
      padding-bottom: 10px;
    }
    >p{
      padding-bottom: 10px;
    }
    }
    .load-button{
      text-align: right;
    }
    .close--button {
      cursor: pointer;
    }
  }
}
</style>
