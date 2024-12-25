<template>
  <div class="transferTestEmail-container">
    <el-dialog
      v-if="showDialog"
      :visible.sync="showDialog"
      :title="
        emailType === 'transferTest' 
          ? $t('platformRelease.SendTransferTestEmail') 
            : $t('platformRelease.SendPublishingEmail')
      "
      width="1100px"
      custom-class="releaseDialog transferTestEmail"
      append-to-body
      :close-on-click-modal="false"
      @close="showDialog = false"
    >
      <el-form ref="form" :model="emailInfo" label-width="80px">
        <el-form-item :label="$t('platformRelease.emailContent')">
          <div v-html="xssFilter(emailInfo.content)" class="content"></div>
        </el-form-item>
        <el-form-item :label="$t('platformRelease.versionNum')">
          <div class="versionList">
            <div class="version" v-for="(version, index) in versions" :key="index">{{ version }}</div>
          </div>
        </el-form-item>
        <el-form-item v-if="emailType === 'transferTest'" :label="$t('platformRelease.attachment')">
          <span class="link" @click="downloadExcel">{{ $t('platformRelease.downloadAttachment') }}</span>
        </el-form-item>
        <el-form-item :label="$t('platformRelease.recipient')" :required="true">
          <div v-for="(item, index) in recipientList" :key="index" class="con-item">
            <el-input v-model="item.url"></el-input>
            <i
              class="el-icon-circle-plus-outline add"
              @click="addUrl(index, 'recipientList')"
            ></i>
            <i
              class="el-icon-remove-outline"
              @click="subUrl(index, 'recipientList')"
              v-if="recipientList.length > 1"
            ></i>
          </div>
        </el-form-item>
        <el-form-item :label="$t('platformRelease.CcTo')">
          <div v-for="(item, index) in carBonCopyList" :key="index" class="con-item">
            <el-input v-model="item.url"></el-input>
            <i
              class="el-icon-circle-plus-outline add"
              @click="addUrl(index, 'carBonCopyList')"
            ></i>
            <i
              class="el-icon-remove-outline"
              @click="subUrl(index, 'carBonCopyList')"
              v-if="carBonCopyList.length > 1"
            ></i>
          </div>
        </el-form-item>
        <el-form-item>
          <div class="con-item">
            <el-checkbox v-model="isRead"></el-checkbox>
            {{ $t('platformRelease.readAndAgree') }}
            <span class="canclick" @click="openDisclaimersDialog">{{ $t('platformRelease.Disclaimers') }}</span>
          </div>
        </el-form-item>
      </el-form>
      <div class="dialogBtns">
        <el-button type="primary" @click="saveInfo">{{
          $t('platformRelease.confirm')
        }}</el-button>
        <el-button type="" class="cancel" @click="cancel">{{
          $t('platformRelease.cancel')
        }}</el-button>
      </div>
    </el-dialog>
    <el-dialog
      v-if="showDisclaimersDialog"
      :visible.sync="showDisclaimersDialog"
      :title="$t('platformRelease.DisclaimerTitle')"
      width="900px"
      custom-class="releaseDialog transferTestEmail"
      append-to-body
      @close="showDisclaimersDialog = false"
    >
      <div class="DisclaimersContent">
        【Majun平台-发送转测邮件功能】是应客户的明确要求而向客户提供的功能特性（以下简称“该特性”），用作【openEuler社区update版本发布过程中发送转测邮件】的目的。该特性可以实现【生成和发送转测邮件】的功能，Majun平台不可能单方面开启或使用该特性，也不可能获取客户使用或维护该特性的任何有关信息。客户及其授权方在使用或维护该特性的过程中，应根据所适用的法律法规，给予相关用户、政府机构等第三方必要的通知，并获得和保留所有必要的同意、许可、授权。不得违反法律法规、用户协议、使用条款、隐私政策或声明等客户与第三方之间的有效协议（以下简称“协议”）及客户公开或向特定对象作出的声明（以下简称“声明”）而使用或维护该特性。基于客户承诺其将遵从法律法规且不会违反上述协议与声明使用和维护该特性，Majun平台向客户提供该特性。Majun平台不承担客户及其授权方在使用和维护该特性的过程中非因Majun平台的过错而造成的任何法律责任，包括但不限于：索赔、责任、义务、成本、费用、处罚、禁令及裁决等不利后果。若任何政府机构发布法律法规，或客户与第三方签订协议或客户作出声明，会实质性地影响该特性全部或部分的合法性或华为提供该特性的能力，Majun平台在法律许可的范围内保留单方面终止提供该特性且不承担任何法律责任的权利。
      </div>
    </el-dialog>
  </div>
</template>

<script>

import { mapGetters } from 'pinia'
import { getPlatformReleaseInfo } from '@/majun/src/api/home'
import { platformRelease } from '@/majun/src/api/apiConfig'
import axios from '@/majun/src/api/interceptor.ts'
import { exportFile } from '../columns'

