<template>
  <div class="count-statistic">
    <img :src="img" alt="" />
    <div>
      <el-tooltip class="item" effect="dark" placement="bottom-start">
        <div slot="content" class="tip-cotent">{{ tip }}</div>
        <p class="dsc">{{ title }}</p>
      </el-tooltip>
    </div>
    <p class="count">{{ count }}</p>
  </div>
</template>

<script>
export default {
  props: {
    img: {
      type: String
    },
    count: {
      type: Number
    },
    title: {
      type: String
    },
    tip: {
      type: String
    }
  }
}
</script>

<style lang="less" scoped>
.count-statistic {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 15px 0;
  img {
    height: 36px;
    padding-right: 20px;
    // margin: 8px 20px 0 20px;
  }
  .count {
    font-family: Lato;
    font-weight: bold;
    font-size: 36px;
    color: #22244e;
    padding-left: 40px;
  }
  .dsc {
    color: gray;
    font-size: 14px;
  }
  .tip-cotent {
    max-width: 100px;
  }
}
</style>
