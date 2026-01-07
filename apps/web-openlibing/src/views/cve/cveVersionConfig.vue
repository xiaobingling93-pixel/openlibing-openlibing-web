<template>
  <div class="tabContent cve-version-container">
    <div class="tableTop">
      <div class="queryList">
        <el-alert
          :title="$t('CVETable.emailTip')"
          type="warning"
          :closable="false"
          show-icon
        />
      </div>
    </div>
    <div v-loading="loading" class="content">
      <div
        class="box"
        v-for="(version, index) in configList"
        :key="index"
      >
        <div class="label">{{ version.label }}</div>
        <div
          v-if="versionAllList[version.prop]"
          class="item-box"
        >
          <div
            class="item"
            v-for="(item, itemIndex) in versionAllList[version.prop]"
            :key="itemIndex"
          >
            <el-input
              v-model="item.value"
              :disabled="isDisabled"
              :placeholder="`请输入${version.label}`"
            ></el-input>
            <div v-if="!isDisabled" class="icons">
              <el-icon
                :size="16"
                class="icon"
                @click="handleClick('add', version.prop, itemIndex)"
              >
                <CirclePlusFilled />
              </el-icon>
              <el-icon
                :size="16"
                class="icon"
                @click="handleClick('delete', version.prop, itemIndex)"
              >
                <CircleCloseFilled />
              </el-icon>
            </div>
          </div>
        </div>
      </div>
      <div class="addBtn">
        <el-button
          v-if="isDisabled"
          type="primary"
          @click="isDisabled = false"
        >
          {{ $t('cve.edit') }}
        </el-button>
        <template v-else>
          <el-button
            type="primary"
            @click="saveVersionInfo"
          >
            {{ $t('feedBack.submit') }}
          </el-button>
          <el-button type="" @click="cancel">
            {{ $t('feedBack.cancel') }}
          </el-button>
        </template>
      </div>
    </div>
  </div>
</template>
<script>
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
  components: {},
  data() {
    return {
      changeScreen: true,
      versionAllList: {
        maintenanceVersion: [{ value: '' }],
        upcomingVersion: [{ value: '' }],
        researchVersion: [{ value: '' }]
      },
      ruleList: {},
      loading: false,
      isDisabled: true,
      initInfo: {},
      configList: [
        { label: '在维版本', prop: 'maintenanceVersion' },
        { label: '即将发布版本', prop: 'upcomingVersion' },
        { label: '在研版本', prop: 'researchVersion' },
      ]
    };
  },
  mounted() {},
  computed: {},
  methods: {
    getVersionData() {
      this.loading = true;
      const url = `/cve-recognize/overdue-cve-filter-info/${this.formInline.community}`;
      apiClientInstant
        .post(`${vulnerabilityView}${url}`, {}, { disabledLoading: true })
        .then((res) => {
          const { code, result} = res;
          let resData = {};
          if (code === 200) {
            Object.keys(this.configList).forEach(key => {
              if(!result || !result[key] || !result[key].length) {
                resData[key] = [{ value: '' }];
              } else {
                resData[key] = result[key].map(item => {
                  return {
                    value: item
                  }
                })
              }
            })
            this.versionAllList = { ...resData };
            this.initInfo = { ...resData };
          } else {
            this.versionAllList = {};
            this.initInfo = {};
            this.$message.error(res.message);
          }
          this.loading = false;
        })
        .catch(() => {
          this.loading = false;
          this.versionAllList = {};
          this.initInfo = {};
        });
    },
    initData() {
      if (!this.formInline.community) {
        this.versionAllList = {};
        return;
      }
      // this.getVersionData();
      this.changeScreen = false;
    },
    cancel() {
      this.versionAllList = { ...this.initInfo };
      this.isDisabled = true;
    },
    handleClick(type, prop, index) {
      if (type === 'add') {
        const tmp = {
          value: '',
        };
        this.versionAllList[prop].splice(index+1, 0, tmp);
      } else {
        this.versionAllList[prop].splice(index, 1);
      }
    },
    saveVersionInfo() {
      if (this.isDisabled) {
        this.isDisabled = false;
        return;
      }
      const url = `/cve-recognize/update-overdue-cve-filter-info/${this.formInline.community}`;
      let data = {};
      Object.keys(this.versionAllList).forEach(key => {
        data[key] = this.versionAllList[key].map(item => item.value);
      })
      apiClientInstant
        .post(
          `${vulnerabilityView}${url}`,
          { data },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.$message.success('修改成功！');
            this.getVersionData();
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
        if (this.active === 'configure' && this.cveActive === 'versionConfig') {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    cveActive: function (newVal) {
      if (this.active === 'configure' && newVal === 'versionConfig') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'configure' && this.cveActive === 'versionConfig') {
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
.tabContent.cve-version-container {
  .tableTop {
    width: calc(50% + 120px) !important;
  }
  .el-alert{
    padding: 4px 16px;
  }
  
  .addBtn {
    width: 50%;
    text-align: center;
    margin-top: 40px;
    .el-button {
      width: 88px;
      padding: 10px 12px;
      border-radius: 4px;
      font-size: 14px;
    }
  }
  .content {
    width: 50%;
    .box{
      margin-top: 20px;
      display: flex;
      justify-content: space-between;
      width: 100%;
      padding-bottom: 20px;
      border-bottom: 1px solid #ededef;
      align-items: baseline;
    }
    .label {
      color: #666666;
      width: 100px;
    }
    .item-box{
      width: calc(100% - 100px);
    }
    .item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      margin-bottom: 12px;
      &:last-child{
        margin-bottom: 0;
      }
      .el-input {
        width: 100%;
        .el-input__inner {
          height: 34px;
          line-height: 34px;
          color: #000000;
          &::placeholder {
            color: #cfd5e3;
            font-size: 14;
          }
        }
      }
      .icons{
        display: flex;
      }
      .icon {
        cursor: pointer;
        color: #adabab;
        margin-left: 25px;
        &:hover{
          color: #191919;
        }
      }
    }
  }
}
</style>
