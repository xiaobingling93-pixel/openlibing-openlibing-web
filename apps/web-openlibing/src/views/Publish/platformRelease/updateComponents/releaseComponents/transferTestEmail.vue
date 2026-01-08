<template>
  <div class="transferTestEmail-container">
    <el-dialog
      v-if="showDialog"
      v-model="showDialog"
      :title="
        emailType === 'transferTest'
          ? $t('platformRelease.SendTransferTestEmail')
          : $t('platformRelease.SendPublishingEmail')
      "
      width="1100px"
      class="dialog-common transferTestEmail"
      append-to-body
      :close-on-click-modal="false"
      @close="showDialog = false"
    >
      <el-form
        ref="form"
        :model="emailInfo"
        label-width="80px"
        label-position="top"
        class="form-common"
      >
        <el-form-item :label="$t('platformRelease.emailContent')" class="row">
          <div v-html="emailInfo.content" class="content"></div>
        </el-form-item>
        <el-form-item :label="$t('platformRelease.versionNum')" class="row">
          <div class="versionList">
            <div
              class="version"
              v-for="(version, index) in versions"
              :key="index"
            >
              {{ version }}
            </div>
          </div>
        </el-form-item>
        <el-form-item
          v-if="emailType === 'transferTest'"
          :label="$t('platformRelease.attachment')"
          class="row"
        >
          <span class="link" @click="downloadExcel">{{
            $t('platformRelease.downloadAttachment')
          }}</span>
        </el-form-item>
        <el-form-item
          :label="$t('platformRelease.recipient')"
          :required="true"
          class="row"
        >
          <div
            v-for="(item, index) in recipientList"
            :key="index"
            class="con-item"
          >
            <el-input v-model="item.url"></el-input>
            <el-icon
              style="
                color: #409eff;
                font-size: 18px;
                margin: 0 5px;
                cursor: pointer;
              "
            >
              <CirclePlus @click="addUrl(index, 'recipientList')" />
            </el-icon>
            <el-icon style="color: #f78686; font-size: 18px; cursor: pointer">
              <Remove
                @click="subUrl(index, 'recipientList')"
                v-if="recipientList.length > 1"
              />
            </el-icon>
          </div>
        </el-form-item>
        <el-form-item :label="$t('platformRelease.CcTo')" class="row">
          <div
            v-for="(item, index) in carBonCopyList"
            :key="index"
            class="con-item"
          >
            <el-input v-model="item.url"></el-input>
            <el-icon
              style="
                color: #409eff;
                font-size: 18px;
                margin: 0 5px;
                cursor: pointer;
              "
            >
              <CirclePlus @click="addUrl(index, 'carBonCopyList')" />
            </el-icon>
            <el-icon style="color: #f78686; font-size: 18px; cursor: pointer">
              <Remove
                @click="subUrl(index, 'carBonCopyList')"
                v-if="carBonCopyList.length > 1"
              />
            </el-icon>
          </div>
        </el-form-item>
        <el-form-item>
          <div class="con-item">
            <el-checkbox v-model="isRead"></el-checkbox>
            {{ $t('platformRelease.readAndAgree') }}
            <span class="canclick" @click="openDisclaimersDialog">{{
              $t('platformRelease.Disclaimers')
            }}</span>
          </div>
        </el-form-item>
      </el-form>
      <div class="dialog-btns">
        <el-button type="primary" @click="saveInfo">{{
          $t('platformRelease.confirm')
        }}</el-button>
        <el-button type="" class="cancel" @click="cancel">{{
          $t('platformRelease.cancel')
        }}</el-button>
      </div>
    </el-dialog>
    <emailDisclaimersDialog ref="disclaimersDialog" />
  </div>
</template>

<script>
import {
  platformReleaseGetTransferTestEmail,
  platformReleaseGetReleaseEmail,
  platformReleaseSendTransferTestEmail,
  platformReleaseSendReleaseEmail,
  platformReleaseExportAllCveAndBugfix,
} from '@/api/PlatformRelease/api';
import { exportFile } from '../columns';
import emailDisclaimersDialog from './emailDisclaimersDialog.vue';
import { xssFilter } from '@/utils/until.js';
import { CirclePlus, Remove } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

