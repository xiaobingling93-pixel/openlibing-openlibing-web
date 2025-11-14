<template>
  <div class="sbomData-container">
    <div class="sbomData-part">
      <div class="part-title">
        <img src="@/assets/images/sbom/titleIcon2.png" alt="">
        License
      </div>
      <div class="content-box">
        <div class="content">
          <div
            class="buttons"
            v-for="(license, idx) in licenseContent"
            :key="idx"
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
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

const route = useRoute()
const licenseContent = ref([])
const copyrightContent = ref([])

const queryPackageLicenseAndCopyright = async () => {
  try {
    const { data } = await SbomDataService.queryPackageLicenseAndCopyright(route.params.id)
    licenseContent.value = data.licenseContent || []
    copyrightContent.value = data.copyrightContent || []
  } catch (e) {
    if (e.response?.status === 500) ElMessage.error(e.response.data)
    licenseContent.value = []
    copyrightContent.value = []
  }
}

const goPath = (item) => item.licenseUrl && window.open(item.licenseUrl, '_blank')

onMounted(() => {

})
</script>

<style lang="less" scoped>
.sbomData-container{
  padding: 0 20px;
  .sbomData-part{
    padding: 20px 0 10px 0;
    border-bottom: 2px dashed #D9E0ED;
    &:last-child{
      border-bottom: none;
    }
    .part-title{
      display: flex;
      align-items: center;
      font-size: 16px;
      font-weight: bold;
      color: #000000;
      margin-bottom: 10px;
      img{
        margin-right: 10px;
      }
    }
    .content-box{
      font-size: 14px;
      color: #000000;
      .content{
        display: flex;
        align-items: center;
        margin-top: 10px;
        flex-wrap: wrap;
        .label{
          color: #666666;
          margin-right: 10px;
          min-width: 60px;
          &.spe{
            min-width: 115px;
          }
        }
        .buttons{
          display: flex;
          margin-bottom: 10px;
        }
      }
      &.inline{
        display: flex;
        justify-content: space-between;
      }
    }
  }
}
</style>
