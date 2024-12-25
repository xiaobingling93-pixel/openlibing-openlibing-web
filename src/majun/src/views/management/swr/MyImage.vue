<template>
  <div class="my-image">
    <div class="header">
      <el-form
        class="container-header center"
        label-width="auto"
        :model="form"
      >
        <el-form-item label="组织">
          <el-select v-model="form.organization" @change="filterImage" clearable>
            <el-option
              v-for="item in form.organizationList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="镜像名称">
          <el-input
            placeholder="请输入镜像名称"
            v-model="form.imageName"
            clearable
            @change="filterImage"
          >
            <i slot="suffix" class="el-input__icon el-icon-search"></i>
          </el-input>
        </el-form-item>
      </el-form>
      <div class="btns">
        <!-- <el-button @click="batchDelete" :disabled = "!(Array.isArray(imageData)&&imageData.length)" type="primary" size="small">批量删除</el-button> -->
        <el-button @click="uploadImage" type="primary"
          >镜像上传</el-button
        >
      </div>
    </div>
    <div class="cl-table">
      <el-table
        :data="imageData"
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
            <!-- <template v-if="item['value'] === 'namespace'">
              <el-button type="text" @click="viewDetails(row)">
                {{ row[item.value] || '--' }}</el-button
              >
            </template>
            <template v-else-if="item.value === 'updated_at'">{{
              row[item.value] || '--'
            }}</template> -->
            <template v-if="item.value === 'edit'"
              ><el-button @click="viewDetails(row)" type="text">详情</el-button>
              <el-button @click="deleteImage(row)" type="text">删除</el-button>
            </template>
            <template v-else>{{ row[item.value] || "--" }}</template>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="cl-pagination">
      <el-pagination
        @size-change="sizeChange"
        @current-change="pageChange"
        :current-page="form.pageNum"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="form.pageSize"
        layout="total , prev, pager,sizes, next , jumper"
        :total="total"
        background
      ></el-pagination>
    </div>
    <el-dialog
      title="镜像上传"
      :visible.sync="uploadVisible"
      width="60%"
      :destroy-on-close="true"
      custom-class="backendDialog"
      @close="cancelUpload"
    >
      <div class="upload-dialog">
        <image-guide :projectName="projectName" />
      </div>
    </el-dialog>
    <Dialog
      key="recycleDialog"
      :showDialog="deleteVisible"
      width="400px"
      title="删除提示"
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
    <!-- <majun-dialog
        title="删除镜像"
        :visible="deleteVisible"
        width="500px"
        :destroy-on-close="true"
        @close="cancelDelete">
        <div>确定删除所选镜像</div>
        <div><el-button type="primary" size="medium" @click="confirmDelete">确认</el-button>
        <el-button size="medium" @click="cancelDelete">取消</el-button>
        </div>
        </majun-dialog> -->
  </div>
</template>

<script>
import { getImageData, getCommunityList, deleteImage } from '@/majun/src/api/swr'
import ImageGuide from './ImageGuide.vue'
import Dialog from '@/majun/src/views/helpCenter/Dialog'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  components: {
    Dialog,
    ImageGuide,
    Empty
  },
  props: {
    projectName: {
      type: String
    }
  },
  data () {
    return {
      form: {
        organization: '',
        imageName: '',
        organizationList: [{ label: '全部组织', value: '' }],
        pageSize: 10,
        pageNum: 1
      },
      uploadDialogForm: {
        organization: '',
        organizationList: []
      },
      total: 0,
      imageData: [],
      tableConfig: [
        {
          label: '镜像名称',
          value: 'name'
        },
        {
          label: '所属组织',
          value: 'namespace'
        },
        {
          label: '版本数',
          value: 'num_images'
        },
        {
          label: '更新时间',
          value: 'updated_at'
        },
        {
          label: '操作',
          value: 'edit',
          width: '150'
        }
      ],
      tebleSelected: [],
      uploadVisible: false,
      deleteVisible: false,
      currenImage: {}
    }
  },
  methods: {
    viewDetails (row) {
      this.$router.push({
        path: '/management/swr/detail',
        query: {
          page: 'imageDetail',
          imageName: row.name,
          organization: row.namespace,
          projectName: this.projectName
        }
      })
    },
    handleSelectionChange (val) {
      this.tebleSelected = val
    },
    // 删除
    deleteImage (row) {
      this.deleteVisible = true
      this.currenImage = row
    },
    confirmDelete () {
      deleteImage({
        namespace: this.currenImage.namespace,
        repository: this.currenImage.name,
        projectName: this.projectName
      }).then(res => {
        this.deleteVisible = false
      })
    },
    cancelDelete () {
      this.deleteVisible = false
    },
    filterImage () {
      this.form.pageNum = 1
      this.getImageData()
    },
    getImageData () {
      const data = {
        pageSize: this.form.pageSize,
        pageNum: this.form.pageNum - 1,
        namespace: this.form.organization,
        repository: this.form.imageName,
        projectName: this.projectName
      }
      getImageData(data).then(({ result }) => {
        this.imageData = result || []
        this.total = (Array.isArray(result) && result[0] && result[0]['total_range']) || 0
      })
    },
    getCommunityList () {
      getCommunityList({ namespace: '', projectName: this.projectName }).then(
        res => {
          this.form.organizationList = [
            ...this.form.organizationList,
            ...(res.result || []).map(item => ({
              label: item.name,
              value: item.name
            }))
          ]
        }
      )
    },
    sizeChange (size) {
      this.form.pageSize = size
      this.form.pageNum = 1
      this.getImageData()
    },
    pageChange (page) {
      this.form.pageNum = page
      this.getImageData()
    },
    // 上传
    uploadImage () {
      this.uploadVisible = true
    },
    cancelUpload () {
      this.uploadVisible = false
    }
  },

  mounted () {
    this.getCommunityList()
    this.getImageData()
  },
  watch: {
  }
}
</script>

<style lang="less" scoped>
.my-image {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  height: 100%;
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #CFD5E3;
  }
  .cl-pagination {
    padding: 0 20px;
    margin-top: 30px;
    text-align: right;
  }
}
</style>
