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
      <template v-if="activeName === 'codecheck'">
        <GatingCheck v-if="isInc" />

        <VersionCheck v-else />
      </template>
      <PoisoningDetail
        v-if="activeName === 'antiPoison'"
      />
    </div>
  </div>
</template>

<script>
import PoisoningDetail from '@/views/AntiPoisoning/PoisoningDetail.vue';
import GatingCheck from '@/views/CodeCheckPages/GatingCheck/GatingCheck.vue';
import VersionCheck from '@/views/CodeCheckPages/VersionCheck/StaticCheck.vue';
export default {
  computed: {
    isInc () {
      return this.$route.path.includes('entryCheckNew')
    },
  },
  watch: {},
  components: {
    GatingCheck,
    VersionCheck,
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
  padding: 20px;
  overflow-y: auto;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
  .header-menu {
    height: 60px;
    background-color: #ffffff;
    border-radius: 6px;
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
    border-radius: 6px;
  }
}
</style>
