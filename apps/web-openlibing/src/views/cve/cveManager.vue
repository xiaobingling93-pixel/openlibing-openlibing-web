<template>
  <div style="height: 100%">
    <not-connected v-show="communityConnectedState === 0" />
    <div class="cve-container" v-show="communityConnectedState !== 0">
      <el-form
        ref="form"
        :model="cveFormInline"
        class="container-header center topForm"
        label-width="auto"
      >
        <el-form-item :label="$t('home.project')" label-width="auto">
          <el-select
            filterable
            v-model="cveFormInline.community"
            disabled
            clearable
            :placeholder="$t('home.hint.plzSelectPro')"
          >
            <el-option
              v-for="(item, index) in communityList"
              :key="index"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('CVETable.date')">
          <el-date-picker
            v-model="cveFormInline.year"
            type="monthrange"
            :picker-options="dateOptions"
            value-format="YYYY-MM"
            :range-separator="$t('cve.to')"
            :start-placeholder="$t('cve.startMonth')"
            :end-placeholder="$t('cve.endMonth')"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('cve.version')" label-width="auto">
          <el-select
            style="width: 272px"
            filterable
            v-model="cveFormInline.version"
            :placeholder="$t('cve.versionTip')"
            clearable
            collapse-tags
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
            v-model="cveFormInline.repository"
            clearable
            :placeholder="$t('cve.repositoryHolder')"
            collapse-tags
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
            v-model="cveFormInline.maintenance"
            clearable
            :placeholder="$t('cve.maintenanceTip')"
            collapse-tags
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
      </el-form>
      <div class="cve-main">
        <div class="topPart" v-show="cveFormInline.community">
          <div class="tabs">
            <div
              v-for="(tab, tabIndex) in tabList"
              :key="tabIndex"
              class="tab"
              :class="{ active: activeName === tab }"
              @click="activeName = tab"
            >
              {{ $t('cve.' + tab) }}
            </div>
          </div>
          <div class="configBtns">
            <div
              class="btn"
              @click="activeName = 'configure'"
              v-if="canHandle('loophole_view_config:query')"
            >
              <i class="iconfont icon-shezhi"></i>
              {{ $t('common.configuration') }}
            </div>
            <template v-if="canHandle('vulnerability_sync:button')">
              <el-tooltip
                placement="top"
                popper-class="syncVulnerabilityTooltip"
              >
                <template #content>
                  <div>
                    <div class="content">
                      {{ $t('cve.SyncTips') }}
                    </div>
                  </div>
                </template>
                <!-- <img src="@/assets/images/release/question.png" alt="" class="imgIcon"> -->
                <div
                  class="btn"
                  :class="{ disabled: syncVulnerabilityLoading }"
                  @click="syncVulnerabilityRefresh"
                >
                  <i
                    class="iconfont icon-shijiantongbu"
                    style="display: inline-block"
                    :class="{
                      'infinite-rotation-right': syncVulnerabilityLoading,
                    }"
                  >
                  </i>
                  {{ $t('cve.syncVulnerability') }}
                </div>
              </el-tooltip>
              <el-tooltip
                placement="top"
                popper-class="syncVulnerabilityTooltip"
              >
                <template #content>
                  <div v-if="syncVulnerabilityLoading">
                    <div class="content">{{ $t('cve.SynchronizingTime') }}</div>
                  </div>
                  <div v-else>
                    <div class="content">{{ $t('cve.syncTime') }}</div>
                    <div class="content">
                      {{ synchronizeTime }}
                    </div>
                  </div>
                </template>
                <span class="tipTxt active" v-if="syncVulnerabilityLoading">{{
                  $t('cve.Synchronizing')
                }}</span>
                <span class="tipTxt" v-else>{{ $t('cve.SyncCompleted') }}</span>
              </el-tooltip>
            </template>
          </div>
        </div>
        <div
          class="main-content"
          v-if="cveFormInline.community"
          :key="projectKey"
        >
          <div class="content-box" v-show="activeName === 'allView'">
            <cve-allview
              :contentWidth="contentWidth"
              :formInline="cveFormInline"
              :active="activeName"
              @refresh="refresh"
            />
          </div>
          <div class="content-box" v-show="activeName === 'awareness'">
            <cve-perception
              :contentWidth="contentWidth"
              :formInline="cveFormInline"
              :active="activeName"
              @refresh="refresh"
            />
          </div>
          <div class="content-box" v-show="activeName === 'repair'">
            <cve-repair
              :contentWidth="contentWidth"
              :formInline="cveFormInline"
              :active="activeName"
              :repositories="repositories"
              @refresh="refresh"
            />
          </div>
          <div class="content-box" v-show="activeName === 'configure'">
            <cve-configure
              :contentWidth="contentWidth"
              :formInline="cveFormInline"
              :active="activeName"
              :versionList="versionList"
              :repositories="repositories"
              :maintenances="maintenances"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import cveAllview from './cveAllview.vue';
