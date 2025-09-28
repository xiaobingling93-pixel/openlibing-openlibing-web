<template>
  <div class="vulner-list-content">
    <div class="title">
      <div class="icons">
        <span class="black" />
        <span class="blue" />
      </div>
      {{ label }}
    </div>
    <el-table
      :data="tableData"
      height="auto"
      style="width: 100%"
      :header-row-style="{
        border: '1px solid #E2E3E8',
      }"
      :header-cell-style="{
        background: '#F0F3F7',
        height: '48px',
        fontWeight: 'bold',
        color: '#000000',
        border: 'none',
      }"
      :row-style="{
        height: '48px',
      }"
      :cell-style="{
        color: '#000000',
        fontSize: '14px',
        borderColor: '#EEF0F1',
      }"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column
        v-for="item in columns"
        :key="item.prop"
        :prop="item.prop"
        :min-width="item.minWidth"
        show-overflow-tooltip
      >
        <template #header>
          <div class="header-cell">
            <span>{{ item.label }}</span>
            <el-tooltip v-if="item.tip" effect="light" placement="bottom">
              <template #content>
                <div style="line-height: 20px">
                  <div v-for="(tip, index) in item.tip" :key="index">{{ tip }}</div>
                  <div v-if="item.prop === 'approveStatus'">
                    当前准入规则为openEuler社区许可证表清单，具体清单请
                    <span style="color: #4971ff; cursor: pointer" @click="jumpToUrl">点击</span>
                  </div>
                </div>
              </template>
              <el-icon class="el-icon-question" style="color: #9199ab; margin-left: 5px">
                <question-filled />
              </el-icon>
            </el-tooltip>
          </div>
        </template>
        <template #default="scope">
          <span v-if="item.prop === 'severity'">{{ switchVulner(scope.row[item.prop]) }}</span>
          <span v-else-if="item.prop === 'reported'">{{ switchTime(scope.row[item.prop]) }}</span>
          <span v-else :class="{ red: item.hasColor && scope.row[item.prop] === 'yes' }">{{
            scope.row[item.prop] || '--'
          }}</span>
        </template>
      </el-table-column>
    </el-table>
    <sca-pagination
      :hidden="pagesConfig.total < pagesConfig.pageSize"
      v-model:page="pagesConfig.pageNo"
      v-model:limit="pagesConfig.pageSize"
      :total="pagesConfig.total"
      @pagination="fetchData"
    />
  </div>
</template>
<script>
import util from '@/utils/UtilCompent';
import Empty from '@/components/Empty.vue';
import { COMPLIANCE_URL } from '@/assets/js/config.json';
import { goToNotice } from '@/utils/until.js';

export default {
  name: 'VulnerListCompent',
  components: {
    Empty,
  },
  props: {
    vulnerLists: {
      type: Array,
      require: true,
      default: () => {
        return [];
      },
    },
    columns: {
      type: Array,
      require: true,
      default: () => {
        return [];
      },
    },
    label: {
      type: String,
      default: '',
    },
    maxSize: {
      type: Number,
      default: 10,
    },
  },
  data() {
    return {
      tableData: [],
      pagesConfig: {
        pageNo: 1,
        pageSize: 5,
        total: 0,
      },
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    switchVulner(val) {
      const VulnerLevelList = {
        CRITICAL: '致命',
        HIGH: '高',
        MODERATE: '中',
        MEDIUM: '中',
        LOW: '低',
        UNKNOWN: '未知',
      };
      return VulnerLevelList[val] || '--';
    },
    switchTime(val) {
      return !val ? '--' : util.formatDate(val, 'time');
    },
    init() {
      this.pagesConfig.pageSize = this.maxSize;
      this.pagesConfig.total = this.vulnerLists.length;
      if (!util.isEmptyValue(this.vulnerLists)) {
        this.fetchData();
      }
    },
    // 前台分页
    fetchData(pages) {
      const pageNo = (pages && pages.page) || 1;
      const pageSize = (pages && pages.limit) || this.maxSize;
      this.tableData = this.vulnerLists.slice((pageNo - 1) * pageSize, pageNo * pageSize);
    },
    jumpToUrl() {
      goToNotice(COMPLIANCE_URL);
    },
  },
};
</script>

<style lang="less" scoped>
.header-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.vulner-list-content {
  .title {
    font-size: 14px;
    font-weight: bold;
    color: #191a35;
    margin-bottom: 16px;
    .icons {
      display: inline-block;
      span {
        display: inline-block;
        height: 10px;
        width: 10px;
        border-radius: 50%;
        &.blue {
          background-color: #bbcaff;
          margin-left: -4px;
        }
        &.black {
          background-color: #4971ff;
        }
      }
    }
  }
  &:deep .cell .red {
    color: #f06077;
  }
}
</style>
