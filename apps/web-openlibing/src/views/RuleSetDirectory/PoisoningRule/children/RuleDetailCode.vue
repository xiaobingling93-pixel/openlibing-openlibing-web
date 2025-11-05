<template>
  <div class="ruleDetailCode-container">
    <div>
      <div class="cl-detail-example right-example">
        <img :src="successPng" alt="" />
        <span>{{ $t('ruleConfigure.rightExample') }}</span>
      </div>
      <div class="cl-pdetail-code">
        <template v-if="handleShow(rightExample)">
          <div v-html="xssFilter(rightExample.title)"></div>
          <div v-html="xssFilter(rightExample.content)"></div>
        </template>
        <div v-else>无</div>
      </div>
    </div>

    <div>
      <div class="cl-detail-example error-example">
        <img :src="failedPng" alt="" />
        <span>{{ $t('ruleConfigure.errorExample') }}</span>
      </div>
      <div class="cl-pdetail-code">
        <template v-if="handleShow(errorExample)">
          <div v-html="xssFilter(errorExample.title)"></div>
          <div v-html="xssFilter(errorExample.content)"></div>
        </template>
        <div v-else>无</div>
      </div>
    </div>

    <div>
      <div class="cl-detail-example update-example">
        <img :src="modifyPng" alt="" />
        <span>{{ $t('ruleConfigure.updateExample') }}</span>
      </div>
      <div class="cl-pdetail-code">
        <template v-if="handleShow(reviseOpinion)">
          <div v-html="xssFilter(reviseOpinion.title)"></div>
          <div v-html="xssFilter(reviseOpinion.content)"></div>
        </template>
        <div v-else>无</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { xssFilter } from '@/utils/until.js';
import successPng from '@/majun/src/assets/images/management/success.png';
import failedPng from '@/majun/src/assets/images/management/failed.png';
import modifyPng from '@/majun/src/assets/images/management/modify.png';

/* -------------------- props -------------------- */
const props = defineProps({
  ruleDetail: { type: Object, default: () => ({}) },
});

/* -------------------- state -------------------- */
const rightExample = ref({});
const errorExample = ref({});
const reviseOpinion = ref({});

/* -------------------- watch -------------------- */
watch(
  () => props.ruleDetail,
  () => getData(),
  { deep: true, immediate: true },
);

/* -------------------- methods -------------------- */
function getData() {
  const {
    rightExample: r,
    errorExample: e,
    reviseOpinion: v,
  } = props.ruleDetail;
  rightExample.value = r || {};
  errorExample.value = e || {};
  reviseOpinion.value = v || {};
}

function handleShow(val) {
  return val && !!val.content;
}
</script>

<style lang="less" scoped>
.ruleDetailCode-container {
  .cl-detail-example {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
    img {
      width: 20px;
      height: 20px;
      margin-right: 8px;
    }
    span {
      font-size: 14px;
      font-weight: 500;
    }
  }
  .cl-pdetail-code {
    background: #f5f7fa;
    border-radius: 4px;
    padding: 12px;
    font-size: 13px;
    line-height: 1.6;
    color: #303133;
    word-break: break-all;
  }
}
</style>
<style lang="less">
@import url('../../rules.less');
</style>
