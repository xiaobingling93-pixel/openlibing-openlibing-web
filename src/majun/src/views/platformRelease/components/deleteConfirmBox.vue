<template>
  <div class="deleteConfirm-container">
    <div class="deletePart">
      <div class="img">
        <img src="@/majun/src/assets/images/release/tip.png" alt="" />
        <span class="txt">{{ $t('platformRelease.deleteConfirm') }}</span>
      </div>
      <div class="tips">
        {{ $t('platformRelease.deleteTips') }}
      </div>
    </div>
    <div class="dialogBtns">
      <el-button type="primary" @click="$emit('confirm')">{{
        $t('platformRelease.confirm')
      }}</el-button>
      <el-button type="" class="cancel" @click="$emit('cancel')">{{
        $t('platformRelease.cancel')
      }}</el-button>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'pinia'
export default {
  name: 'deleteConfirmBox',
  data () {
    return {}
  },
  components: {},
  computed: {},
  mounted () {},
  created () {},
  watch: {},
  methods: {}
}
</script>
<style lang="less" scoped>
.deleteConfirm-container {
  .deletePart {
    margin-top: 10px;
    .img {
      height: 40px;
      display: flex;
      justify-content: center;
      align-items: center;
      img {
        width: 35px;
        height: 40px;
      }
      .txt {
        font-size: 16px;
        color: #000000;
        margin-left: 16px;
      }
    }
    .tips {
      text-align: center;
      color: #999999;
      font-size: 14px;
      margin-top: 24px;
    }
  }
}
</style>
