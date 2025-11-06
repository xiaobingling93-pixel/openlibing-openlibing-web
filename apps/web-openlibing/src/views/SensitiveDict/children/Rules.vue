<template>
  <div class="ruleconfigure-container">
    <div class="cl-export">
      <div class="subTitle">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('ruleConfigure.sensitiveDetail') }}
      </div>
      <div class="right">
        <el-button
          v-if="canHandle('sensitive_rule_add')"
          type="primary"
          @click="openDialog('add')"
        >
          <el-icon>
            <Plus />
          </el-icon>
          {{ $t('ruleConfigure.addRule') }}
        </el-button>
      </div>
    </div>
    <el-container class="cl-rules">
      <Splitpanes style="width: 100%">
        <Pane size="18" min-size="10">
          <div style="height: 100%; width: 100%">
            <rule-menu
              :filterNodes="ruleGroup"
              :showCheckbox="true"
              @handleSelectNode="handleSelectNode"
              @handleSearch="handleSearch"
              @handleClear="handleClear"
            ></rule-menu>
          </div>
        </Pane>
        <Pane>
          <el-container>
            <el-scrollbar
              style="height: 100%; width: 100%"
              ref="scrollbar"
              @scroll="scrollCb"
            >
              <div
                class="sensitiveList"
                v-if="this.sensitiveList && this.sensitiveList.length"
              >
                <div class="item" v-for="item in sensitiveList" :key="item.id">
                  <div class="item-title">
                    {{ $t('ruleConfigure.uniqueIdentification') }}：{{
                      item.sensitiveId
                    }}
                  </div>
                  <div class="item-value" :title="item.sensitiveValue">
                    {{ item.sensitiveValue }}
                  </div>
                  <div class="item-btn">
                    <div
                      class="status"
                      :class="{ green: item.status && item.status === '1' }"
                    >
                      <i class="dot"></i>
                      {{
                        $t(
                          `ruleConfigure.${item.status && item.status === '1' ? 'enable' : 'disEnable'}`,
                        )
                      }}
                    </div>
                    <div class="item-desc">
                      <div>{{ $t('daily.description') }}：</div>
                      <div>{{ item.sensitiveDesc }}</div>
                    </div>
                    <el-button
                      v-if="canHandle('sensitive_rule_update')"
                      type="primary"
                      @click="openDialog('update', item)"
                    >
                      {{ $t('cve.edit') }}
                    </el-button>
                  </div>
                </div>
              </div>
              <div
                v-else-if="!loading"
                class="nowrap"
                style="margin-top: 100px"
              >
                <empty></empty>
              </div>
            </el-scrollbar>
          </el-container>
        </Pane>
      </Splitpanes>
    </el-container>
    <el-dialog
      v-if="showDialog"
      v-model="showDialog"
      :width="'30%'"
      :title="
        dialogType === 'add'
          ? $t('ruleConfigure.AddSensitive')
          : $t('ruleConfigure.ModifySensitive')
      "
      custom-class="backendDialog"
    >
      <AddRule
        :formInfo="dialogInfo"
        :type="dialogType"
        :sensitiveTypes="sensitiveTypes"
        @closeDialog="closeDialog"
      />
    </el-dialog>
  </div>
</template>

<script>
import { Plus } from '@element-plus/icons-vue';
import { Splitpanes, Pane } from 'splitpanes';
import RuleMenu from './RuleMenu.vue';
import { RuleNodes } from './ruleConfig';
import Empty from '@/components/Empty.vue';
import AddRule from './AddRule.vue';
import { loadMore, getSensitiveConfigs, getSensitiveTypes } from './common.js';
import { apiClientInstant } from '@/api/api.ts';
import { SENS_QUERY_RULES } from '@/api/url.ts';

