<template>
  <div class="anti-poisoning">
    <div class="header-menu">
      <div
        class="tab"
        :class="{ active: activeName === 'codecheck' }"
        @click="tabChange('codecheck')"
      >
        CodeCheck
      </div>
      <div
        class="tab"
        :class="{ active: activeName === 'antiPoison' }"
        @click="tabChange('antiPoison')"
      >
        AntiPoison
      </div>
    </div>
    <div class="poisoning-content">
      <Codecheck
        v-if="activeName === 'codecheck'"
        type='versionCheck'
      />
      <PoisoningDetail
        v-if="activeName === 'antiPoison'"
        type='versionCheck'
      />
    </div>
  </div>
</template>

<script>
import Codecheck from '@/views/IncrementCheck/codecheck.vue';
import PoisoningDetail from '@/views/AntiPoisoning/PoisoningDetail.vue';
export default {
  computed: {
    isInc () {
      return this.$route.path.includes('entryCheckNew')
    },
  },
  watch: {},
  components: {
    Codecheck,
    PoisoningDetail
  },
  data () {
    return {
      activeName: 'codecheck'
    }
  },
  methods: {
    tabChange(tab) {
      if(this.$route.query && this.$route.query.activeName) {
        this.$router.replace({ query: {} });
      }
      this.activeName = tab
    }
  },
  mounted () {
    if(this.$route.query) {
      this.activeName = this.$route.query.activeName || 'codecheck'
    }
  }
}
</script>

<style lang="less" scoped>
.anti-poisoning {
  height: 100%;
  overflow-y: auto;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
  .header-menu {
    height: 60px;
    background-color: #ffffff;
    border-radius: 4px;
    display: flex;
    align-items: center;
    margin-bottom: 20px;
    padding-left: 20px;
    .tab{
      font-size: 16px;
      color: #191a35;
      margin-right: 60px;
      border-bottom: 2px solid transparent;
      height: 100%;
      line-height: 60px;
      cursor: pointer;
      min-width: 55px;
      text-align: center;
      &.active{
        font-weight: bold;
        color: #4971ff;
        border-color: #4971ff;
      }
    }
  }
  .poisoning-content {
    flex: 1;
    overflow-y: auto;
  }
}
</style>
