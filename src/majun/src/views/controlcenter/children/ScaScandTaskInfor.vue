<template>
  <div class="task-detail">
    <iframe
      v-if="isIframe"
      :src="finalUrl"
      frameborder="0"
      width="100%"
      height="100%"
    ></iframe>
  </div>
</template>

<script>
import { getToken } from '@/majun/src/api/home'
import { mapGetters, mapState } from 'pinia'
import {
  SCA_URL_PRODUCT,
  SCA_URL_BETA,
  SCA_URL_MYOPEN,
  SCA_URL_ICSL
} from '@/majun/src/assets/js/config.json'
import * as Cookies from 'js-cookie';

export default {
  data () {
    return {
      iframeUrl: '',
      isIframe: false
    }
  },
  components: {},
  watch: {
    $route: {
      deep: true,
      handler () {
        this.handleFrameURL()
      }
    }
  },
  computed: {
    ...mapState(['app']),
    ...mapGetters(['getCommunity']),
    baseUrl () {
      const host = location.href
      if (host.includes('icsl')) {
        return SCA_URL_ICSL
      } else if (host.includes('myopeninfra')) {
        return SCA_URL_MYOPEN
      } else if (host.includes('majun-beta')) {
        return SCA_URL_BETA
      } else if (host.includes('majun')) {
        return SCA_URL_PRODUCT
      } else {
        return SCA_URL_BETA
      }
    },
    finalUrl: function () {
      return this.iframeUrl + '&csrf=' + Cookies.get('csrf-token');
    }
  },
  mounted () {
    this.handleFrameURL()
  },

  methods: {
    async handleFrameURL () {
      let { type, applyId, scanId, community, tabName } = this.$route.query
      if (type === 'person') {
        this.$route.meta.isShowCommunity = false
      } else {
        this.$route.meta.isShowCommunity = true
      }
      let { token } = await getToken()
      if (!token) {
        this.$router.replace('/login')
        return 0
      }

      this.isIframe = false
      setTimeout(() => {
        this.isIframe = true
      }, 0)

      if (!type) {
        this.iframeUrl = `${
          this.baseUrl
        }/componentAnalysis?authentication=${token}&from=majun&thirdParty=1&time=${new Date().getTime()
        }&community=${community ||
          this.getCommunity[1]}`
        return
      }
      if (scanId) {
        this.iframeUrl = `${
          this.baseUrl
        }/personalScandTaskInfor/${type}/${scanId}?authentication=${token
        }&from=majun&thirdParty=1&time=${new Date().getTime()}`
      } else {
        if (applyId) {
          this.iframeUrl = `${
            this.baseUrl
          }/${type}?authentication=${token}&from=majun&thirdParty=1&time=${new Date().getTime()}&community=${
            this.getCommunity[1]
          }&reviewId=${applyId}&tabName=${tabName}`
        } else if (community) {
          this.iframeUrl = `${
            this.baseUrl
          }/${type}?authentication=${token}&from=majun&thirdParty=1&time=${new Date().getTime()}&community=${
            community
          }&tabName=${tabName || ''}`
        } else {
          this.iframeUrl = `${
            this.baseUrl
          }/${type}?authentication=${token}&from=majun&thirdParty=1&time=${new Date().getTime()}&community=${
            this.getCommunity[1]
          }`
        }
      }
    }
  }
}
</script>
<style lang="less" scoped>
iframe{
  display: block;
}
.task-detail {
  width: 100%;
  height: 100%;
  background: #fff;
  box-shadow: 0 0 2px #fff;
}
</style>
