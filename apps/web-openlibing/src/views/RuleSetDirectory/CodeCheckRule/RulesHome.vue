<template>
  <div class="rule-set-back">
    <div class="box-card">
      <el-tabs
        class="designed-segmented-tab"
        v-model="activeName"
        @tab-click="handleClick"
      >
        <el-tab-pane :label="$t('ruleConfigure.ruleSetEntry')" name="RulesList">
          <rules-list :is-admin="isAdmin" v-if="activeName === 'RulesList'" />
        </el-tab-pane>
        <el-tab-pane :label="$t('ruleConfigure.rule')" name="Rules">
          <Rules v-if="activeName === 'Rules'" :is-admin="isAdmin"></Rules>
        </el-tab-pane>
        <el-tab-pane
          :label="$t('ruleConfigure.CompilationClassRules')"
          name="CompileRules"
        >
          <CompileRules
            v-if="activeName === 'CompileRules'"
            :is-admin="isAdmin"
          />
        </el-tab-pane>
        <el-tab-pane
          v-if="canHandle('rule_set_config_setRight')"
          label="规则集集合权限"
          name="RulesSetPermission"
        >
          <RulesSetPermission
            v-if="activeName === 'RulesSetPermission'"
            :is-admin="isAdmin"
          />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { getCurrentInstance, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import RulesList from './children/RulesList.vue';
import Rules from './children/Rules.vue';
import CompileRules from './children/CompileRules.vue';
import RulesSetPermission from './children/RulesSetPermission.vue';
import { checkAuthCommunity } from '@/api/ruleSetAndInspection/api';
import { ElMessage } from 'element-plus';
import { useAppStore } from '@/stores/app';

/* -------------------- setup -------------------- */
const route = useRoute();
const router = useRouter();
const app = useAppStore();
const { appContext } = getCurrentInstance();

/* -------------------- state -------------------- */
const activeName = ref();
const isAdmin = ref(false);

/* -------------------- watch -------------------- */
watch(
  () => app.projectInfo,
  async () => {
    if (app.projectInfo?.projectId) {
      await checkAdmin();
      getQueryActive();
    }
  },
  {
    immediate: true,
  },
);

/* -------------------- methods -------------------- */
function getQueryActive() {
  const queryActiveName = route.query.activeName;
  if (
    queryActiveName === 'RulesSetPermission' &&
    appContext.config.globalProperties.canHandle('rule_set_config_setRight')
  ) {
    activeName.value = queryActiveName;
  } else {
    activeName.value = queryActiveName || 'RulesList';
  }
}

function handleClick(tab) {
  const name = tab.paneName;
  router.replace({
    query: { ...route.query, activeName: name },
  });
}

async function checkAdmin() {
  await checkAuthCommunity({
    params: { projectId: app.projectInfo.projectId },
  }).then((res) => {
    isAdmin.value = !!res.result;
    if (!isAdmin.value) {
      ElMessage.warning('当前账号无权限查看该项目下的规则集');
    }
  });
}
</script>

<style lang="less" scoped>
@import '#/assets/css/shared/designed/designed_segmented_tab.less';

.box-card {
  height: 100%;
  padding: 20px;
}
</style>
<style>
@import '../rules.less';
</style>
