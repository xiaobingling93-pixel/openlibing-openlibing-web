<template>
    <div class="noPermission-container">
      <div class="noPermission-main">
        <img src="@/assets/images/home/noPermission.png" alt="">
        <div class="txt1">暂无权限</div>
      </div>
    </div>
</template>

<style lang="less" scoped>
.noPermission-container{
  height: calc(100% - 50px);
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  .noPermission-main{
    text-align: center;
    color: #252B3A;
    img{
      width: 300px;
      height: auto;
    }
    .txt1{
      font-weight: bold;
      font-size: 23px;
    }
  }
}
</style>
