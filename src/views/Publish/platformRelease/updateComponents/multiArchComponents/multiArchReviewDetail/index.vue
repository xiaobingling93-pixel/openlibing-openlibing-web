<template>
  <el-drawer
      v-if="showDrawer"
      :title="$t('platformRelease.multiArchReleaseDetail')"
      v-model="showDrawer"
      :size="1400"
      :close-on-click-modal="false"
      class="releaseDrawer"
      @close="closeDrawer"
     >
      <div
      class="releaseDetail-container"
      :class="{ en: $t('platformRelease.communityName') === 'Community Name' }"
    >
      <div
        v-for="item in formItemConfig"
        :key="item.prop"
        class="subTitle spe"
      >
        <div class="left">
          <span class="txt1">{{ $t(item.label) }}</span>
          <span v-if="item.prop === 'decisionMakerId'" class="txt2">
            {{ getZhName(formInfo.reviewsModel.decisionMakerId) }}
          </span>
          <span v-else class="txt2">{{ formInfo.reviewsModel[item.prop] }}</span>
        </div>
      </div>
      <div class="part">
        <div class="subTitle">
          <div class="left">
            <span class="txt1">{{ $t("platformRelease.richTextEditing") }}</span>
          </div>
          <div class="upDown" @click="togglePartShow('richText')">
            <span>{{
              isPartHidden.richText
                ? $t("platformRelease.expand")
                : $t("platformRelease.collapse")
            }}</span>
            <span
              class="iconfont icon-zhankai"
              :class="{ rotate: isPartHidden.richText }"
            ></span>
          </div>
        </div>
        <div class="tablePart" v-show="!isPartHidden.richText">
          <WangEditor
            ref="reviewEditor"
            v-model="formInfo.reviewsModel.releaseDescription"
            :height="200"
            id="wang-editor-multiArch-updateRelease"
            :disabled="true"
          >
          </WangEditor>
        </div>
      </div>
      <process-component
        :data-list="formInfo"
        :manyFrameworkReviewId="manyFrameworkReviewId"
        :hasReleaseAuth="hasReleaseAuth"
        :expertList="expertList"
        :projectId="projectId"
        ref="multiArchPublishingProcess"
        @refresh="getDetailByReviewId"
      />
    </div>
  </el-drawer>
  
</template>

<script>
import WangEditor from "@/components/WangEditor.vue";
import ProcessComponent from "./processComponent/index.vue";
import {
  getMultiArchReviewByReviewId
} from '@/api/PlatformRelease/api';
import { getPlatformExpertList } from '../../columns.js';

const formItemConfig = [
  { label: 'platformRelease.communityName', prop: 'projectId' },
  { label: 'platformRelease.reviewFormName', prop: 'reviewName' },
  { label: 'platformRelease.decisionMaker', prop: 'decisionMakerId' }
]

export default {
  name: 'multiArchReviewDetail',
  props: {
    projectId: {
      type: String,
      default: ''
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      manyFrameworkReviewId: '',
      showDrawer: false,
      formItemConfig,
      isPartHidden: {
        software: false, // 软件包
        richText: false, // 富文本
      },
      formInfo: {
        cveAndBugfixModelList: [],
        reviewsModel: {},
        reviewsStatusModel: {}
      },
      expertList: []
    };
  },
  components: {
    WangEditor,
    ProcessComponent,
  },
  computed: {},
  methods: {
    async openDrawer(item) {
      this.showDrawer = true;
      this.manyFrameworkReviewId = item.id;
      this.expertList = await getPlatformExpertList(item.projectId)
      this.getDetailByReviewId();
    },
    closeDrawer() {
      this.showDrawer = false;
    },
    getDetailByReviewId() {
      getMultiArchReviewByReviewId(
        {
          params: {
            id: this.manyFrameworkReviewId
          }
        }
      ).then(res => {
        const { code, result, message } = res
        if(code === 200) {
          this.formInfo = { ...result }
        } else {
          this.$message.error(message)
        }
      }).catch(err => {
        this.$message.error(err.message)
      })
    },
    togglePartShow(prop) {
      this.isPartHidden[prop] = !this.isPartHidden[prop];
      this.isPartHidden = { ...this.isPartHidden };
    },
    getZhName(id) {
      const user = this.expertList.find(exp => exp.userId === id)
      return user ? user.userName : ''
    }
  },
};
</script>
<style lang="less" scoped>
@import "../../common.less";
.releaseDetail-container {
  background-color: #ffffff;
  .subTitle {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    .left {
      display: flex;
      align-items: center;
      .txt1 {
        font-size: @elDrawerFontSize-txt;
        color: @elDrawerColor-subTxt;
        margin-right: 40px;
        min-width: 60px;
        display: inline-block;
      }
      .txt2 {
        font-size: @elDrawerFontSize-txt;
        color: @elDrawerColor-mainTxt;
      }
    }
    .upDown {
      font-size: 12px;
      color: #666666;
      cursor: pointer;
      .iconfont {
        color: #4971ff;
        display: inline-block;
        &.rotate {
          transform: rotate(180deg);
        }
      }
    }
  }
  .part {
    margin-bottom: 20px;
    .subTitle {
      margin-bottom: 8px;
    }
  }
  &.en {
    .subTitle.spe .left .txt1 {
      min-width: 115px;
      text-align: right;
    }
  }
}
</style>