export default {
  name: 'Rules',
  data() {
    return {
      sensitiveList: [],
      ruleGroup: [],
      loading: false,
      // 规则查询参数
      formDatas: {
        type: '',
        pageNum: 1,
        pageSize: 20,
        sensitiveId: '',
      },
      total: 0,
      showDialog: false,
      dialogType: '',
      dialogInfo: {},
      sensitiveTypes: {},
    };
  },

  components: {
    RuleMenu,
    Splitpanes,
    Pane,
    Empty,
    AddRule,
    Plus,
  },

  computed: {
    loadEnbled() {
      const { pageNum, pageSize } = this.formDatas;
      const allPage = Math.ceil(this.total / pageSize);
      return pageNum < allPage;
    },
  },

  mounted() {
    this.init();
  },

  methods: {
    async init() {
      this.sensitiveTypes = await getSensitiveTypes();
      this.getSensitiveConfig();
    },

    async getSensitiveConfig() {
      const result = await getSensitiveConfigs().catch(() => {});
      const keys = Object.keys(result || {});
      let list = [];
      keys.map((key) => {
        list.push({
          label: this.sensitiveTypes[key],
          count: result[key],
          nodeValue: key,
          nodeKey: 'type',
          disabled: false,
        });
      });
      const data = JSON.parse(JSON.stringify(RuleNodes));
      data[0].children = [...list];
      this.ruleGroup = data;
      this.sensitiveList = [];
      this.getSensitiveList();
    },

    async handleSelectNode(prop, value) {
      this.formDatas[prop] = value || '';
      this.formDatas.pageNum = 1;
      this.sensitiveList = [];
      this.getSensitiveList();
    },

    clear() {
      this.formDatas.sensitiveId = '';
      this.formDatas.type = '';
      this.formDatas.pageNum = 1;
      this.sensitiveList = [];
    },

    handleSearch(searchKey) {
      const { label, value } = searchKey;
      this.formDatas[label] = value;
      this.formDatas.pageNum = 1;
      this.sensitiveList = [];
      this.getSensitiveList();
    },

    handleClear() {
      this.clear();
      this.getSensitiveList();
    },

    scrollCb() {
      const el = this.$refs['scrollbar']?.wrapRef;
      if (!el || this.loading) {
        return;
      }
      this.$nextTick(() => {
        loadMore(el, this.doLoadMore);
      });
    },

    async doLoadMore() {
      if (this.loading) return;
      if (this.loadEnbled) {
        this.formDatas.pageNum++;
        await this.getSensitiveList(); // 后台加载数据
      }
    },

    async getSensitiveList() {
      if (this.loading) {
        return;
      }
      this.loading = true;
      let { data: result } = await apiClientInstant.post(SENS_QUERY_RULES, {
        data: this.formDatas,
      });
      this.loading = false;
      if (result) {
        const { data, total } = result;
        this.total = total;
        if (data && data.length) {
          data.forEach((item) => {
            this.sensitiveList.push({
              ...item,
              isSelect: false,
            });
          });
        }
      }
    },

    openDialog(type, info) {
      this.dialogType = type;
      if (type === 'update') {
        this.dialogInfo = {
          ...info,
        };
      } else {
        this.dialogInfo = {};
      }
      this.showDialog = true;
    },

    closeDialog(value, type) {
      if (value && value === 'refresh') {
        if (type === 'add') {
          this.clear();
        }
        this.getSensitiveConfig();
      }
      this.showDialog = false;
    },
  },
};
</script>
<style lang="less" scoped>
@import 'splitpanes/dist/splitpanes.css';
@import '@/assets/css/shared/splitpanes_scoped_fix.less';

@import '@/assets/css/shared/majun/backend_subtitle.less';

