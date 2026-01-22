<script setup lang="ts">
defineProps<{ diff: any }>();
</script>

<template>
  <div>
    <div v-if="diff.frontendToMultipleBackend.length > 0">
      <strong>重复规则名</strong>
      <ul>
        <li v-for="r in diff.frontendToMultipleBackend" :key="r.ruleName">
          {{ r.ruleName }}（Excel 行 {{ r.frontendRows.join(', ') }}，
          查询到同名规则 {{ r.backendCount }} 条）
        </li>
      </ul>
    </div>

    <div v-if="diff.onlyInFrontend.length > 0">
      <strong>缺失规则名</strong>
      <ul>
        <li v-for="r in diff.onlyInFrontend" :key="r.ruleName">
          {{ r.ruleName }}（Excel 行 {{ r.frontendRows.join(', ') }}）
        </li>
      </ul>
    </div>

    <div v-if="diff.onlyInBackend.length > 0">
      <strong>多余规则名</strong>
      <ul>
        <li v-for="r in diff.onlyInBackend" :key="r.ruleName">
          {{ r.ruleName }}（{{ r.backendCount }} 条）
        </li>
      </ul>
    </div>
  </div>
</template>
