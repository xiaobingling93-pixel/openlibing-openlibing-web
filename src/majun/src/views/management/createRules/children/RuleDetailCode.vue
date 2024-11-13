<template>
  <div class="ruleDetailCode-container">
    <div>
      <div class="cl-detail-example right-example">
        <img src="@/majun/src/assets/images/management/success.png" alt="">
        <span>{{ $t('ruleConfigure.rightExample') }}</span>
      </div>
      <div class="cl-pdetail-code">
        <template v-if="handleShow(rightExample)">
          <div v-html="xssFilter(rightExample.title)"></div>
          <div
            v-html="xssFilter(rightExample.content)"
          ></div>
        </template>
        <div v-else>无</div>
      </div>
    </div>
    <div>
      <div class="cl-detail-example error-example">
        <img src="@/majun/src/assets/images/management/failed.png" alt="">
        <span>{{ $t('ruleConfigure.errorExample') }}</span>
      </div>
      <div class="cl-pdetail-code">
        <template v-if="handleShow(errorExample)">
          <div v-html="xssFilter(errorExample.title)"></div>
          <div
            v-html="xssFilter(errorExample.content)"
          ></div>
        </template>
        <div v-else>无</div>
      </div>
    </div>
    <div>
      <div class="cl-detail-example update-example">
        <img src="@/majun/src/assets/images/management/modify.png" alt="">
        <span>{{ $t('ruleConfigure.updateExample') }}</span>
      </div>
      <div class="cl-pdetail-code">
        <template v-if="handleShow(reviseOpinion)">
          <div v-html="xssFilter(reviseOpinion.title)"></div>
          <div
            v-html="xssFilter(reviseOpinion.content)"
          ></div>
        </template>
        <div v-else>无</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    ruleDetail: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data () {
    return {
      rightExample: {},
      errorExample: {},
      reviseOpinion: {},
    }
  },
  watch: {
    ruleDetail: {
      deep: true,
      handler: function(newVal) {
        this.getData()
      }
    }
  },
  components: {},

  computed: {
  },

  created () {
  },
  beforeDestroy () {
  },
  mounted() {
    this.getData()
  },

  methods: {
    getData() {
      const { rightExample, errorExample, reviseOpinion } = this.ruleDetail
      this.rightExample = rightExample || {}
      this.errorExample = errorExample || {}
      this.reviseOpinion = reviseOpinion || {}
    },
    handleShow (Value) {
      if (!Value) return false
      let isShow = !!Value.content
      return isShow
    },
  }
}
</script>

