<template>
  <div class="content">
    <div
      v-for="(license, idx) in licenseContent"
      :key="idx"
      class="buttons"
    >
      <el-tooltip
        v-if="license.licenseName"
        effect="dark"
        :content="license.licenseName"
        placement="top"
      >
        <div
          class="licenseItem"
          :class="{ canClick: license.licenseUrl }"
          @click="goPath(license)"
        >
          <span :class="['dot', license.legal ? 'green' : 'red']" />
          <span class="txt">{{ license.licenseId }}</span>
        </div>
      </el-tooltip>
      <div
        v-else
        class="licenseItem"
        :class="{ canClick: license.licenseUrl }"
        @click="goPath(license)"
      >
        <span :class="['dot', license.legal ? 'green' : 'red']" />
        <span class="txt">{{ license.licenseId }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { queryPackageLicenseAndCopyrightAxios } from "@/api/sbom/api";
import { goToNotice } from "@/utils/until.js";

const route = useRoute()
const licenseContent = ref([])

const queryPackageLicenseAndCopyright = async () => {
  try {
    const { data } = await queryPackageLicenseAndCopyrightAxios({
      params: {
        packageId: route.query.packageId,
      }
    })
    licenseContent.value = data.licenseContent || []
  } catch (e) {
    licenseContent.value = []
  }
}

const goPath = (item) => {
  item.licenseUrl && goToNotice(item.licenseUrl)
}

onMounted(() => {
  queryPackageLicenseAndCopyright()
})
</script>

<style lang="less" scoped>
.content {
  display: flex;
  align-items: center;
  margin-top: 10px;
  flex-wrap: wrap;
  .label {
    color: #666666;
    margin-right: 10px;
    min-width: 60px;
    &.spe {
      min-width: 115px;
    }
  }
  .buttons {
    display: flex;
    margin-bottom: 10px;

    .licenseItem{
      height: 32px;
      line-height: 30px;
      padding: 0 10px;
      border: 1px solid #E5E5E5;
      border-radius: 8px;
      font-size: 14px;
      color: #000000;
      margin-right: 10px;
      &.canClick{
        cursor: pointer;
      }
      .dot{
        display: inline-block;
        width: 8px;
        height: 8px;
        background-color: #626CD9;
        border-radius: 50%;
        margin-right: 5px;
        &.green{
          background-color: #67D68C;
        }
        &.red{
          background-color: #FF0000;
        }
      }
    }
  }
}
</style>
