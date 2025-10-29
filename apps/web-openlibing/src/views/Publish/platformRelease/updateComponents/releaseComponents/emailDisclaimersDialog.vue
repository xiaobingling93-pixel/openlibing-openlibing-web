<template>
  <el-dialog
    v-if="showDisclaimersDialog"
    v-model="showDisclaimersDialog"
    :title="$t('platformRelease.DisclaimerTitle')"
    width="900px"
    class="dialog-common transferTestEmail"
    append-to-body
    @close="showDisclaimersDialog = false"
  >
    <div class="DisclaimersContent">
      【openLiBing平台-发送转测邮件功能】是应客户的明确要求而向客户提供的功能特性（以下简称“该特性”），用作【openEuler社区update版本发布过程中发送转测邮件】的目的。该特性可以实现【生成和发送转测邮件】的功能，openLiBing平台不可能单方面开启或使用该特性，也不可能获取客户使用或维护该特性的任何有关信息。客户及其授权方在使用或维护该特性的过程中，应根据所适用的法律法规，给予相关用户、政府机构等第三方必要的通知，并获得和保留所有必要的同意、许可、授权。不得违反法律法规、用户协议、使用条款、隐私政策或声明等客户与第三方之间的有效协议（以下简称“协议”）及客户公开或向特定对象作出的声明（以下简称“声明”）而使用或维护该特性。基于客户承诺其将遵从法律法规且不会违反上述协议与声明使用和维护该特性，openLiBing平台向客户提供该特性。openLiBing平台不承担客户及其授权方在使用和维护该特性的过程中非因openLiBing平台的过错而造成的任何法律责任，包括但不限于：索赔、责任、义务、成本、费用、处罚、禁令及裁决等不利后果。若任何政府机构发布法律法规，或客户与第三方签订协议或客户作出声明，会实质性地影响该特性全部或部分的合法性或华为提供该特性的能力，openLiBing平台在法律许可的范围内保留单方面终止提供该特性且不承担任何法律责任的权利。
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'transferTestEmailDisclaimersDialog',
  props: {},
  watch: {},
  data () {
    return {
      showDisclaimersDialog: false
    }
  },
  components: {
  },
  computed: {},
  mounted () {

  },
  methods: {}
}
</script>
<style lang="less">
.dialog-common.transferTestEmail {
  .DisclaimersContent{
    padding-bottom: 40px;
    line-height: 30px;
    color: #000000;
    text-indent: 24px;
  }
}
</style>
