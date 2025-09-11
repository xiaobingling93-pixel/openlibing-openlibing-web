<template>
  <div class="multiarch-container">
    <div class="release-main">
      <div class="release-top">
        <div class="search">
          <el-input
            v-model="keyword"
            :placeholder="$t('platformRelease.keyword')"
            clearable
            @change="search"
            class="input"
          >
            <template #prefix>
              <el-icon><search /></el-icon>
            </template>
          </el-input>
          <div class="select">
            <span class="txt">{{ $t('platformRelease.ReviewTasks') }}</span>
            <el-select v-model="task" @change="search" clearable>
              <el-option
                v-for="option in taskList"
                :key="option.value"
                :label="$t(option.label)"
                :value="option.value"
              ></el-option>
            </el-select>
          </div>
        </div>
        <div class="btns">
          <el-button
            v-if="(canHandle('publish:manyframework'))"
            type="primary"
            @click="openDetailDialog('add')"
            >{{ $t('platformRelease.add') }}</el-button
          >
          <el-button
            v-if="(canHandle('publish:manyframework'))"
            @click="openDeleteDialog('items')"
            >{{ $t('platformRelease.deleteItems') }}</el-button
          >
        </div>
      </div>
      <div class="release-main">
        <platform-table
          :tableData="multiArchitectureData"
          :columns="multiArchitectureColumns"
          :pagination="pagination"
          :hasReleaseAuth="hasReleaseAuth"
          @sizeChange="sizeChange"
          @currentPageChange="currentPageChange"
          @selectionChange="selectionChange"
          @filter="filter"
          @handleEdit="
            val => {
              openDetailDialog('update', val)
            }
          "
          @handleDelete="
            val => {
              openDeleteDialog('item', val)
            }
          "
          @openMultiArchDetail="openMultiArchDetail"
          multiple
        />
      </div>
    </div>
    <el-dialog
      v-model="showDialog"
      v-if="showDialog"
      :title="dialogTitle"
      :width="dialogType === 'delete' ? '376px' : '75%'"
      class="releaseDialog"
      :close-on-click-modal="false"
      @close="showDialog = false"
    >
      <template v-if="dialogType === 'release'">
        <release-form
          :manyFrameworkReviewId="checkedItem.id"
          :isUpdate="isUpdate"
          :projectId="projectId"
          @cancel="cancel"
        />
      </template>
      <template v-if="dialogType === 'delete'">
        <delete-confirm-box 
          @confirm="confirmDelete"
          @cancel="cancel"
        />
      </template>
    </el-dialog>
    <multiArchReviewDetail
      ref="multiArchReviewDetail"
      :hasReleaseAuth="hasReleaseAuth"
    />
  </div>
</template>

<script>
const statusColors = {
  评审中: 'lightBlue',
  完成: 'lightGreen'
}
import {
  getMultiArchReviewList,
  deleteMultiArchReview
} from '@/api/apiPlatformRelease';
import releaseForm from './multiArchComponents/addForm.vue';
import platformTable from './platformTable';
import deleteConfirmBox from './deleteConfirmBox';
import multiArchReviewDetail from './multiArchComponents/multiArchReviewDetail/index.vue';
import {
  multiArchColumns
} from './multiArchComponents/columns.js';
import { Search } from '@element-plus/icons-vue';

const taskList = [
  { label: 'platformRelease.myReview', value: 'myTask' },
  { label: 'platformRelease.allReview', value: 'allTask' }
]

