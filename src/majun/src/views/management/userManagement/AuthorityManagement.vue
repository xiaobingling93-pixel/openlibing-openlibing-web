<template>
  <div class="authorrity-management">
    <div class="header">
      <div class="txt">{{ $t('management.menuManagement') }}</div>
      <el-button
        size="small"
        type="primary"
        @click="addRow()"
        ><i class="el-icon-plus"></i> {{ $t('CVETable.add') }} </el-button
      >
    </div>
    <div class="cl-table">
      <el-table
        :data="authManageData"
        border
        row-key="id"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      >
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column prop="menuName" :label="$t('platformRelease.name')" width="320">
          <template slot-scope="{ row }">
            <img
              src="@/majun/src/assets/images/management/frontIcon.png" alt=""
              v-if="row.menuName === '前台界面'"
            >
            <img
              src="@/majun/src/assets/images/management/backendIcon.png" alt=""
              style="margin-right: 10px"
              v-if="row.menuName === '后台配置'"
            >
            <div class="thImg" v-if="row.menuName === '通用配置'">
              <i class="iconfont icon-a-tongyongpeizhi2"></i>
            </div>
            {{ row.menuName }}
          </template>
        </el-table-column>
        <el-table-column prop="number" :label="$t('management.sort')"> </el-table-column>
        <el-table-column prop="identification" :label="$t('management.identification')" width="300"> </el-table-column>
        <el-table-column prop="mark" :label="$t('cve.type')" width="100px">
          <template slot-scope="{ row }">
            <img v-if="row.mark === 0" src="@/majun/src/assets/images/菜单.png" alt="" />
            <img v-if="row.mark === 1" src="@/majun/src/assets/images/按钮.png" alt="" />
            {{ row.mark === 0 ? $t('common.menu') : $t('management.button') }}
          </template>
        </el-table-column>
        <el-table-column prop="url" :label="$t('management.AssociatedUrl')" minWidth="300" class-name="urlList">
          <template slot-scope="{ row }">
            <template v-if="Array.isArray(row.url) && row.url.length">
              <p v-for="(item, index) in row.url" :key="index">
                {{ item }}
              </p>
            </template>
            <template v-else>
              --
            </template>
          </template>
        </el-table-column>
        <el-table-column :label="$t('platformRelease.operation')" width="150px">
          <template slot-scope="scope">
            <el-button
              type="text"
              class="buttonIcon"
              @click="addRow(scope.row)"
            >
              <i class="iconfont icon-xinzeng"></i>
            </el-button>
            <el-button
              type="text"
              class="buttonIcon"
              :disabled="isDisabled(scope.row)"
              @click="updateRow(scope.row)"
            >
              <i class="iconfont icon-bianji1-copy"></i>
            </el-button>
            <el-button
              type="text"
              class="buttonIcon"
              :disabled="isDisabled(scope.row)"
              @click="deleteRow(scope.row)"
            >
              <i class="iconfont icon-shanchu"></i>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="majun-dialog">
      <el-dialog
        v-if="dialogVisible"
        :visible.sync="dialogVisible"
        @close="closeForm"
        :title="dialogInfo.operationType === 'add' ? $t('CVETable.add') : $t('platformRelease.modify')"
        width="40%"
        :close-on-click-modal="false"
        custom-class="backendDialog"
      >
        <el-form
          class="form"
          :model="dialogInfo"
          label-width="auto"
          label-position="left"
          :rules="rules"
          ref="el-form"
        >
          <el-form-item :label="$t('management.PreviousMenu')">
            <!-- <el-input
              size="small"
              v-model="dialogInfo.pName"
              disabled
            ></el-input> -->
            <treeselect
              v-model="dialogInfo.pId"
              :options="menuOptions()"
              :placeholder="$t('management.plzSelectPreviousMenu')"
              :normalizer="normalizer"
              :show-count="true"
              class="treeselect-main"
            />
          </el-form-item>
          <el-form-item :label="$t('platformRelease.name')" prop="name">
            <el-input
              v-model="dialogInfo.name"
              :placeholder="$t('daily.plzIptUser')"
            >
            </el-input>
          </el-form-item>
          <el-form-item :label="$t('management.identification')" prop="describe">
            <el-input
              v-model="dialogInfo.describe"
              :placeholder="$t('management.plzEnterPermissionIdentifier')"
              :disabled="dialogInfo.describe === 'general_config'"
            >
            </el-input>
          </el-form-item>
          <el-form-item :label="$t('management.AssociatedUrl')">
            <div v-for="(item, index) in urlList" :key="index" class="con-item">
              <el-input
                size="small"
                v-model="item.url"
                :placeholder="$t('management.plzEnterAssociatedUrl')"
              >
              </el-input>
              <i
                class="el-icon-circle-plus-outline"
                style="color: #409eff; font-size: 18px; margin: 0 5px; cursor: pointer"
                @click="addUrl(index)"
              ></i>
              <i
                class="el-icon-remove-outline"
                style="color: #f78686; font-size: 18px; cursor: pointer"
                @click="subUrl(index)"
                v-if="urlList.length > 1"
              ></i>
            </div>
          </el-form-item>
          <el-form-item :label="$t('cve.type')" prop="type">
            <el-radio
              v-model="dialogInfo.type"
              v-for="item in dialogInfo.typeList"
              :key="item.value"
              :label="item.value"
              >{{ $t(item.label) }}</el-radio
            >
          </el-form-item>
          <el-form-item :label="$t('platformRelease.number')" prop="num">
            <el-input-number
              v-model="dialogInfo.num"
              :min="0"
              controls-position="right"
              :placeholder="$t('management.plzEnterNumber')"
            ></el-input-number>
          </el-form-item>
        </el-form>
        <div class="dialogBtns">
          <el-button type="primary" @click="submit"
            >{{ $t('platformRelease.confirm') }}</el-button
          >
          <el-button type="info" @click="closeForm">{{ $t('feedBack.cancel') }}</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>