export default {
  name: 'transferTestEmail',
  props: {
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  watch: {},
  data() {
    return {
      showDialog: false,
      emailInfo: {
        content: '',
      },
      recipientList: [{ url: '' }],
      carBonCopyList: [{ url: '' }],
      reviewIds: '',
      versions: [],
      isRead: false,
      emailType: '',
    };
  },
  components: {
    emailDisclaimersDialog,
  },
  computed: {},
  mounted() {},
  methods: {
    getEmailInfo(type, reviewIds, versions) {
      this.emailType = type;
      this.isRead = false;
      this.reviewIds = reviewIds;
      this.versions = versions;
      const funMap = {
        transferTest: platformReleaseGetTransferTestEmail,
        release: platformReleaseGetReleaseEmail,
      };
      funMap[this.emailType]({
        params: {
          reviewId: reviewIds,
        },
      }).then((res) => {
        if (res && res.code === 200) {
          const { recipientList, carBonCopyList } = res.result;
          this.recipientList = this.formatArray(recipientList);
          this.carBonCopyList = this.formatArray(carBonCopyList);
          res.result.content = xssFilter(res.result?.content || '');
          this.emailInfo = res.result;
        }
      });
    },
    formatArray(arr) {
      let res = [];
      if (arr && arr.length) {
        res = arr.map((item) => {
          return {
            url: item,
          };
        });
      } else {
        res = [{ url: '' }];
      }
      return res;
    },
    addUrl(index, prop) {
      const tmp = { url: '' };
      this[prop].splice(index + 1, 0, tmp);
    },
    subUrl(index, prop) {
      this[prop].splice(index, 1);
    },
    saveInfo() {
      if (!this.isRead) {
        this.$message({
          type: 'error',
          message: this.$t('platformRelease.plzReadAndAgree'),
        });
        return;
      }
      const recipientList = this.getArray(this.recipientList);
      const carBonCopyList = this.getArray(this.carBonCopyList);
      if (!recipientList || !recipientList.length) {
        this.$message.error(this.$t('platformRelease.plzEnterEmail'));
        return;
      }
      const data = {
        id: this.emailInfo.id,
        reviewId: this.reviewIds,
        recipientList,
        carBonCopyList,
      };
      const headers = {};
      if (this.emailType === 'release') {
        headers['Sendreleaseemail-Header'] = '1';
      } else {
        headers['Sendtransfertestemail-Header'] = '1';
      }
      const funMap = {
        transferTest: platformReleaseSendTransferTestEmail,
        release: platformReleaseSendReleaseEmail,
      };
      funMap[this.emailType]({
        data,
        headers,
      }).then((res) => {
        if (res && res.code === 200) {
          this.$message.success(res.message);
          this.cancel();
        }
      });
    },
    cancel() {
      this.emailInfo = {};
      this.showDialog = false;
    },
    getArray(arr) {
      let res = [];
      arr.forEach((item) => {
        if (item.url) {
          res.push(item.url);
        }
      });
      return res;
    },
    downloadExcel() {
      ElMessageBox.confirm('是否确定导出cve&bugfix数据？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          const time = new Date().getTime();
          platformReleaseExportAllCveAndBugfix({
            params: {
              reviewId: this.reviewIds,
            },
            responseType: 'blob',
          }).then((res) => {
            if (res) {
              exportFile(res, `cve&bugfix报表_${time}.xlsx`);
            }
          });
        })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: '已取消',
          });
        });
    },
    openDisclaimersDialog() {
      this.$refs.disclaimersDialog.showDisclaimersDialog = true;
    },
  },
};
</script>
<style lang="less">
.dialog-common.transferTestEmail {
  .el-form-item {
    margin-bottom: 15px;
  }
  .content {
    background-color: #f7f8fc;
    border: 1px solid #e5e5e5;
    border-radius: 4px;
    color: #000000;
    padding: 10px 20px;
  }
  .link {
    cursor: pointer;
    color: #4971ff;
  }
  .con-item {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 10px;
    .el-input {
      width: 94%;
      margin-right: 10px;
    }
    i {
      font-size: 18px;
      cursor: pointer;
      color: #f78686;
      &.add {
        color: #4971ff;
        margin: 0 5px;
      }
    }
    .el-checkbox {
      margin-right: 10px;
    }
    .canclick {
      cursor: pointer;
      color: #4971ff;
    }
  }
}
</style>
