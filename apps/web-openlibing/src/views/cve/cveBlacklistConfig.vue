<template>
  <div class="tabContent cve-blacklist-container">
    <div class="tableTop">
      <div class="queryList">
        <el-alert
          :title="$t('CVETable.blacklistTip')"
          type="warning"
          :closable="false"
          show-icon
        />
      </div>
    </div>
    <div v-loading="loading" class="content">
      <div
        class="item"
        v-for="(item, itemIndex) in blackListData"
        :key="itemIndex"
      >
        <div class="label">{{ $t('warehouse.WarehouseName') }}</div>
        <el-input
          v-model="item.value"
          :disabled="isDisabled"
          :placeholder="$t('warehouse.enterWarehouseName')"
        ></el-input>
        <template v-if="!isDisabled && canHandle('repo_black_config:add')">
          <el-icon
            :size="16"
            class="icon"
            @click="handleClick('delete', item, itemIndex)"
          >
            <CircleCloseFilled />
          </el-icon>
        </template>
      </div>
      <div
        v-if="!isDisabled && canHandle('repo_black_config:add')"
        class="addIcon"
        @click="handleClick('add')"
      >
        +{{ $t('CVETable.add') }}
      </div>
    </div>

    <div class="addBtn" v-if="canHandle('repo_black_config:add')">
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
          @click="saveInfo"
        >
          {{ $t('feedBack.submit') }}
        </el-button>
        <el-button type="info" @click="cancel">
          {{ $t('feedBack.cancel') }}
        </el-button>
      </template>
    </div>
  </div>
</template>
<script>
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

const initValue = [
  {
    value: '',
  },
];

export default {
  name: 'cveBlacklistConfig',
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
      loading: false,
      isDisabled: true,
      blackListData: initValue,
      originalList: [
        {
          value: '',
        },
      ],
    };
  },
  mounted() {},
  computed: {},
  methods: {
    getBlacklistData() {
      this.loading = true;
      const url = `/cve-repair/query/config/repo/block/${this.formInline.community}`;
      apiClientInstant
        .post(`${vulnerabilityView}${url}`, {}, { disabledLoading: true })
        .then((res) => {
          const { code, result } = res;
          if (code === 200) {
            const tmpResult = result
              ? result.map((item) => {
                  return {
                    value: item,
                  };
                })
              : initValue;
            this.blackListData = tmpResult;
            this.originalList = JSON.parse(JSON.stringify(tmpResult));
          } else {
            this.blackListData = initValue;
            this.$message.error(res.message);
          }
          this.loading = false;
        })
        .catch(() => {
          this.loading = false;
          this.blackListData = initValue;
        });
    },
    initData() {
      if (!this.formInline.community) {
        this.blackListData = initValue;
        return;
      }
      this.getBlacklistData();
      this.changeScreen = false;
    },
    cancel() {
      this.blackListData = JSON.parse(JSON.stringify(this.originalList));
      this.isDisabled = true;
    },
    handleClick(type, item, index) {
      if (type === 'add') {
        const tmp = {
          value: '',
        };
        this.blackListData.splice(this.blackListData.length, 0, tmp);
      } else {
        this.blackListData.splice(index, 1);
      }
    },
    saveInfo() {
      if (this.isDisabled) {
        this.isDisabled = false;
        return;
      }
      const url = `/cve-repair/config/repo/block`;
      const data = {
        organization: this.formInline.community,
        repoList: this.blackListData
          .map((item) => item.value)
          .filter((item) => item != ''),
      };
      apiClientInstant
        .post(`${vulnerabilityView}${url}`, { data }, { disabledLoading: true })
        .then((res) => {
          if (res.code === 200) {
            this.$message.success('配置成功！');
            this.getBlacklistData();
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
        if (
          this.active === 'configure' &&
          this.cveActive === 'blacklistConfig'
        ) {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    cveActive: function (newVal) {
      if (this.active === 'configure' && newVal === 'blacklistConfig') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'configure' && this.cveActive === 'blacklistConfig') {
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
<style lang="less" scoped>
.tabContent.cve-blacklist-container {
  .tableTop {
    margin-bottom: 0;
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
    .label {
      color: #666666;
      width: 80px;
      text-align: right;
      padding-right: 15px;
    }
    .addIcon {
      color: #4971ff;
      font-size: 14px;
      cursor: pointer;
      margin-left: 95px;
      margin-top: 15px;
    }
    .item {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      padding: 15px 0;
      border-bottom: 1px solid #ededef;
      .el-input {
        width: calc(100% - 100px);
        .el-input__inner {
          background-color: #f5f7fa;
          height: 36px;
          line-height: 36px;
          border-radius: 4px;
          border: 1px solid #cfd5e3;
          color: #000000;
          &::placeholder {
            color: #cfd5e3;
            font-size: 14;
          }
        }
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
