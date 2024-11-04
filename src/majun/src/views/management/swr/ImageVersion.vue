<template>
  <div class="image-version">
        <!-- <el-row class="filter">
      <el-col :span="2">
        <el-button @click="batchDelete" size="small" type="primary"
        :disabled = "!(Array.isArray(imageData)&&imageData.length)">批量删除</el-button>
      </el-col>
      <el-col :span="22" style="text-align:right">
      </el-col>
    </el-row> -->
    <el-table
      :data="imageData"
      border
      @selectionChange="handleSelectionChange"
      ref="majunTable"
    >
      <!-- <el-table-column type="selection" width="55"> </el-table-column> -->
      <template slot="empty">
        <Empty />
      </template>
      <el-table-column
        v-for="item in tableConfig"
        :key="item.value"
        :label="item.label"
        :width="item.width"
      >
        <template slot-scope="{ row }">
          <template v-if="item['value'] === 'operation'">
            <el-button
              type="text"
              icon="el-icon-delete"
              class="buttonIcon"
            @click="deleteVerson(row)"></el-button>
          </template>
          <template v-else> {{ row[item['value']] || '--' }}</template>
        </template>
      </el-table-column>
    </el-table>
    <Dialog
      :showDialog="deleteVisible"
      width="400px"
      title="删除镜像版本"
      @cancelClick="cancelDelete"
      @close="cancelDelete"
      @confirmClick="confirmDelete"
    >
      <div
        style="display:flex;align-items:center;justify-content:center;margin:10px 0 30px;font-size:16px"
      >
        <img src="@/majun/src/assets/images/documentation/灯泡.png" alt="" />
        <span>是否确认删除？</span>
      </div>
    </Dialog>
  </div>
</template>

<script>
import { getImageVersion, deleteImageVersion } from '@/majun/src/api/swr'
import Dialog from '@/majun/src/views/helpCenter/Dialog'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  data () {
    return {
      form: {
        organization: 'all',
        imageName: '',
        organizationList: [{ label: '全部组织', value: 'all' }],
        pageSize: 8,
        pageNum: 1
      },
      total: 0,
      imageData: [],
      tableConfig: [
        {
          label: '镜像名称',
          value: 'name',
          width: 150
        },
        {
          label: '大小',
          value: 'size',
          width: 150
        },
        {
          label: '下载指令',
          value: 'path'
        },
        {
          label: '更新时间',
          value: 'updated'
        },
        {
          label: '操作',
          value: 'operation',
          width: 100
        }
      ],
      tebleSelected: [],
      currentImageVersion: {},
      deleteVisible: false
    }
  },
  components: {
    Dialog,
    Empty
  },
  methods: {
    handleSelectionChange (val) {
      this.tebleSelected = val
    },
    deleteVerson (row) {
      this.currentImageVersion = row
      this.deleteVisible = true
    },
    confirmDelete () {
      const {imageName, organization, projectName} = this.$route.query
      const data = {
        namespace: organization,
        repository: imageName,
        tag: this.currentImageVersion.tag,
        projectName
      }
      deleteImageVersion(data).then(res => {
        this.deleteVisible = false
        this.getImageVersion()
      })
    },
    cancelDelete () {
      this.deleteVisible = false
    },
    getImageVersion () {
      const {imageName, organization, projectName} = this.$route.query
      const data = {
        namespace: organization,
        repository: imageName,
        projectName
      }
      getImageVersion(data).then(({result}) => {
        this.imageData = result.map(item => ({
          name: this.$route.query.imageName,
          ...item
        })) || []
      }).catch(() => {
        this.$message({message: '获取失败', type: 'error'})
      })
    }
  },
  mounted () {
    this.getImageVersion()
  }
}
</script>

<style lang='less' scoped>
.image-version{
  padding: 0 20px;
  .filter{
    margin-bottom: 10px;
  }
}
.el-dialog__header {
      border-bottom: 2px solid #f1f1f1;
      padding: 16px !important;
      .el-dialog__title {
        font-size: 18px;
        font-weight: bold;
      }
    }
    .el-dialog__body {
      padding: 16px 24px 24px;
      .dialog-footer {
        text-align: center;
        margin-top: 20px;
      }
    }
</style>
