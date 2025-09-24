<template>
  <div class="platformRelease-container">
    <div class="tabs">
      <div class="tab" :class="{ active: activeName === 'update' }" @click="tabChange('update')">
        Update
      </div>
      <div class="tab" :class="{ active: activeName === 'lts' }" @click="tabChange('lts')">
        {{ $t('platformRelease.official') }}
      </div>
    </div>
    <router-view></router-view>
  </div>
</template>

<script>
import { mapState } from 'pinia'
import { useAppStore } from '@/stores/app'
export default {
  data () {
    return {
      activeName: ''
    }
  },
  components: {},
  computed: {
    ...mapState(useAppStore, ['projectInfo'])
  },
  mounted () {
    const path = this.$route.path
    this.activeName = path.includes('platformRelease/lts') ? 'lts' : 'update'
  },
  created () {},
  watch: {
    projectInfo: {
      handler: function (nv, ov) {
        if (!nv?.projectName || ov?.projectName === nv.projectName) {
          return;
        }
        const flag = this.$route.meta.isOpeneulerPublishPlatform;
        if(nv.projectName !== 'openEuler' && flag) {
          this.$router.push({ name: 'publishReview' })
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    tabChange(prop) {
      this.activeName = prop
      this.$router.push(`/apps/platformRelease/${prop}`)
    }
  }
}
</script>
<style lang="less" scoped>
.platformRelease-container {
  height: 100%;
  .tabs{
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
}
</style>
