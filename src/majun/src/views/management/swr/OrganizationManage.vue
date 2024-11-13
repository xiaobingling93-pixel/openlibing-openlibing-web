<template>
  <div class="organization-manage">
    <div class="header">
      <div class="txt">组织管理</div>
      <el-button size="small" @click="createOrganization" type="primary"
        ><i class="el-icon-plus"></i> 创建组织</el-button
      >
    </div>
    <template v-if="!organizationList || !organizationList.length">
      <Empty />
    </template>
    <div class="organizationList" v-else>
      <organization-item
        :info="item"
        v-for="item in organizationList"
        @deleteOrganization="deleteOrganization"
        :key="item.id"
      />
    </div>
    <el-dialog
      title="创建组织"
      :visible.sync="visible"
      width="500px"
      :destroy-on-close="true"
      custom-class="backendDialog"
      @close="cancelCreate"
    >
      <div class="tips">
        <p>1. 组织名称，全局唯一。</p>
        <p>2. 当前租户最多可创建5个组织。</p>
        <p>3. 推荐您创建的每一个组织对应一个公司、下属部门或者个人用户。</p>
        <p style="margin-top: 20px">示例：</p>
        <p>1. 以公司、部门作为组织：cloud-hangzhou、cloud-develop</p>
        <p>2. 以个人作为组织：john</p>
        <div style="display:flex;align-items:center;margin:20px 0">
          <span style="flex-shrink:0;padding-right:20px">组织名称 </span
          ><el-input
            size="small"
            placeholder="请输入组织名称"
            v-model="organizationName"
          ></el-input>
        </div>
      </div>
      <div style='color:#ff0000ab;font-size:12px' v-if="organizationList.length===5">
        提示：当前租户创建社区数已满
      </div>
      <div class="dialogBtns">
        <el-button type="primary" @click="confirmCreate"
          >确认</el-button
        >
        <el-button type="info" @click="cancelCreate">取消</el-button>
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
  </div>
</template>

<script>
import {
  deleteOrganization,
  getOrganization,
  addOrganization
} from '@/majun/src/api/swr'
import Dialog from '@/majun/src/views/helpCenter/Dialog'
import OrganizationItem from './components/OrganizationItem.vue'
import Empty from '@/majun/src/components/Empty.vue'
export default {
  components: {
    OrganizationItem,
    Dialog,
    Empty
  },
  props: {
    projectName: {
      type: String
    }
  },
  data () {
    return {
      visible: false,
      deleteVisible: false,
      organizationName: '',
      organizationList: [],
      currentOrganization: ''
    }
  },
  mounted () {
    this.getOrganization()
  },
  methods: {
    getOrganization () {
      getOrganization({
        projectName: this.projectName
      }).then(({ result }) => {
        this.organizationList = result
      })
    },
    createOrganization () {
      this.visible = true
    },
    cancelCreate () {
      this.organizationName = ''
      this.visible = false
    },
    confirmCreate () {
      if (this.organizationName) {
        addOrganization({
          namespace: this.organizationName,
          projectName: this.projectName
        }).then(res => {
          if (res.code === 200) {
            this.organizationName = ''
            this.visible = false
            this.$message({
              message: this.$t('ruleConfigure.AddedSuccessfully'),
              type: 'success'
            })
            this.getOrganization()
          } else {
            this.$message({
              message: res.message,
              type: 'error'
            })
          }
        }).catch(() => {
          this.$message({
            message: '创建失败',
            type: 'error'
          })
        })
      } else {
        this.$message({
          message: '组织名为空',
          type: 'error'
        })
      }
    },
    confirmDelete () {
      deleteOrganization({
        namespace: this.currentOrganization.name,
        projectName: this.projectName
      }).then(res => {
        if (res.code === 200) {
          this.deleteVisible = false
          this.$message({
            message: this.$t('ruleConfigure.DeleteSuccessfully'),
            type: 'success'
          })
          this.getOrganization()
        } else {
          this.$message({
            message: res.message,
            type: 'error'
          }
          )
        }
      })
    },
    cancelDelete () {
      this.deleteVisible = false
    },
    deleteOrganization (item) {
      this.currentOrganization = item
      this.deleteVisible = true
    }
  }
}
</script>

<style lang="less" scoped>
.organization-manage {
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
    .txt{
      font-size: 16px;
      color: #191A36;
    }
  }
  .organizationList {
    display: flex;
    flex-wrap: wrap;
    padding: 0 20px;
  }
  .tips{
    p{
      color: #191A36;
      line-height: 24px;
    }
  }
}
</style>
