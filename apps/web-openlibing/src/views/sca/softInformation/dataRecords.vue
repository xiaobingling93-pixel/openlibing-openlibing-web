<template>
  <div v-loading="reloading" class="operate-records-content">
    <el-timeline v-if="activities.length">
      <el-timeline-item
        v-for="(activity, index) in activities"
        :key="index"
        :color="index === 0 ? '#0bbd87' : activity.color"
        :timestamp="activity.modified"
        placement="top"
      >
        <el-card>
          <p>{{ activity.userName }} 提交于 {{ activity.modified }}</p>
          <h4>更新分析结果： {{ activity.clarifyType }}</h4>
          <h4>更新分析说明：</h4>
          <div
            style="word-break: break-all"
            v-html="xssFilter(activity.clarifyRemark)"
          />
        </el-card>
      </el-timeline-item>
    </el-timeline>
    <Empty v-else />
    <div class="content-footer">
      <sca-pagination
        :hidden="pagesConfig.total < 5"
        v-model:page="pagesConfig.pageNo"
        v-model:limit="pagesConfig.pageSize"
        :total="pagesConfig.total"
        :page-sizes="[5, 10, 20]"
        @pagination="fetchData"
      />
    </div>
  </div>
</template>
<script>
import softWareCompent from '@/api/scaApi/softWareCompent';
import Empty from '@/components/Empty.vue';
import { xssFilter } from '@/utils/until.js';

export default {
  name: 'ShowOperateRecords',
  components: {
    Empty,
  },
  props: {
    checkObjInfor: {
      type: Object,
      require: true,
      default: () => {
        return {};
      },
    },
  },
  data() {
    return {
      reloading: false,
      activities: [],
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
    xssFilter,
    init() {
      const params = {
        issueId: this.checkObjInfor.issueId,
      };
      params.pageSize = this.pagesConfig.pageSize;
      params.pageNo = this.pagesConfig.pageNo;
      this.activities = [];
      this.reloading = true;
      softWareCompent.queryOperateRecords({ params }).then((res) => {
        this.activities = (res.data && res.data.list) || [];
        this.reloading = false;
        this.pagesConfig.total = (res.data && res.data.total) || 0;
      });
    },
    fetchData() {
      this.init();
    },
  },
};
</script>

<style lang="less">
.operate-records-content {
  .el-timeline {
    padding-left: 150px;
    margin: 5px 20px;
  }
  .el-timeline-item__timestamp {
    position: absolute;
    left: -150px;
    top: 0;
  }
}
</style>

<style lang="less" scoped>
.operate-records-content {
  height: 90%;
  overflow: auto;
  .content-footer {
    position: absolute;
    bottom: 15px;
    left: 20px;
  }
  .no-data {
    text-align: center;
    margin-top: 50px;
  }
}
</style>