const getUrls = {
  transferTest: '/publish/platformRelease/getTransferTestEmail',
  release: '/publish/platformRelease/getReleaseEmail',
}

const sendUrls = {
  transferTest: '/publish/platformRelease/sendTransferTestEmail',
  release: '/publish/platformRelease/sendReleaseEmail',
}

export default {
  name: 'transferTestEmail',
  props: {
    hasReleaseAuth: {
      type: Boolean,
      default: false
    }
  },
  watch: {},
  data () {
    return {
      showDialog: false,
      emailInfo: {
        content: ''
      },
      recipientList: [
        { url: '' }
      ],
      carBonCopyList: [
        { url: '' }
      ],
      reviewIds: '',
      versions: [],
      isRead: false,
      showDisclaimersDialog: false,
      emailType: ''
    }
  },
  components: {
  },
  computed: {
    ...mapGetters(['getUser'])
  },
  mounted () {

  },
  methods: {
    getEmailInfo (type, reviewIds, versions) {
      this.emailType = type
      this.isRead = false
      this.reviewIds = reviewIds
      this.versions = versions
      getPlatformReleaseInfo(getUrls[this.emailType], 'get', {}, {
        reviewId: reviewIds
      }).then(res => {
        if (res && res.code === 200) {
          const { recipientList, carBonCopyList } = res.result
          this.recipientList = this.formatArray(recipientList)
          this.carBonCopyList = this.formatArray(carBonCopyList)
          this.emailInfo = res.result
        } else {
          this.$message.error(res.message)
        }
      }).catch((err) => {
        this.$message.error(err.message)
      })
    },
    formatArray (arr) {
      let res = []
      if (arr && arr.length) {
        res = arr.map(item => {
          return {
            url: item
          }
        })
      } else {
        res = [
          { url: '' }
        ]
      }
      return res
    },
    addUrl (index, prop) {
      const tmp = { url: '' }
      this[prop].splice(index + 1, 0, tmp)
    },
    subUrl (index, prop) {
      this[prop].splice(index, 1)
    },
    saveInfo () {
      if (!this.isRead) {
        this.$message({
          type: 'error',
          message: this.$t('platformRelease.plzReadAndAgree')
        })
        return
      }
      const recipientList = this.getArray(this.recipientList)
      const carBonCopyList = this.getArray(this.carBonCopyList)
      if (!recipientList || !recipientList.length) {
        this.$message.error(this.$t('platformRelease.plzEnterEmail'))
        return
      }
      const data = {
        id: this.emailInfo.id,
        reviewId: this.reviewIds,
        recipientList,
        carBonCopyList
      }
      const headers = {}
      if(this.emailType === 'release') {
        headers['Sendreleaseemail-Header'] = '1'
      } else {
        headers['Sendtransfertestemail-Header'] = '1'
      }
      getPlatformReleaseInfo(
        sendUrls[this.emailType], 
        'post', 
        data, 
        {}, 
        false, 
        headers
      ).then(res => {
        if (res && res.code === 200) {
          this.$message.success(res.message)
          this.cancel()
        } else {
          this.$message.error(res.message)
        }
      }).catch((err) => {
        this.$message.error(err.message)
      })
    },
    cancel () {
      this.emailInfo = {}
      this.showDialog = false
    },
    getArray (arr) {
      let res = []
      arr.forEach(item => {
        if (item.url) {
          res.push(item.url)
        }
      })
      return res
    },
    downloadExcel () {
      const time = new Date().getTime()
      axios({
        url: `${platformRelease}/publish/export/exportAllCveAndBugfix`,
        method: 'post',
        responseType: 'blob',
        params: {
          reviewId: this.reviewIds
        }
      }).then(res => {
        if (res) {
          exportFile(res, `cve&bugfix报表_${time}.xlsx`)
        }
      })
    },
    openDisclaimersDialog () {
      this.showDisclaimersDialog = true
    }
  }
}
</script>
<style lang="less">
.releaseDialog.transferTestEmail {
  .el-form-item{
    margin-bottom: 15px;
  }
  .content{
    background-color: #F7F8FC;
    border: 1px solid #e5e5e5;
    border-radius: 4px;
    color: #000000;
    padding: 10px 20px;
  }
  .link{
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
    i{
      font-size: 18px;
      cursor: pointer;
      color: #f78686;
      &.add{
        color: #4971ff;
        margin: 0 5px;
      }
    }
    .el-checkbox{
      margin-right: 10px;
    }
    .canclick{
      cursor: pointer;
      color: #4971ff;
    }
  }
  .DisclaimersContent{
    padding-bottom: 40px;
    line-height: 30px;
    color: #000000;
    text-indent: 24px;
  }
}
</style>
