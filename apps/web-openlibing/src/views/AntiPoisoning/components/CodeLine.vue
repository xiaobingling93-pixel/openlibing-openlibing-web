<template>
  <div class="detail-item">
    <div
      class="checkbox"
      v-if="
        (data.status === '0' && currentTag === 'all') ||
        currentTag === 'myAplication' ||
        currentTag === 'myExamine' ||
        currentTag === 'examineHistory'
      "
    >
      <el-checkbox
        class="checkbox"
        :disabled="
          (data.status === '0' && currentTag === 'examineHistory') ||
          data.status === '4'
        "
        v-model="checked"
        @change="selectChange"
        style="zoom: 125%"
      ></el-checkbox>
    </div>
    <div class="content">
      <p class="file-name" @click="linkFile()">
        <img
          src="@/assets/images/staticCheck/file.png"
          style="height: 18px; vertical-align: top; margin-right: 6px"
        />
        <span>{{ index }}、{{ $t('common.filesPath') }}：</span>
        <span class="ellipsis file-url" :title="data.fileUrl">{{
          data.suspiciousFileName
        }}</span>
      </p>
      <div :class="['poisoninng-info']">
        <p
          class="rule"
          :class="{ active: data.link && data.link.link_name }"
          @click="goToHelpCenter(data)"
        >
          {{ $t('common.ruledsc') }}：{{ data.link && data.link.rule_desc }}
        </p>
        <template v-if="currentTag !== 'all'">
          <div class="operate">
            <div class="time" v-if="data.revision.userName">
              {{ $t('staticCheck.applicant') }}：<span>{{
                data.revision.userName
              }}</span>
            </div>
            <div class="time" v-if="data.revision.applyDate">
              {{ $t('staticCheck.time') }}：<span>{{
                formatTime(data.revision.applyDate)
              }}</span>
            </div>
            <div class="time" v-if="data.revision.reviewerName">
              {{ $t('staticCheck.reviewer') }}：<span>{{
                data.revision.reviewerName
              }}</span>
            </div>
            <div class="time" v-if="data.revision.auditDate">
              {{ $t('staticCheck.auditTime') }}：<span>{{
                formatTime(data.revision.auditDate)
              }}</span>
            </div>
            <div class="time" v-if="data.revision.revokeTime">
              {{ $t('staticCheck.revocationTime') }}：<span>{{
                formatTime(data.revision.revokeTime)
              }}</span>
            </div>
          </div>
          <div class="operate">
            <div class="time" v-if="data.revision.userName">
              {{ $t('staticCheck.shieldingType') }}：<span>{{
                formatType(data.revision.shieldType)
              }}</span>
            </div>
            <div class="line-desc" v-if="data.revision.reason">
              {{ $t('staticCheck.applicationReason') }}：<span
                :title="data.revision.reason"
              >
                {{ data.revision.reason }}
              </span>
            </div>
          </div>

          <div class="operate line-desc" v-if="data.revision.auditOpinion">
            {{ $t('staticCheck.reviewComments：')
            }}<span :title="data.revision.auditOpinion">{{
              data.revision.auditOpinion
            }}</span>
          </div>
        </template>

        <div class="detail">
          <div class="status">
            <p>
              <span style="color: #666666"
                >{{ $t('staticCheck.state') }}：</span
              >
              <span :class="getComputedStyle()">{{ getComputedState() }}</span>
            </p>
          </div>
          <div class="advice" @click="changeAdvice()">
            <i
              class="icon el-icon-chat-dot-round"
              style="font-size: 14px; margin-right: 3px"
            ></i>
            <span>{{ $t('staticCheck.changeAdvice.changeAdvice') }}</span>
          </div>
          <div class="operation-button">
            <template>
              <el-button
                type="primary"
                size="small"
                @click="operation('屏蔽')"
                v-if="currentTag === 'all' && data.status === '0'"
                >{{ $t('staticCheck.scanning.shield') }}</el-button
              >
              <el-button
                size="small"
                type="success"
                @click="operation('审核')"
                v-if="currentTag === 'myExamine'"
                >{{ $t('staticCheck.scanning.examine') }}</el-button
              >
              <el-button
                size="small"
                type="primary"
                @click="operation('转审')"
                v-if="currentTag === 'myExamine'"
                >{{ $t('staticCheck.scanning.TransferForReview') }}</el-button
              >
              <el-button
                size="small"
                type="primary"
                @click="operation('撤销')"
                v-if="currentTag === 'myAplication'"
                >{{ $t('staticCheck.scanning.revoke') }}</el-button
              >
              <el-button
                size="small"
                type="primary"
                @click="operation('撤销历史')"
                v-if="currentTag === 'examineHistory' && data.status === '2'"
                >{{ $t('staticCheck.scanning.revoke') }}</el-button
              >
              <el-button
                size="small"
                type="primary"
                @click="operation('详情')"
                v-if="currentTag === 'examineHistory'"
                >{{ $t('staticCheck.scanning.details') }}</el-button
              >
            </template>
            <!-- <i v-else></i> -->
          </div>
        </div>
      </div>
      <div class="code">
        <div class="line" v-for="item in codeList" :key="item.line">
          <div class="code-line ellipsis" :title="item.line_num">
            {{ item.line }}
          </div>
          <div class="code-panel">
            <span
              :style="computedIndent(item)"
              :class="[item.highlight && 'highlight', 'ellipsis']"
            >
              {{ item.content }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { treeConfig, typeMap } from '../tree-config';
import { formatTime, goToNotice } from '@/utils/until.js';
export default {
  props: {
    index: {
      type: Number,
    },
    data: {
      type: Object,
      default: () => {},
    },
    isSelect: {
      type: Boolean,
    },
    currentTag: {
      type: String,
      default: 'all',
    },
    status: {
      type: String,
      default: '0',
    },
  },
  data() {
    return {
      codeList: [],
      checked: false,
    };
  },
  watch: {
    isSelect() {
      this.checked = this.isSelect;
    },
  },
  methods: {
    linkFile() {
      goToNotice(this.data.fileUrl);
    },
    computedIndent(code) {
      const blanks = code.content.match(/^\s+/g);
      if (blanks) {
        return {
          marginLeft: `${blanks.join(/\s/).length * 10 + 10}px`,
        };
      } else {
        return {
          marginLeft: '10px',
        };
      }
    },
    formatType(type) {
      let data = typeMap.find((item) => ~~item.value === ~~type);
      return data ? data.label : type;
    },
    changeAdvice() {
      this.$emit('changeAdvice', this.data);
    },
    operation(operation) {
      this.$emit('operation', { operation, data: this.data });
    },
    selectChange(val) {
      this.$emit('selectChange', { isSelect: this.isSelect, data: this.data });
    },
    getComputedState() {
      const filterData = treeConfig[0].children.find(
        (item) => item.value === this.data.status,
      );
      return filterData ? this.$t(filterData.label) : '未知';
    },
    getComputedStyle() {
      const filterData = treeConfig[0].children.find(
        (item) => item.value === this.data.status,
      );
      return filterData ? filterData.textClassName : '';
    },
    goToHelpCenter(data) {
      if (data.link && data.link.link_name) {
        // this.goToHelpCenterPoisoning({ linkName: data.link.link_name })
      }
    },
  },
  mounted() {
    this.checked = this.isSelect;
  },
  created() {
    this.codeList = JSON.parse(this.data.checkResultV2);
  },
};
</script>

<style scoped lang="less">
.detail-item {
  // border: 1px solid red;
  box-shadow: 0px 5px 20px 0px rgba(73, 113, 255, 0.1);
  border-radius: 12px;
  display: flex;
  align-items: center;
  margin: 0 17px 21px;
  padding: 16px;
  .checkbox {
    // width: 65px;
    padding-right: 10px;
    text-align: center;
  }
  .content {
    flex: 1;
    width: 0;
    .file-name {
      display: flex;
      align-items: center;
      margin-bottom: 5px;
      color: #8a8e99;
      img {
        margin-right: 16px;
        height: 16px;
        vertical-align: middle;
      }
      span:nth-of-type(1) {
        flex-shrink: 0;
      }
    }
    .file-url {
      cursor: pointer;

      color: #4971ff;
    }
    .poisoninng-info {
      border: 1px solid #dcdfe6;
      border-radius: 8px;
      background: #f5f5f5;
      &:hover {
        border: 1px dashed #7361e1;
      }
      padding: 15px 20px;
      .rule {
        // font-weight: bold;
        color: #000;
        &.active {
          cursor: pointer;
          &:hover {
            color: #4971ff;
          }
        }
      }
      .detail {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 10px;
        .opration-button {
          padding: 10px;
          white-space: nowrap;
        }
        .status {
          flex: 1;
        }
      }
      .advice {
        color: #4971ff;
        margin-right: 100px;
        cursor: pointer;
        .icon {
          margin-right: 6px;
        }
      }
      .operate {
        padding: 10px 0 0;
        background-color: #f5f5f5;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        > div {
          padding-right: 10px;
        }
      }
    }
    .code {
      width: 100%;
      border: 1px solid #e5e5e5;
      border-top: none;
      border-radius: 8px;
      margin-top: -10px;
      padding: 20px 5px 10px 0;
      overflow-x: auto;
      .code-panel {
        height: 24px;
        line-height: 24px;
        flex: 1;
        padding: 0 0 0 20px;
        color: #333;
        > span {
          font-size: 12px;
          font-family:
            PingFang SC,
            Helvetica Neue,
            helvetica,
            arial,
            Hiragino Sans GB,
            Heiti SC,
            Microsoft YaHei,
            WenQuanYi Micro Hei,
            sans-serif !important;
          color: #333333;
        }
      }
      .line {
        display: flex;
        .code-line {
          width: 40px;
          height: 24px;
          border-right: 1px solid #dcdfe6;
          color: #8a8e99;
          flex-shrink: 0;
          text-align: center;
          line-height: 24px;
          font-size: 12px;
        }
        .highlight {
          background: #ec8c45;
        }
      }
    }
  }
  .defectStatus {
    // background: #fefbee;
    border-radius: 11px;
    padding: 1px 5px;
  }
  .not-solve {
    color: #ff0000;
    //background: #ffebeb;
  }
  .already-solve {
    color: #6ecc81;
    //background: #f1f9f2;
  }
  .already-neglect {
    color: #7781f0;
    //background: #f1f9f2;
  }
  .audit {
    color: #f97c39;
    //background: #fcf2eb;
  }
  .invalid {
    background: #f4f4f7;
    //color: #9395bb;
  }
}
</style>
