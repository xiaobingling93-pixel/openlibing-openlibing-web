<template>
  <div class="no-data-wrap">
    <div class="no-data">
      <p><img :src="picture" /></p>
      <!-- <p v-html="xssFilter(descriptContent)"></p> -->
      <p>{{ $t('platformRelease.noData') }}</p>
    </div>
  </div>
</template>

<script>
import emptyPic from '../assets/images/no-data.png';
export default {
  name: 'Empty',
  props: {
    picture: {
      type: String,
      default: emptyPic,
    },
    descriptContent: {
      type: String,
      default: '暂无数据',
    },
  },
  data() {
    return {};
  },

  components: {},

  computed: {},

  mounted() {},

  methods: {},
};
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
