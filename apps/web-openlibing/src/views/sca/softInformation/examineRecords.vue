<template>
  <div v-loading="reloading" class="examine-records-content">
    <el-timeline v-if="activities.length">
      <el-timeline-item
        v-for="(activity, index) in activities"
        :key="index"
        :color="index === 0 ? '#0bbd87' : activity.color"
        :timestamp="activity.applyTime"
        placement="top"
      >
        <el-card>
          <p>{{ activity.applyUserName }} 提交于 {{ activity.applyTime }}</p>
          <h4>文件名： {{ activity.scanFile }}</h4>
          <h4>更新分析结果： {{ activity.clarifyType }}</h4>
          <h4 v-if="activity.clarifyConfirmType">
            确认类型： {{ activity.clarifyConfirmType }}
          </h4>
          <template v-if="activity.clarifySoft">
            <h4>开源软件： {{ activity.clarifySoft }}</h4>
            <h4>开源软件版本： {{ activity.clarifyEdition }}</h4>
          </template>
          <h4>审核状态： {{ reviewStatusMap[activity.reviewStatus] }}</h4>
          <h4 v-show="activity.reviewComments">
            审核意见： {{ activity.reviewComments }}
          </h4>
          <h4 v-show="activity.reviewStatus !== '20'">
            审核人： {{ activity.oldReviewUserName }}
          </h4>
          <h4 v-show="activity.reviewStatus === '20'">
            审核人： {{ activity.oldReviewUserName }}
            <span style="color: '#5170FF'">变更为 </span>
            {{ activity.reviewUserName }}
          </h4>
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
import util from '@/utils/UtilCompent';
import softWareCompent from '@/api/scaApi/softWareCompent';
import Empty from '@/components/Empty.vue';
import { xssFilter } from '@/utils/until.js';

export default {
  name: 'ExamineRecordCom',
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
    parent: {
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
      pagesConfig: {
        pageNo: 1,
        pageSize: 5,
        total: 0,
      },
      activities: [],
      reviewStatusMap: {
        // 审核状态映射
        '00': '未分析',
        10: '待审核',
        '-10': '未分析',
        30: '审核拒绝',
        40: '审核通过',
        20: '转审',
      },
    };
  },
  mounted() {
    this.initData();
  },
  methods: {
    xssFilter,
    initData() {
      let repoId = '';
      if (util.isEmptyValue(this.parent.chooseGitObject)) {
        repoId = this.parent.chooseScand && this.parent.chooseScand.repoId;
      } else {
        repoId =
          (this.parent.chooseGitObject && this.parent.chooseGitObject.repoId) ||
          '';
      }
      const params = {
        pageSize: this.pagesConfig.pageSize,
        pageNo: this.pagesConfig.pageNo,
        scanFile: this.checkObjInfor.fileName,
        repoId: repoId,
      };
      this.reloading = true;
      softWareCompent.checkExamineRecordList({ data: params }).then((res) => {
        this.activities = (res.data && res.data.list) || [];
        this.reloading = false;
        this.pagesConfig.total = (res.data && res.data.total) || 0;
      });
    },
    fetchData() {
      this.initData();
    },
  },
};
</script>

<style lang="less">
.examine-records-content {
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
.examine-records-content {
  height: 90%;
  .content-footer {
  }
  .no-data {
    text-align: center;
    margin-top: 50px;
  }
}
</style>
