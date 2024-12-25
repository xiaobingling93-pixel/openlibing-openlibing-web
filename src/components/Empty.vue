<template>
  <div class="no-data-wrap">
    <div class="no-data">
      <div><img :src="emptyPic" /></div>
      <div>暂无相关内容！</div>
    </div>
  </div>
</template>

<script setup>
import emptyPic from '@/assets/images/common/no-data.png';

</script>
<style lang="less" scoped>
.no-data-wrap {
  display: flex;
  height: 100%;
  width: 100%;
  justify-content: center;
  align-items: center;
  
  .no-data {
    color: #000;
    font-size: 14px;
    text-align: center;
  }
}
</style>
