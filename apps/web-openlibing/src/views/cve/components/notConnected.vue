<template>
  <div class="notConnected-container">
    <div class="notConnected-main">
      <img src="@/assets/images/notConnected.jpg" alt="" />
      <div class="notConnected-txt">
        {{ $t('cve.notConnected1')
        }}<span class="color">{{ $t('cve.notConnected2') }}</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'notConnected',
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
.notConnected-container {
  width: 100%;
  height: 100%;
  background-color: #ffffff;
  display: flex;
  justify-content: center;
  align-items: center;
  .notConnected-main {
    text-align: center;
    img {
      width: 477px;
    }
    .notConnected-txt {
      margin-top: 18px;
      font-size: 16px;
      color: #020202;
      .color {
        color: #4971ff;
      }
    }
  }
}
</style>
