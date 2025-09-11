<template>
  <div class="versionNum-container">
    <div class="right-top">
      <div class="search">
        <el-input
          v-model="keyword"
          :placeholder="$t('platformRelease.versionNumKeyword')"
          prefix-icon="el-icon-search"
          clearable
          @change="search"
        >
        </el-input>
      </div>
      <div class="btns">
        <el-button v-if="canHandle('publish:lts:config') && hasReleaseAuth" type="primary" @click="openDialog('add')">{{
          $t('platformRelease.add')
        }}</el-button>
        <el-button
          v-if="canHandle('publish:lts:config') && hasReleaseAuth"
          @click="openDialog('batchDelete', null, 'items')"
          >{{ $t('platformRelease.deleteItems') }}</el-button
        >
      </div>
    </div>
    <div class="right-main">
      <PlatformTable
        :tableData="versionNumData"
        :columns="versionNumTableColumns"
        :pagination="pagination"
        :hasReleaseAuth="hasReleaseAuth"
        @sizeChange="sizeChange"
        @currentPageChange="currentPageChange"
        @selectionChange="selectionChange"
        @handleEdit="
          val => {
            openDialog('update', val)
          }
        "
        @handleDelete="
          val => {
            openDialog('delete', val)
          }
        "
        multiple
      />
    </div>
    <el-dialog
      v-model="showDialog"
      :title="dialogTitle"
      :width="dialogType === 'delete' || dialogType === 'batchDelete' ? '380px' : '730px'"
      class="releaseDialog"
      :close-on-click-modal="false"
      @close="showDialog = false"
    >
      <template v-if="dialogType === 'delete' || dialogType === 'batchDelete'">
        <DeleteConfirmBox 
          @confirm="confirmDelete"
          @cancel="cancel"
        />
      </template>
      <template v-else>
        <el-form
          :model="formInfo"
          label-width="120px"
          :rules="versionNumRuleList"
          label-position="left"
          ref="ltsVersionNumForm"
        >
          <el-form-item :label="$t('platformRelease.versionNum')" prop="versionName">
            <el-input v-model="formInfo.versionName" :placeholder="$t('platformRelease.versionNum')"></el-input>
          </el-form-item>
        </el-form>
        <div class="dialogBtns">
          <el-button type="primary" @click="saveInfo">{{ $t('platformRelease.confirm') }}</el-button>
          <el-button type="" class="cancel" @click="cancel">{{ $t('platformRelease.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import PlatformTable from '@/views/Publish/platformRelease/updateComponents/platformTable.vue';
import DeleteConfirmBox from '@/views/Publish/platformRelease/updateComponents/deleteConfirmBox.vue';
import { versionNumTableColumns } from '../columns';
import {
  getLtsVersionList,
  addLtsVersion,
  updateLtsVersion,
  deleteLtsVersion,
} from '@/api/apiPlatformRelease';

function defaultPagination() {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}

export default {
  props: {
    hasReleaseAuth: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      pagination: defaultPagination(),
      versionNumData: [],
      keyword: '',
      versionNumTableColumns,
      showDialog: false,
      dialogType: '',
      dialogTitle: '',
      formInfo: {},
      versionNumRuleList: {
        versionName: [
          { required: true, message: '请输入版本号', trigger: 'blur' },
          { max: 50, message: '长度不超过50', trigger: 'blur' },
          { validator: this.validatePass, trigger: 'blur' }
        ]
      },
      dialogTitleList: {
        add: 'platformRelease.addVersionNum',
        update: 'platformRelease.updateVersionNum',
        delete: 'platformRelease.deletePrompt',
        batchDelete: 'platformRelease.deletePrompt'
      },
      selectedData: [],
      deleteInfo: {}
    }
  },
  components: {
    PlatformTable,
    DeleteConfirmBox
  },
  mounted() {
    this.getLtsVersionNumList()
  },
  watch: {},
  computed: {},
  created() {},
  methods: {
    validatePass(rule, value, callback) {
      if (value.trim() === '') {
        callback(new Error('版本号不能为空格'))
      } else {
        callback()
      }
    },
    openDialog(type, info, subType) {
      this.dialogType = type
      this.dialogTitle = this.$t(this.dialogTitleList[type])
      if (type === 'delete' || type === 'batchDelete') {
        if (subType === 'items' && !info && !this.selectedData.length) {
          this.$message.warning(this.$t('platformRelease.PleaseSelectData'))
          return
        }
        this.deleteInfo = info ? { ...info.data } : {}
      } else {
        this.formInfo = info
          ? {
              ...info.data
            }
          : {}
      }
      this.showDialog = true
    },
    cancel() {
      this.deleteInfo = {}
      this.showDialog = false
    },
    getLtsVersionNumList() {
      const { currentPage, pageSize } = this.pagination
      const data = {
        versionName: this.keyword || '',
        currentPage,
        pageSize
      }
      getLtsVersionList(
        {
          data
        }
      )
        .then(res => {
          if (res.code === 200) {
            let { totalNum, versions } = res.result
            if (versions && versions.length) {
              versions.forEach((item, index) => {
                item.index = index + 1
                item.canDelete = item.usedFlag === '0'
              })
            }
            this.pagination.total = totalNum || 0
            this.versionNumData = versions
          } else {
            this.versionNumData = []
            this.$message.error(res.message)
          }
        })
        .catch(() => {
          this.versionNumData = []
        })
    },
    sizeChange(val) {
      this.pagination.currentPage = 1
      this.pagination.pageSize = val
      this.getLtsVersionNumList()
    },
    currentPageChange(val) {
      this.pagination.currentPage = val
      this.getLtsVersionNumList()
    },
    selectionChange(val) {
      this.selectedData = val
    },
    search() {
      this.pagination.currentPage = 1
      this.getLtsVersionNumList()
    },
    saveInfo() {
      const dialogType = this.dialogType
      this.$refs.ltsVersionNumForm.validate(valid => {
        if (valid) {
          const funMap = {
            add: addLtsVersion,
            update: updateLtsVersion,
          }
          funMap[dialogType](
            {
              data: this.formInfo
            }
          ).then(res => {
            if (res.code === 200) {
              const msg =
                dialogType === 'add'
                  ? this.$t('ruleConfigure.AddedSuccessfully')
                  : this.$t('ruleConfigure.ModifiedSuccessfully')
              this.$message.success(msg)
              this.formInfo = {}
              this.showDialog = false
              this.search()
            } else {
              this.$message.error(res.message)
            }
          })
          .catch(error => {
            this.$message.error(error.response.data.message)
          })
        }
      })
    },
    confirmDelete() {
      let ids = ''
      if (JSON.stringify(this.deleteInfo) !== '{}') {
        ids = this.deleteInfo.id
      } else {
        ids = this.selectedData.map(item => item.id).join(',')
      }
      deleteLtsVersion(
        {
          params: {
            versionId: ids
          }
        }
      ).then(res => {
        if(res.code === 200) {
          this.search()
          this.$message.success(this.$t('ruleConfigure.DeleteSuccessfully'))
          this.deleteInfo = {}
          this.showDialog = false
        } else {
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.$message.error(error.response.data.message)
      })
    }
  }
}
</script>
<style lang="less" scoped>
@import '../../updateComponents/common.less';
.alignRight{
  /deep/.el-form-item__content{
    text-align: right;
  }
}
</style>