import cveConfigure from './cveConfigure.vue';
import cvePerception from './cvePerception.vue';
import cveRepair from './cveRepair.vue';
import notConnected from './components/notConnected.vue';
import { mapState } from 'pinia';
import { useAppStore } from '@/stores/app';
import { apiClientInstant } from '@/api/api';
import { vulnerabilityView } from './constant.ts';
import { cveFormInline, resetCveFormInline } from './shared.ts';
import { CVE_COLUMNS, REPOSITORY_COLUMNS } from './columns';

function paginationSetting() {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'sizes, total, prev, pager, next',
    total: 0,
  };
}

export default {
  setup() {
    return {
      cveFormInline,
    };
  },
  components: {
    cveRepair,
    cvePerception,
    cveAllview,
    cveConfigure,
    notConnected,
  },
  data() {
    return {
      tabList: ['allView', 'awareness', 'repair'],
      CVEPagination: paginationSetting(),
      searchRepo: '',
      repositories: [],
      showDialog: false,
      CVEColumns: CVE_COLUMNS,
      CVEList: [],
      fileList: [],
      versionList: [],
      warehouseList: [],
      activeName: 'allView',
      typeOptions: ['EPOL', 'OPEPKG', 'Everything'],
      height: '',
      repoPagination: paginationSetting(),
      repositoryList: [],
      repositoryColumns: REPOSITORY_COLUMNS,
      repositoryPagination: paginationSetting(),
      maintenances: [],
      dateOptions: {
        disabledDate: (now) => now > Date.now(),
      },
      filterWares: [],
      contentWidth: 0,
      softwares: [],
      issueStatus: [],
      levels: [],
      branchFroms: [],
      filterbranchFroms: [],
      branchTos: [],
      filterbranchTos: [],
      slos: [],
      cveDataFilters: {},
      changeScreen: true,
      issuePlanClosedTime: [],
      synchronizeTime: '',
      syncVulnerabilityLoading: false,
      communityList: [],
      communityConnectedState: 2, // 0 = notConnected, 1 = connected, 2 = checking
    };
  },
  watch: {
    projectInfo: {
      handler: function (nv, ov) {
        if (!nv?.projectName || ov?.projectName === nv.projectName) {
          return;
        }
        resetCveFormInline();
        this.versionList = [];
        this.repositories = [];
        this.maintenances = [];
        this.synchronizeTime = '';
        this.checkCommunity(nv.projectName);
      },
      deep: true,
      immediate: true,
    },
  },
  methods: {
    getSynchronizeTime() {
      const url = `/cve-repair/get-synchronize-time/${cveFormInline.value.community}`;
      apiClientInstant
        .post(`${vulnerabilityView}${url}`, {}, { disabledLoading: true })
        .then((res) => {
          if (res.code === 200) {
            this.synchronizeTime = res.result;
          } else {
            this.synchronizeTime = '';
          }
        });
    },
    syncVulnerabilityRefresh() {
      if (!cveFormInline.value.community) {
        this.$message.warning('未选择社区或此社区未接入漏洞看板！');
        return;
      }
      if (this.syncVulnerabilityLoading) return;
      this.syncVulnerabilityLoading = true;
      this.$notify({
        title: this.$t('cve.info'),
        message: this.$t('cve.SyncStarted'),
        position: 'top-right',
        type: 'info',
      });
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/save-cve-details/${cveFormInline.value.community}`,
        )
        .then((res) => {
          if (res.code === 200) {
            setTimeout(
              () => {
                this.syncVulnerabilityLoading = false;
                this.$notify({
                  title: this.$t('home.success'),
                  message: this.$t('cve.SyncCompletedMsg'),
                  position: 'top-right',
                  type: 'success',
                });
                this.getSynchronizeTime();
                this.refresh();
              },
              2 * 60 * 1000,
            );
          } else {
            this.$message.error(res.message);
          }
        })
        .catch((error) => {
          this.syncVulnerabilityLoading = false;
          this.$message.error(error.message);
        });
    },
    getRepositoryLabel() {
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/query-repository-type/${cveFormInline.value.community}`,
          {},
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.repositories = res.result.repositoryType.map((item) => ({
              label: item || '无标签',
              value: item,
            }));
          } else {
            this.$message.error(res.message);
          }
        })
        .catch(() => {
          this.repositories = [];
        });
    },
    getMaintenanceLabels() {
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/get-person-label`,
          {
            data: {
              organization: cveFormInline.value.community,
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.maintenances = res.result.data.map((item) => ({
              label: item,
              value: item,
            }));
          } else {
            this.$message.error(res.message);
          }
        })
        .catch(() => {
          this.maintenances = [];
        });
    },
    uploadLabel({ file }) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('organization', cveFormInline.value.community);
      apiClientInstant
        .post(`${vulnerabilityView}/excel/v1/cveRepair/upload`, {
          data: formData,
        })
        .then((res) => {
          if (res.code === 200) {
            this.$message.success({ message: res.message });
            this.getMaintenanceLabels();
          } else {
            this.$message.error(res.message);
          }
        });
    },
    getRepository() {
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-recognize/getRepositoryType`,
          {
            data: {
              organization: cveFormInline.value.community,
              name: this.filterWares,
              pageNum: this.repositoryPagination.currentPage,
              pageSize: this.repositoryPagination.pageSize,
              branchTo: this.filterbranchTos,
              branchFrom: this.filterbranchFroms,
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.repositoryList = res.result.data;
            this.repositoryPagination.total = res.result.size;
          } else {
            this.$message.error(res.message);
          }
        })
        .catch(() => {
          this.repositoryList = [];
        });
    },
    handleCheckAllChange(val, row) {
      const labels = val ? this.typeOptions : [];
      row.isIndeterminate = false;
      this.changeType(row, labels);
    },
    repoTypeChange(value, item) {
      const labels = JSON.parse(JSON.stringify(item.repositoryLabels));
      labels.includes(value)
        ? labels.splice(
            labels.findIndex((i) => i === value),
            1,
          )
        : labels.push(value);
      this.changeType(item, labels);
    },
    itemChange(row, type) {
      this.repoTypeChange(type, row);
    },
    changeType(item, labels) {
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/set-repository-type`,
          {
            data: {
              repositoryInfo: [{ repositoryName: item.repositoryName, labels }],
              organization: cveFormInline.value.community,
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            item.repositoryLabels = labels;
            this.isSelectAll();
          } else {
            this.$message.error(res.message);
          }
        });
    },
    isSelectAll() {
      let [everyCount, epolCount, opepkgCount] = [0, 0, 0];
      this.warehouseList.forEach((item) => {
        item.repositoryLabels.includes('Everything') && everyCount++;
        item.repositoryLabels.includes('EPOL') && epolCount++;
        item.repositoryLabels.includes('OPEPKG') && opepkgCount++;
      });
      this.everyAll = everyCount === this.warehouseList.length;
      this.opepkgAll = opepkgCount === this.warehouseList.length;
      this.epolAll = epolCount === this.warehouseList.length;
      this.everyIsIndeterminate =
        everyCount > 0 && everyCount < this.warehouseList.length;
      this.opepkgIsIndeterminate =
        opepkgCount > 0 && opepkgCount < this.warehouseList.length;
      this.epolIsIndeterminate =
        epolCount > 0 && epolCount < this.warehouseList.length;
    },
    getTabPlaneHeight() {
      this.height =
        document.querySelector('.cve-container').clientHeight -
        this.$refs.form.$el.clientHeight;
    },
    getVersion() {
      this.versionList = [];
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/get-branches/${cveFormInline.value.community}`,
          {},
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            if (
              Array.isArray(res.result.branchSet) &&
              res.result.branchSet.length
            ) {
              this.versionList = res.result.branchSet.map((item) => ({
                label: item,
                value: item,
              }));
            }
          } else {
            this.$message.error(res.message);
          }
        })
        .catch(() => {
          this.versionList = [];
        });
    },
    setCommunity(value) {
      cveFormInline.value.community = value;
      this.communityList = [{ label: value, value: value }];
      if (value) {
        this.init();
      }
    },
    init() {
      this.getVersion();
      this.getRepositoryLabel();
      this.getSynchronizeTime();
      this.getMaintenanceLabels();
    },
    checkCommunity(value) {
      if (value === cveFormInline.value.community) {
        return;
      }
      this.communityConnectedState = 2;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/check-is-cve/${value}`,
          {},
          { canCancel: true },
        )
        .then((res) => {
          if (res.code === 200 && res.result) {
            this.activeName = 'allView';
            this.communityConnectedState = 1;
            this.setCommunity(value);
          } else {
            this.communityConnectedState = 0;
            if (this.$route?.name === 'cve') {
              this.$message.warning('此社区未接入漏洞看板！');
            }
            cveFormInline.value.community = '';
          }
        })
        .catch(() => {
          this.communityConnectedState = 0;
        });
    },
    refresh() {
      cveFormInline.value.refresh = !cveFormInline.value.refresh;
    },
  },
  computed: {
    ...mapState(useAppStore, ['user', 'projectInfo']),
    projectKey() {
      return `${this.projectInfo?.projectName || ''}_${Date.now()}`;
    },
  },
  mounted() {
    this.contentWidth =
      document.querySelector('.cve-container').clientWidth - 40;
    this.getTabPlaneHeight();
  },
  created() {
    cveFormInline.value.community = '';
  },
  beforeCreate() {
    // 只在生产环境引入
    const env = import.meta.env.MODE;
    if (env === 'production') {
      window.hwa('trackPageView', 'P22029B36A75AD7', {
        appId: 'efd1d519912b4f16334e1d5f2b792884',
      });
    }
  },
};
</script>
<style scoped lang="less">
.container-header {
  .el-select {
    min-width: 200px;
  }
}

:deep(.el-form.topForm .el-form-item__label-wrap) {
  margin-left: 0 !important;
}
</style>
