<template>
  <el-form
    :model="localEmailInfo"
    :disabled="isDisabled"
    ref="emailInfoForm"
    label-width="auto"
    label-position="top"
    class="form-common"
  >
    <el-form-item :label="$t('cve.version')">
      <el-select
        filterable
        v-model="localEmailInfo.branchesName"
        :placeholder="$t('cve.versionTip')"
        clearable
        multiple
      >
        <el-option
          v-for="(item, index) in versionList"
          :key="index"
          :label="item.label"
          :value="item.value"
        >
        </el-option>
      </el-select>
    </el-form-item>
    <el-form-item :label="$t('CVETable.repository')">
      <el-select
        v-model="localEmailInfo.repositoryType"
        clearable
        :placeholder="$t('cve.repositoryHolder')"
        multiple
      >
        <el-option
          v-for="item in repositories"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        >
        </el-option>
      </el-select>
    </el-form-item>
    <el-form-item :label="$t('cve.maintenance')">
      <el-select
        v-model="localEmailInfo.personLabel"
        clearable
        :placeholder="$t('cve.maintenanceTip')"
        multiple
      >
        <el-option
          v-for="item in maintenances"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        >
        </el-option>
      </el-select>
    </el-form-item>
    <el-form-item prop="overdueDay">
      <template #label>
        <span>
          {{ $t('CVETable.AlertDays') }}
          <el-tooltip
            effect="dark"
            placement="top"
            popper-class="abnormalTipsTooltip"
          >
            <template #content>
              <div>
                <div class="content" style="line-height: 24px;">
                  设置本周邮件预警漏洞信息范围：<br />
                  本周一后XX天内将要超期的漏洞数据。
                </div>
              </div>
            </template>
            <img
              src="@/assets/images/release/question.png"
              alt=""
              class="imgIcon"
            />
          </el-tooltip>
        </span>
      </template>
      <el-select
        v-model="localEmailInfo.overdueDay"
        clearable
        placeholder="请选择"
      >
        <el-option v-for="num in 30" :key="num" :label="num" :value="num">
        </el-option>
      </el-select>
    </el-form-item>
  </el-form>
</template>
<script>
export default {
  props: {
    emailInfo: {
      type: Object,
      default: () => {
        return {};
      },
    },
    isDisabled: {
      type: Boolean,
      default: true,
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
    return {};
  },
  mounted() {},
  computed: {
    localEmailInfo() {
      return this.emailInfo;
    },
  },
  methods: {},
  watch: {},
};
</script>
<style lang="less" scoped>
.el-form {
  .el-form-item {
    margin-bottom: 20px;
    margin-right: 0;
    /deep/.el-form-item__content {
      width: 50%;
    }
    .el-select {
      width: 100%;
    }
  }
}
</style>