<script>
import {
  getOpretionPermission,
  addOpretionPermission,
  updateOpretionPermission,
  deleteOpretionPermission
} from '@/majun/src/api/home'
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import Empty from '@/majun/src/components/Empty.vue'

const initUrl = [{ url: '' }]

export default {
  components: { Treeselect, Empty },
  data () {
    return {
      dialogVisible: false,
      dialogInfo: {
        operationType: 'add',
        pName: '',
        pId: '0',
        type: '',
        typeList: [
          {
            label: 'common.menu',
            value: 0
          },
          {
            label: 'management.button',
            value: 1
          }
        ],
        name: '',
        describe: '',
        url: ''
      },
      authManageData: [],
      rules: {
        name: [{ required: true, message: this.$t('daily.plzIptUser'), trigger: 'blur' }],
        num: [{ required: true, message: this.$t('management.plzEnterNumber'), trigger: 'blur' }],
        describe: [{ required: true, message: this.$t('management.plzEnterIdentification'), trigger: 'blur' }],
        type: [{ required: true, message: this.$t('management.plzSelectType'), trigger: 'change' }]
      },
      urlList: initUrl
    }
  },
  methods: {
    isDisabled (row) {
      const identification = row.identification
      return row.parentId === '0' &&
      (
        identification === 'homepage_config' ||
        identification === 'background_config' ||
        identification === 'general_config'
      )
    },
    menuOptions () {
      const menus = []
      const menu = { id: '0', menuName: '主类目', children: [] }
      menu.children = this.authManageData
      menus.push(menu)
      return menus
    },
    normalizer (node) {
      if (node.children && !node.children.length) {
        delete node.children
      }
      return {
        id: node.id,
        label: node.menuName,
        children: node.children
      }
    },
    getParentId (list, id) {
      if (!list || !list.length) return
      for (let i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          return [list[i]]
        }
        if (list[i].children !== null) {
          let node = this.getParentId(list[i].children, id)
          if (node !== undefined) {
            return node.concat(list[i])
          }
        }
      }
    },
    async getDetail () {
      const { result } = await getOpretionPermission()
      this.authManageData = this.sortMenu(result)
    },
    sortMenu (data) {
      data.forEach(element => {
        if (Array.isArray(element.children)) {
          this.sortMenu(element.children)
        }
      })
      return data.sort((pre, cur) => ~~pre.number - ~~cur.number)
    },
    updateRow (row) {
      let list = this.getParentId(this.authManageData, row.id)
      if (list && list.length > 1) {
        this.dialogInfo.pName = list[1].menuName
        this.dialogInfo.pId = list[1].id
      } else {
        this.dialogInfo.pName = '主类目'
        this.dialogInfo.pId = '0'
      }
      this.dialogInfo.operationType = 'update'
      this.dialogInfo.id = row.id
      this.dialogInfo.type = row.mark
      this.dialogInfo.name = row.menuName
      this.dialogInfo.num = row.number
      this.dialogInfo.describe = row.identification
      this.urlList = Array.isArray(row.url) ? row.url.map(url => {
        return {
          url: url
        }
      }) : initUrl
      this.dialogVisible = true
    },
    addRow (row) {
      this.dialogInfo.operationType = 'add'
      if (row) {
        this.dialogInfo.pName = row.menuName
        this.dialogInfo.pId = row.id
        if (row.identification === 'general_config') {
          this.dialogInfo.describe = row.identification
        }
      } else {
        this.dialogInfo.pName = '主类目'
      }
      this.dialogVisible = true
    },
    deleteRow (row) {
      this.$confirm(this.$t('ruleConfigure.confirmDelete'), this.$t('ruleConfigure.tipTitle'), {
        confirmButtonText: this.$t('platformRelease.confirm'),
        cancelButtonText: this.$t('feedBack.cancel'),
        type: 'warning'
      }).then(async () => {
        await deleteOpretionPermission({ id: row.id }, { remark: `删除菜单_${row.menuName}` })
        this.$message({ type: 'success', message: this.$t('ruleConfigure.DeleteSuccessfully') })
        this.getDetail()
      })
    },
    submit () {
      this.$refs['el-form'].validate(async valid => {
        if (valid) {
          const urls = this.urlList.length ? this.urlList.map(item => item.url) : []
          const data = {
            identification: this.dialogInfo.describe,
            parentId: this.dialogInfo.pId || '0',
            mark: this.dialogInfo.type,
            number: this.dialogInfo.num,
            menuName: this.dialogInfo.name,
            url: urls,
            remark: `${this.dialogInfo.operationType === 'add' ? '添加' : '修改'}菜单_${this.dialogInfo.name}`
          }
          if (this.dialogInfo.operationType === 'add') {
            const { code, message } = await addOpretionPermission(data)
            if(code === 200) {
              this.$message({ type: 'success', message: this.$t('ruleConfigure.AddedSuccessfully') })
            } else {
              this.$message.error(message)
            }
          } else {
            const { code, message } = await updateOpretionPermission({ ...data, id: this.dialogInfo.id })
            if(code === 200) {
              this.$message({ type: 'success', message: this.$t('ruleConfigure.ModifiedSuccessfully') })
            } else {
              this.$message.error(message)
            }
          }
          await this.getDetail()
          this.closeForm()
        }
      })
    },
    closeForm () {
      this.clearForm()
      this.$refs['el-form'] || this.$refs['el-form'].resetFields()
      this.dialogVisible = false
    },
    clearForm () {
      Object.assign(this.dialogInfo, {
        operationType: 'add',
        pName: '',
        pId: '0',
        type: 0,
        name: '',
        describe: '',
        num: '',
        id: '',
        url: ''
      })
      this.urlList = initUrl
    },
    addUrl (index) {
      const tmp = { url: '' }
      this.urlList.splice(index + 1, 0, tmp)
    },
    subUrl (index) {
      this.urlList.splice(index, 1)
    }
  },
  mounted () {
    this.getDetail()
  }
}
</script>

<style lang="less" scoped>
.authorrity-management {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  min-height: 100%;
  height: auto;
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
    .el-button{
      padding: 10px 12px;
      font-size: 14px;
    }
  }
  .treeselect-main {
    height: 32px !important;
    line-height: 28px;
    .vue-treeselect__placeholder {
      line-height: 28px;
    }
    .vue-treeselect__control {
      height: 32px !important;
    }
  }
  .cell img{
    margin-right: 8px;
  }
  .thImg{
    padding: 2px 4px 0 4px;
    border-radius: 4px;
    background-color: #eceff9;
    margin-right: 10px;
    .iconfont{
      color: #4971ff;
      font-size: 18px;
    }
  }
  .con-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
    .el-input {
      // width: 180px;
      margin-right: 10px;
    }
  }
}
</style>
