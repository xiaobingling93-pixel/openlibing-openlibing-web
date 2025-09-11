<template>
  <el-dialog
    v-if="showDialog"
    v-model="showDialog"
    :title="`${fieldDetail.itemName}-操作详情`"
    width="60%"
    class="releaseDialog"
    :close-on-click-modal="false"
    @close="showDialog = false"
  >
    <div class="historyListPart" v-if="logList && logList.length">
      <div class="historyItem" v-for="(item,itemIndex) in logList" :key="itemIndex">
        <div class="part1">
          <div class="list">
            <div class="item">
              <div class="itemLeft">{{ $t('platformRelease.operationRecords') }}</div>
              <div class="itemRight">
                <div style="white-space: pre-line"> {{ item.content }} </div>
              </div>
            </div>
          </div>
        </div>
        <div class="part2">
          <div class="item">
            <div class="img"><img src="@/assets/images/release/applicationTime.png" alt=""></div>
            <div class="txt1">{{ $t('platformRelease.OperationTime') }}：</div>
            <div class="txt2">{{ item.operatingTime }}</div>
          </div>
          <div class="item">
            <div class="img"><img src="@/assets/images/release/applicant.png" alt=""></div>
            <div class="txt1">{{ $t('platformRelease.operator') }}：</div>
            <div class="txt2">{{ item.operatorName }}</div>
          </div>
        </div>
      </div>
    </div>
    <div v-else>
      <Empty />
    </div>
  </el-dialog>
</template>

<script>
import { mapGetters } from "vuex";
import {
  getLtsReviewLogDetail,
} from '@/api/apiPlatformRelease';

export default {
  name: 'reviewLogDetailDialog',
  props: {},
  data () {
    return {
      showDialog: false,
      logList: [],
      fieldDetail: {}
    }
  },
  components: {},
  computed: {
    ...mapGetters(["getUser"]),
  },
  mounted () {},
  created () {},
  watch: {},
  methods: {
    openDialog(data) {
      this.fieldDetail = { ...data };
      this.showDialog = true;
      this.getLogList(data);
    },
    getLogList(data) {
      getLtsReviewLogDetail(
        {
          data: {
            reviewItemId: data.id
          }
        }
      ).then(res => {
        if(res.code === 200) {
          this.logList = res.result ? res.result.history : [];
        } else {
          this.$message.error(res.message);
        };
      })
    },
    cancel() {
      this.showDialog = false;
      this.fieldDetail = {};
    }
  }
}
</script>

<style lang="less">
@import '../../../updateComponents/common.less';
</style>
