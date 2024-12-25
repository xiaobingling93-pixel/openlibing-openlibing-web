<template>
  <div class="step-vertical" v-if="dataList.reviewInfo && dataList.reviewInfo.hasTag === '1'">
    <div class="stepItem">
      <div class="itemContent">
        <template v-if="tagStatus">
          <div :class="['icon', tagStatus]">
            <i :class="iconClass"></i>
          </div>
        </template>
        <div v-else class="icon notStarted"></div>
        <div class="name">
          {{ $t('platformRelease.executeTag') }}
        </div>
        <div
          v-if="
            !canHandle('publish:review') &&
            hasReleaseAuth
          "
        >
          <el-button
            class="btn-item"
            size="mini"
            type="primary"
            @click="handleExecuteTag('add-everything')"
            >{{ $t("platformRelease.addEverything") }}</el-button
          >
          <el-button
            class="btn-item"
            size="mini"
            type="primary"
            @click="handleExecuteTag('add-epol')"
            >{{ $t("platformRelease.addEpol") }}</el-button
          >
        </div>
      </div>
      <div class="itemTable">
        <div :class="['vertical-line', { solid: borderStyle }]"></div>
        <div style="width: 100%; padding: 20px 0">
          <el-input
            type="textarea"
            v-model="dataList.reviewInfo.tagPackage"
            :rows="2"
            maxlength="200"
            placeholder="若为空即为工程全量处理tag，否则为单包或多包处理tag。参照格式（备注：英文逗号分隔）：package1,package2"
          ></el-input>
          <div 
            class="table"
            v-if="dataList && dataList.tagResultData && dataList.tagResultData.length"
          >
            <div class="tableTitle">
              <div class="txt">
                <img :src="iconImgSrc" alt="" />
                <span>{{ $t("platformRelease.tagStatusResult") }}</span>
              </div>
              <div class="upDown" @click="toggleTableShow">
                <span
                  class="iconfont icon-zhankai"
                  :class="{ rotate: isHiddenPart }"
                ></span>
              </div>
            </div>
            <PlatformTable
              v-show="!isHiddenPart"
              :tableData="dataList.tagResultData"
              :columns="tagStatusResultColumns"
              :showPagination="false"
              :hasReleaseAuth="hasReleaseAuth"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import PlatformTable from '../platformTable';
import { tagStatusResultCol } from '../columns.js';
import { getPlatformReleaseInfo } from '@/majun/src/api/home';

export default {
  name: 'tagStatus',
  props: {
    dataList: {
      type: Object,
      default: () => {
        return {}
      }
    },
    reviewId: {
      type: String,
      default: ''
    },
    iconClass: {
      type: String,
      default: ''
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false
    },
    borderStyle: {
      type: Boolean,
      default: false
    },
    iconClass: {
      type: String,
      default: ''
    },
    tagStatus: {
      type: String,
      default: ''
    },
  },
  watch: {},
  data () {
    return {
      isHiddenPart: false,
      iconImgSrc: require('@/majun/src/assets/images/release/titleIcon.png'),
      tagStatusResultColumns: tagStatusResultCol
    }
  },
  components: {
    PlatformTable
  },
  computed: {},
  mounted () {},
  methods: {
    toggleTableShow() {
      this.isHiddenPart = !this.isHiddenPart
    },
    handleExecuteTag(tagType) {
      const url = '/publish/platformRelease/executeTag'
      const data = {
        reviewId: this.reviewId,
        tagType,
        tagPackage: this.dataList.reviewInfo.tagPackage
      }
      getPlatformReleaseInfo(url, 'post', data).then(res => {
        if (res.code === 200) {
          this.$emit("refresh")
        } else {
          this.$message.error(res.message)
        }
      })
    }
  }
}
</script>
<style lang="less" scoped>
@import "../common.less";
</style>
