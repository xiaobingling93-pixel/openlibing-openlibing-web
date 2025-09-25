<template>
  <div class="softwareRelation-container">
    <div class="right-top">
      <div class="search">
        <el-input
          v-model="software"
          :placeholder="$t('warehouse.enterWarehouseName')"
          clearable
          @change="search"
        >
          <template #prefix>
            <el-icon><search /></el-icon>
          </template>
        </el-input>
        <el-input
          v-model="sourceCode"
          :placeholder="$t('platformRelease.plsEnterSourcePackageName')"
          clearable
          @change="search"
        >
          <template #prefix>
            <el-icon><search /></el-icon>
          </template>
        </el-input>
      </div>
      <div class="btns">
        <el-button
          v-if="hasReleaseAuth"
          type="primary"
          @click="openDialog('add')"
          >{{ $t('platformRelease.add') }}</el-button
        >
        <el-button
          v-if="hasReleaseAuth"
          @click="openDialog('delete', 'items')"
          >{{ $t('platformRelease.deleteItems') }}</el-button
        >
      </div>
    </div>
    <div class="right-main">
      <PlatformTable
        :tableData="softwareData"
        :columns="tableColumns"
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
      :width="dialogType === 'delete' ? '380px' : '730px'"
      class="releaseDialog"
      :close-on-click-modal="false"
      @close="showDialog = false"
    >
      <template v-if="dialogType === 'delete'">
        <DeleteConfirmBox 
          @confirm="handleDelete"
          @cancel="cancel"
        />
      </template>
      <template v-else>
        <el-form
          :model="formInfo"
          label-width="120px"
          :rules="softwareRuleList"
          label-position="left"
          ref="softwareForm"
        >
          
          <el-form-item
            :label="$t('warehouse.WarehouseName')"
            prop="software"
          >
            <el-input
              v-model="formInfo.software"
              :placeholder="$t('warehouse.enterWarehouseName')"
            ></el-input>
          </el-form-item>
          <el-form-item
            :label="$t('platformRelease.sourcePackageName')"
            prop="sourceCode"
          >
            <el-input
              v-model="formInfo.sourceCode"
              :placeholder="$t('platformRelease.plsEnterSourcePackageName')"
            ></el-input>
          </el-form-item>
          <el-form-item
            :label="$t('platformRelease.specName')"
            prop="specName"
          >
            <el-input
              v-model="formInfo.specName"
              :placeholder="$t('platformRelease.plsEnterSpecName')"
            ></el-input>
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
      </template>
    </el-dialog>
  </div>
</template>

<script>
import PlatformTable from '../platformTable'
import DeleteConfirmBox from '../deleteConfirmBox'
import { softwareRelationColumns } from '../columns'
import {
  getSoftwareRelationModule,
  addSoftwareRelationModule,
  updateSoftwareRelationModule,
  deleteSoftwareRelationModule,
} from '@/api/PlatformRelease/api'
import { Search } from '@element-plus/icons-vue'
function defaultPagination () {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}
export default {
  name: 'softwareRelation',
  props: {
    hasReleaseAuth: {
      type: Boolean,
      default: false
    }

  },
  data () {
    return {
      pagination: defaultPagination(),
      softwareData: [],
      software: '',
      sourceCode: '',
      tableColumns: softwareRelationColumns,
      showDialog: false,
      dialogType: '',
      dialogTitle: '',
      formInfo: {},
      softwareRuleList: {
        software: [
          { required: true, message: this.$t('platformRelease.required'), trigger: 'blur' }
        ],
      },
      dialogTitleList: {
        add: 'platformRelease.add',
        update: 'platformRelease.modify',
        delete: 'platformRelease.deletePrompt'
      },
      selectedData: [],
      deleteInfo: {}
    }
  },
  components: {
    PlatformTable,
    DeleteConfirmBox
  },
  mounted () {
    this.getDataList()
  },
  watch: {
  },
  computed: {},
  created () {},
  methods: {
    openDialog (type, info) {
      this.dialogType = type
      this.dialogTitle = this.$t(this.dialogTitleList[type])
      if (type === 'delete') {
        // 删除弹出框，判断批量删除是否勾选数据
        if (info === 'items' && !this.selectedData.length) {
          this.$message.warning('请选择需删除的数据！')
          return
        }
        this.deleteInfo = info ? { ...info.data } : {}
      } else {
        this.formInfo = info ? {
          ...info.data,
        } : {}
      }
      this.showDialog = true
    },
    cancel () {
      this.deleteInfo = {}
      this.showDialog = false
    },
    getDataList () {
      const { currentPage, pageSize } = this.pagination
      const param = {
        currentPage: currentPage,
        pageSize,
        software: this.software,
        sourceCode: this.sourceCode
      }
      getSoftwareRelationModule(
        {
          data: param
        }
      ).then(res => {
        if (res.code === 200) {
          let { totalNumber, list } = res.result
          this.pagination.total = totalNumber
          this.softwareData = list
        } else {
          this.softwareData = []
          this.$message.error(res.message)
        }
      }).catch(() => {
        this.softwareData = []
      })
    },
    sizeChange (val) {
      this.pagination.pageSize = val
      this.search()
    },
    currentPageChange (val) {
      this.pagination.currentPage = val
      this.getDataList()
    },
    selectionChange (val) {
      this.selectedData = val
    },
    search () {
      this.pagination.currentPage = 1
      this.getDataList()
    },
    handleDelete() {
      let ids = ''
      if (JSON.stringify(this.deleteInfo) !== '{}') {
        // 单条数据删除
       ids = this.deleteInfo.id
      } else {
        // 批量删除
        ids = this.selectedData.map(item => item.id).join(',')
      }
      deleteSoftwareRelationModule(
        {
          params: { ids }
        }
      ).then(res => {
        if (res.code === 200) {
          this.$message.success(this.$t('ruleConfigure.DeleteSuccessfully'))
          this.deleteInfo = {}
          this.search()
        } else {
          this.$message.error(res.message)
        }
        this.showDialog = false
      }).catch(error => {
        this.$message.error(error.message)
      })
    },
    saveInfo () {
      const dialogType = this.dialogType
      const funMap = {
        add: addSoftwareRelationModule,
        update: updateSoftwareRelationModule
      }
      this.$refs['softwareForm'].validate(valid => {
        if (valid) {
          const data = { ...this.formInfo }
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
              this.search()
            } else {
              this.$message.error(res.message)
            }
            this.showDialog = false
          }).catch(error => {
            this.$message.error(error.message)
          })
        }
      })
    }
  }
}
</script>
<style lang="less" scoped>
@import '../common.less';
.softwareRelation-container {
  .right-top {
    .search {
      width: auto !important;
      display: flex;
      align-items: center;
      .el-input{
        width: 272px;
        margin-right: 20px;
      }
    }
  }
}
</style>
