<template>
  <div class="rule-set-back">
    <div class="box-card">
      <el-tabs v-model="activeName" class="rule-tabs" @tab-change="changeTab">
        <el-tab-pane :label="$t('ruleConfigure.ruleSetEntry')" name="RulesList" >
          <RulesList key="RulesList" v-if="activeName === 'RulesList'"></RulesList>
        </el-tab-pane>
        <el-tab-pane :label="$t('ruleConfigure.rule')" name="Rules" >
          <Rules v-if="activeName === 'Rules'" key="Rules"></Rules>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
/* -------------------- imports -------------------- */
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import RulesList from '@/views/RuleSetDirectory/PoisoningRule/children/RulesList.vue'
import Rules from '@/views/RuleSetDirectory/PoisoningRule/children/Rules.vue'

/* -------------------- setup -------------------- */
const route = useRoute()
const router = useRouter()

/* -------------------- state -------------------- */
const activeName = ref('RulesList')

/* -------------------- watch -------------------- */

watch(
    () => route.query.activeName,
    (val) => {
      if (val) {
        activeName.value = val
      } else {
        activeName.value = 'RulesList'
      }
    },
    { immediate: true }
)

function changeTab() {
  router.replace({
    query: { ...route.query, activeName: activeName.value }
  })
}
</script>

<style lang="less" scoped>
.box-card {
  height: 100%;
  padding: 20px;
}
</style>
<style lang="less">
@import '../rules.less';
</style>