.ruleconfigure-container {
  height: calc(100% - 80px);
  width: 100%;
  background-color: #ffffff;
  border-radius: 6px;
  padding: 16px 0;
  .cl-export {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #cfd5e3;
    .subTitle {
      margin-bottom: 0;
      flex: 1;
    }
    .right {
      display: flex;
      align-items: center;
      .el-button {
        height: 36px;
        margin-left: 20px;
        span {
          display: flex;
          align-items: center;
          img {
            margin-right: 8px;
          }
          i {
            margin-right: 5px;
          }
        }
      }
    }
    .el-button {
      :deep(span) {
        display: flex;
        align-items: center;
        img {
          margin-right: 8px;
        }
      }
    }
  }
  .cl-rules {
    height: calc(100% - 50px);

    :deep(.splitpanes .splitpanes__splitter) {
      min-width: 12px;
      &::before {
        display: block;
        content: '';
        width: 50%;
        height: 100%;
        border-right: 1px solid #cfd5e3;
      }
    }
    .el-aside {
      width: 100% !important;
      height: 100%;
    }
    .el-container {
      height: 100%;
      .cl-item-list {
        height: 100%;
        padding: 20px 15px;
        ul {
          list-style: none;
          li.list-item {
            background-color: #ffffff;
            border: 1px solid #e3e4e7;
            border-radius: 8px;
            padding: 20px 16px 0 16px;
            margin-bottom: 13px;
            cursor: pointer;
            &:hover,
            &.select {
              // background-color: #F4F7FF;
              background-color: #f2f4fc;
              border-color: #3c72f2;
            }
            div {
              font-size: 14px;
              color: #333;
              margin-bottom: 20px;
              span {
                color: #000;
              }
            }
          }
          .cl-select-bg {
            background-color: #e9edfa;
          }
        }
        &::-webkit-scrollbar-track {
          background-color: #fff;
        }
      }
      .cl-detail {
        padding: 20px;
        .cl-detail-top {
          box-sizing: border-box;
          // background-color: #F4F7FF;
          background-color: #f2f4fc;
          border-radius: 8px;
          padding: 12px 20px 16px 20px;
          margin-bottom: 20px;
          .cl-detial-name {
            max-width: 100%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            margin-bottom: 16px;
            font-size: 20px;
            font-weight: 800;
            color: #4971ff;
            border-bottom: 2px solid #4971ff;
            display: inline-block;
          }
          .ci-detail-etime {
            ul {
              display: flex;
              justify-content: flex-start;
              align-items: center;
              font-size: 14px;
              li {
                background-color: #ffffff;
                border-radius: 4px;
                padding: 6px 8px;
                color: #999999;
                margin-right: 20px;
                span {
                  color: #333;
                }
              }
            }
          }
        }
        .cl-detail-minddle {
          box-sizing: border-box;
          .cl-detail-dsc {
            font-size: 12px;
          }
          .cl-detail-example {
            font-weight: bold;
            color: #191a35;
            font-size: 14px;
            position: relative;
            display: flex;
            align-items: center;
            margin-bottom: 12px;
            span {
              margin-left: 10px;
            }
          }
          :deep(h2) {
            margin: 20px 0 10px 0;
            font-size: 14px !important;
          }
          .cl-pdetail-code {
            margin: 0px 0 20px 0;
            padding: 20px;
            background-color: #f4f4f4;
            border: 1px solid #e7eaf3;
            border-radius: 8px;
            box-sizing: border-box;
            word-break: break-all;
            white-space: pre-line;
            font-size: 12px;
            line-height: 22px;
            color: #000;
            font-family:
              PingFang SC,
              Helvetica Neue,
              helvetica,
              arial,
              Hiragino Sans GB,
              Heiti SC,
              Microsoft YaHei,
              WenQuanYi Micro Hei,
              sans-serif;
            &.update {
              background-color: #ffffff;
              border: 1px solid #cfd5e3;
            }
          }
        }
      }

      //公共css样式
      .common {
        i {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-right: 8px;
        }
        .deadly {
          background-color: #f06178;
        }
        .serious {
          background-color: #f06178;
        }
        .general {
          background-color: #7361e1;
        }
        .prompt {
          background-color: #e4bb7d;
        }
        .red {
          background-color: #f06178;
        }
        .green {
          background-color: #41cf79;
        }
        .no-more {
          text-align: center;
          margin-top: 10px;
          font-size: 14px;
        }
      }
    }
    .no-data-wrap {
      height: 100%;
      width: 100%;
    }
  }
  .el-scrollbar .el-scrollbar__wrap {
    overflow-x: hidden;
  }
}

.cl-detail .cl-detail-top-spec {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  .cl-detial-name {
    max-width: calc(100% - 100px);
    overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 0;
    &.cursor {
      cursor: pointer;
    }
  }
}

.sensitiveList {
  padding: 20px;
  .item {
    background-color: #ffffff;
    border: 1px solid #e3e4e7;
    border-radius: 8px;
    margin-bottom: 12px;
    padding: 18px 20px 12px 20px;
    font-size: 14px;
    .item-title {
      font-weight: bold;
      color: #000000;
    }
    .item-value {
      display: inline-block;
      color: #666666;
      line-height: 24px;
      margin: 16px 0 10px 0;
      max-width: 80%;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    .item-btn {
      display: flex;
      justify-content: space-between;
      .status {
        display: flex;
        align-items: center;
        color: #bfc4d3;
        .dot {
          width: 8px;
          height: 8px;
          background-color: #bfc4d3;
          border-radius: 50%;
          margin-right: 3px;
        }
        &.green {
          color: #6ecc82;
          .dot {
            background-color: #6ecc82;
          }
        }
      }
    }
    .item-desc {
      display: flex;
      align-items: center;
      width: 500px;
      div {
        color: #000000;
        &:first-child {
          color: #666666;
          margin-right: 5px;
        }
      }
    }
  }
}
</style>
