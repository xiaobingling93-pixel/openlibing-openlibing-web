<template>
  <div class="develop-container">
    <div class="develop-main">
      <img src="@/assets/images/home/underDevelopment.png" alt="" />
      <div class="txt1">系统建设中</div>
      <div class="txt2">
        为了给您提供优质的用户体验，系统正在加快建设步伐，请耐心等待...
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.develop-container {
  height: calc(100% - 50px);
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  .develop-main {
    width: 630px;
    background: #ffffff;
    padding: 60px 0 150px 0;
    border-radius: 4px;
    text-align: center;
    color: #252b3a;
    img {
      width: 370px;
      height: auto;
    }
    .txt1 {
      font-weight: bold;
      font-size: 30px;
      margin-bottom: 20px;
    }
    .txt2 {
      font-size: 16px;
    }
  }
}
</style>
