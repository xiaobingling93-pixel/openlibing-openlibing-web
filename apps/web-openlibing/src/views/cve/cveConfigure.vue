<template>
  <el-tabs tab-position="top" type="card" v-model="cveActiveName">
    <el-tab-pane
      :label="$t('CVETable.repository')"
      name="repository"
      v-if="canHandle('reposity-type:query')"
    >
      <cve-repository
        :formInline="formInline"
        :cveActive="cveActiveName"
        :active="active"
      />
    </el-tab-pane>
    <el-tab-pane
      :label="$t('CVETable.person')"
      name="person"
      v-if="canHandle('person_liable:query')"
    >
      <cve-person
        :formInline="formInline"
        :cveActive="cveActiveName"
        :active="active"
      />
    </el-tab-pane>
    <!--此处tab页中的操作日志（cve-operation-log）已弃用-->
    <el-tab-pane
      :label="$t('cve.communityAdaptation')"
      name="adaptation"
      v-if="canHandle('community_adaptation:query')"
    >
      <cve-adaptation
        :formInline="formInline"
        :cveActive="cveActiveName"
        :active="active"
      />
    </el-tab-pane>
    <el-tab-pane
      :label="$t('CVETable.emailConfig')"
      name="emailConfig"
      v-if="canHandle('overdue_mail:query')"
    >
      <cve-email-config
        :formInline="formInline"
        :cveActive="cveActiveName"
        :active="active"
        :versionList="versionList"
        :repositories="repositories"
        :maintenances="maintenances"
      />
    </el-tab-pane>
    <el-tab-pane
      :label="$t('CVETable.blacklistConfiguration')"
      name="blacklistConfig"
      v-if="
        formInline?.community?.toLowerCase() === 'openeuler' &&
        canHandle('repo_black_config:query')
      "
    >
      <cve-blacklist-config
        :formInline="formInline"
        :cveActive="cveActiveName"
        :active="active"
        :versionList="versionList"
        :repositories="repositories"
        :maintenances="maintenances"
      />
    </el-tab-pane>
    <el-tab-pane
      label="版本配置"
      name="versionConfig"
      v-if="
        formInline?.community?.toLowerCase() === 'openeuler' &&
        canHandle('repo_black_config:query')
      "
    >
      <cve-version-config
        :formInline="formInline"
        :cveActive="cveActiveName"
        :active="active"
        :versionList="versionList"
        :repositories="repositories"
        :maintenances="maintenances"
        @refreshVersion="$emit('refreshVersion')"
      />
    </el-tab-pane>
  </el-tabs>
</template>
<script>
import cveRepository from './cveRepository.vue';
import cvePerson from './cvePerson.vue';
import cveAdaptation from './cveAdaptation.vue';
import cveEmailConfig from './cveEmailConfig.vue';
import cveBlacklistConfig from './cveBlacklistConfig.vue';
import cveVersionConfig from './cveVersionConfig.vue';

export default {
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
    cveRepository,
    cvePerson,
    cveAdaptation,
    cveEmailConfig,
    cveBlacklistConfig,
    cveVersionConfig,
  },
  data() {
    return {
      cveActiveName: 'repository',
    };
  },
  watch: {},
  methods: {},
  computed: {},
  mounted() {},
};
</script>
<style scoped lang="less"></style>
