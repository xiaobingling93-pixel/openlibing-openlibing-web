<template>
  <div class="no-data-wrap">
    <div class="no-data">
      <p><img :src="picture" /></p>
      <!-- <p v-html="descriptContent"></p> -->
      <p>{{ descriptContent }}</p>
    </div>
  </div>
</template>

<script>
import emptyPic from '../assets/no-data.png';
export default {
  name: 'Empty',

  components: {},
  props: {
    picture: {
      type: String,
      default: emptyPic,
    },
    descriptContent: {
      type: String,
      default: '暂无相关内容！',
    },
  },
  data() {
    return {};
  },

  computed: {},

  mounted() {},

  methods: {},
};
</script>
<style lang="scss" scoped>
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
