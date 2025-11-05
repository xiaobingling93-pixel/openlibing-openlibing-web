<template>
  <div class="tabContent cve-email-container">
    <div class="tableTop">
      <div class="queryList">
        <div class="topBtns" v-if="canHandle('overdue_mail:update')">
          <el-button type="primary" @click="isDisabled = false">
            {{ $t('cve.edit') }}
          </el-button>
          <el-button type="info" @click="cancel">
            {{ $t('feedBack.cancel') }}
          </el-button>

          <el-tooltip
            effect="dark"
            placement="top"
            popper-class="abnormalTipsTooltip"
          >
            <template #content>
              <div>
                {{ $t('CVETable.emailTip') }}
              </div>
            </template>
            <img
              src="@/assets/images/release/question.png"
              alt=""
              style="margin-left: 20px"
            />
          </el-tooltip>
        </div>
      </div>
    </div>
    <div v-loading="loading">
      <cveEmailConfigFormVue
        :versionList="versionList"
        :repositories="repositories"
        :maintenances="maintenances"
        :emailInfo="emailInfo"
        :isDisabled="isDisabled"
      />
      <div class="addBtn" v-if="!isDisabled">
        <el-button type="primary" @click="saveEmailInfo">
          {{ $t('feedBack.submit') }}
        </el-button>
      </div>
    </div>
  </div>
</template>
<script>
import cveEmailConfigFormVue from './cveEmailConfigForm.vue';
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

export default {
  name: 'cveEmailConfig',
  props: {
    formInline: {
      type: Object,
      default: () => {
        return {};
      },
    },
    active: {
      type: String,
      default: '',
    },
    cveActive: {
      type: String,
      default: '',
    },
    contentWidth: {
      type: Number,
      default: 0,
    },
    versionList: {
      type: Array,
      default: () => {
        return [];
      },
    },
    repositories: {
      type: Array,
      default: () => {
        return [];
      },
    },
    maintenances: {
      type: Array,
      default: () => {
        return [];
      },
    },
  },
  components: {
    cveEmailConfigFormVue,
  },
  data() {
    return {
      changeScreen: true,
      emailInfo: {},
      ruleList: {},
      loading: false,
      isDisabled: true,
      initInfo: {},
    };
  },
  mounted() {},
  computed: {},
  methods: {
    getEmailData() {
      this.loading = true;
      const url = `/cve-recognize/overdue-cve-filter-info/${this.formInline.community}`;
      apiClientInstant
        .post(`${vulnerabilityView}${url}`, {}, { disabledLoading: true })
        .then((res) => {
          if (res.code === 200) {
            this.emailInfo = { ...res.result };
            this.initInfo = { ...res.result };
          } else {
            this.emailInfo = {};
            this.initInfo = {};
            this.$message.error(res.message);
          }
          this.loading = false;
        })
        .catch(() => {
          this.loading = false;
          this.emailInfo = {};
          this.initInfo = {};
        });
    },
    initData() {
      if (!this.formInline.community) {
        this.emailInfo = {};
        return;
      }
      this.getEmailData();
      this.changeScreen = false;
    },
    cancel() {
      this.emailInfo = { ...this.initInfo };
      this.isDisabled = true;
    },
    saveEmailInfo() {
      if (this.isDisabled) {
        this.isDisabled = false;
        return;
      }
      const url = `/cve-recognize/update-overdue-cve-filter-info/${this.formInline.community}`;
      apiClientInstant
        .post(
          `${vulnerabilityView}${url}`,
          { data: this.emailInfo },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.$message.success('修改成功！');
            this.getEmailData();
            this.isDisabled = true;
          } else {
            this.$message.error(res.message);
          }
        })
        .catch((error) => {
          this.$message.error(error.message);
        });
    },
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'configure' && this.cveActive === 'emailConfig') {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    cveActive: function (newVal) {
      if (this.active === 'configure' && newVal === 'emailConfig') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'configure' && this.cveActive === 'emailConfig') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    '$i18n.locale': function () {
      this.initData();
    },
  },
};
</script>
<style lang="less">
.tabContent.cve-email-container {
  .tableTop {
    width: calc(50% + 120px) !important;
  }
  .addBtn {
    width: 50%;
    text-align: center;
    margin-top: 40px;
    .el-button {
      width: 88px;
      padding: 10px 12px;
      border-radius: 4px;
      background-color: #5e7ce0;
      color: #ffffff;
      font-size: 14px;
    }
  }
}
</style>
