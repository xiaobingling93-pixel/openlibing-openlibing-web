<template>
  <div class="sigTable-container">
    <div class="right-top">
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
        :tableData="sigData"
        :columns="sigTableColumns"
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
      v-if="showDialog"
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
          label-width="100px"
          :rules="sigRules"
          label-position="left"
          ref="sigForm"
        >
          <el-form-item :label="$t('common.userGroupManage')" prop="sigMemberRole">
            <el-select v-model="formInfo.sigMemberRole" clearable>
              <el-option label="maintainer" value="maintainer"></el-option>
              <el-option label="committer" value="committer"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('platformRelease.personnel')" prop="sigMemberId">
            <el-select
              v-model="formInfo.sigMemberId"
              transfer="true"
              filterable
              clearable
            >
              <el-option
                :label="exp.userName"
                :value="exp.userId"
                v-for="exp in expertList"
                :key="exp.userId"
              >
              </el-option>
            </el-select>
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
import { sigTableColumns } from '../columns';
import {
  getSigMembers,
  addSigMembers,
  updateSigMembers,
  deleteSigMembers,
} from '@/api/apiPlatformRelease';
import { getPlatformExpertList } from '../../updateComponents/columns.js';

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
  name: 'sigTable',
  props: {
    data: {
      type: Object,
      default: () => {
        return {}
      }
    },
    projectId: {
      type: String,
      default: ''
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false
    }
  },
  data () {
    return {
      pagination: defaultPagination(),
      sigData: [],
      sigTableColumns,
      showDialog: false,
      dialogType: '',
      dialogTitle: '',
      formInfo: {},
      sigRules: {
        sigMemberId: [{ required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }],
        sigMemberRole: [{ required: true, message: this.$t('common.pleaseSlect'), trigger: 'change' }]
      },
      dialogTitleList: {
        add: 'platformRelease.addSig',
        update: 'platformRelease.modifySig',
        delete: 'platformRelease.deletePrompt',
        batchDelete: 'platformRelease.deletePrompt'
      },
      selectedData: [],
      deleteInfo: {},
      expertList: []
    }
  },
  components: {
    PlatformTable,
    DeleteConfirmBox
  },
  mounted() {
    this.search()
  },
  watch: {
    data: {
      deep: true,
      handler: function() {
        this.search()
      }
    }
  },
  computed: {},
  created() {},
  methods: {
    async openDialog(type, info, subType) {
      this.dialogType = type
      this.dialogTitle = this.$t(this.dialogTitleList[type])
      if (type === 'delete' || type === 'batchDelete') {
        // 判断批量删除是否勾选数据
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
        if(!this.expertList.length) {
          this.expertList = await getPlatformExpertList(this.projectId)
        }
      }
      this.showDialog = true
    },
    cancel() {
      this.deleteInfo = {}
      this.showDialog = false
    },
    getSigList() {
      const { currentPage, pageSize } = this.pagination
      const param = {
        sigId: this.data.id,
        currentPage,
        pageSize
      }
      getSigMembers(
        {
          data: param
        }
      )
        .then(res => {
          if (res.code === 200) {
            const { totalNumber, sigMembers } = res.result
            this.pagination.total = totalNumber
            this.sigData = sigMembers
          } else {
            this.sigData = []
            this.$message.error(res.message)
          }
        })
        .catch(() => {
          this.sigData = []
          this.$message.error(error.response.data.message)
        })
    },
    sizeChange(val) {
      this.pagination.pageSize = val
      this.search()
    },
    currentPageChange(val) {
      this.pagination.currentPage = val
      this.getSigList()
    },
    selectionChange(val) {
      this.selectedData = val
    },
    search() {
      this.pagination.currentPage = 1
      this.getSigList()
    },
    saveInfo() {
      const dialogType = this.dialogType
      const data = {
        ...this.formInfo,
        sigId: this.data.id
      }
      this.$refs['sigForm'].validate(valid => {
        if (valid) {
          const funMap = {
            add: addSigMembers,
            update: updateSigMembers,
          }
          funMap[dialogType](
            {
              data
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
      deleteSigMembers(
        {
          params: {
            sigMemberId: ids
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
.sigTable-container .right-top{
  justify-content: flex-end !important;
}
</style>