const dialogTitleList = {
  release: {
    add: 'platformRelease.releaseReviewAdd',
    update: 'platformRelease.releaseReviewUpdate'
  },
  delete: {
    items: 'platformRelease.deletePrompt',
    item: 'platformRelease.deletePrompt'
  }
}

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
  name: 'multiArchitecture',
  props: {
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
      keyword: '',
      task: 'myTask',
      taskList,
      dialogTitleList,
      dialogTitle: '',
      dialogType: '',
      multiArchitectureData: [],
      multiArchitectureColumns: multiArchColumns,
      showDialog: false,
      publishStatus: '',
      checkedItem: {},
      isUpdate: false
    }
  },
  components: {
    platformTable,
    releaseForm,
    deleteConfirmBox,
    multiArchReviewDetail
  },
  computed: {},
  mounted () {
    this.getMultiArchData()
  },
  created () {},
  unmounted () {},
  watch: {},
  methods: {
    getMultiArchData() {
      const { currentPage, pageSize } = this.pagination
      const data = {
        reviewName: this.keyword,
        mainReviewer: this.task === 'myTask' ? '我的评审单' : '',
        currentPage,
        pageSize,
        reviewStatus: this.publishStatus
      }
      getMultiArchReviewList(
        {
          data
        }
      ).then(res => {
        if(res.code === 200) {
          const { totalNumber, list } = res.result
          this.pagination.total = totalNumber
          this.multiArchitectureData = list.map(item => {
            item.statusColor = statusColors[item.reviewStatus] || ''
            return { ...item }
          })
        } else {
          this.multiArchitectureData = []
          this.pagination.total = 0
          this.$message.error(res.message)
        }
      }).catch(() => {
        this.multiArchitectureData = []
        this.pagination.total = 0
      })
    },
    search() {
      this.pagination.currentPage = 1
      this.getMultiArchData()
    },
    sizeChange (val) {
      this.pagination.currentPage = 1
      this.pagination.pageSize = val
      this.getMultiArchData()
    },
    currentPageChange (val) {
      this.pagination.currentPage = val
      this.getMultiArchData()
    },
    selectionChange (val) {
      this.selectedData = val
    },
    openDetailDialog(subType, rowInfo) {
      const type = 'release'
      this.showDialog = true
      this.dialogType = 'release'
      this.dialogTitle = this.$t(this.dialogTitleList[type][subType])
      this.checkedItem = rowInfo ? { ...rowInfo.data } : {}
      this.isUpdate = subType === 'update'
    },
    openDeleteDialog(type, rowInfo) {
      if(type === 'items' && !(this.selectedData && this.selectedData.length)) {
        this.$message.warning(this.$t('platformRelease.PleaseSelectData'))
        return
      }
      this.showDialog = true
      this.dialogType = 'delete'
      this.checkedItem = rowInfo ? { ...rowInfo.data } : {}
    },
    cancel(val) {
      this.showDialog = false
      this.checkedItem = {}
      if (val === 'refresh') {
        this.search()
      }
    },
    filter ({ name, data, label }) {
      if (label === 'reviewStatus') {
        this.publishStatus = (data && data.length) ? data[0].value : ''
        this.search()
      }
    },
    confirmDelete() {
      const ids = this.checkedItem.id ? this.checkedItem.id : this.selectedData.map(item => item.id).join(',')
      deleteMultiArchReview(
        {
          params: { ids }
        }
      ).then(res => {
        if(res.code == 200) {
          this.search()
          this.checkedItem = {}
          this.showDialog = false
          this.$message.success(this.$t('ruleConfigure.DeleteSuccessfully'))
        } else {
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.$message.error(error.message)
      })
    },
    openMultiArchDetail(row) {
      this.$refs.multiArchReviewDetail.openDrawer(row.data)
    }
  }
}
</script>
<style lang="less" scoped>
@import './common.less';
.multiarch-container{
  .release-main {
    width: 100%;
    .release-top {
      display: flex;
      justify-content: space-between;
      .search {
        width: auto;
        display: flex;
        .input {
          width: 272px;
          margin-right: 48px;
        }
        .select {
          .txt {
            font-size: 14px;
            color: @elFormItemLabelColor;
            margin-right: 8px;
          }
          .el-select {
            width: 125px;
          }
        }
      }
      .btns {
        .el-button {
          // padding: 12px 26px;
          padding: @elTableButtonPadding;
          font-size: @elButtonFontSize;
          border-radius: @elButtonBorderRadius;
          margin-left:12px;
        }
      }
    }
    .release-main {
      margin-top: 16px;
    }
  }
}
</style>
<style lang="less">
@import './common.less';
.multiarch-container{
  .el-input{
    .el-input__inner {
      height: @elFormItemHeight;
      line-height: @elFormItemHeight;
      border-radius: @elFormItemBorderRadius;
      color: @elFormColor;
    }
    .el-input__prefix{
      color:#191a35;
    }
    .el-input__icon {
      height: @elFormItemHeight;
      line-height: @elFormItemHeight;
    }
  }
  .el-select {
    .el-select__wrapper{
      min-height: 34px;
    }
  }
}
</style>
