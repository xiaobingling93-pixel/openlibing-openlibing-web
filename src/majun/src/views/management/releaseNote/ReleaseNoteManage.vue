<template>
  <div class="add-release-main">
    <div size="small" style="display:flex;justify-content: space-between;">
      <el-form
        ref="name"
        label-width="100px"
        class="release-name"
        :model="topForm"
        :rules="rules"
      >
        <el-form-item prop="name" label="版本名">
          <el-input
            size="small"
            v-model="topForm.name"
            placeholder="请输入版本名"
            maxlength="100"
          ></el-input>
        </el-form-item>
      </el-form>
      <div>
        <el-button size="small" type="primary" @click="submit">提交</el-button>
      </div>
    </div>
    <div class="content">
      <fieldset class="left">
        <legend>新需求</legend>
        <el-form
          ref="tableForm"
          label-width="50px"
          :model="tableForm"
          :rules="rules"
          v-if="tableForm.leftTable.length"
        >
          <el-table
            border
            :data="tableForm.leftTable"
            :show-header="false"
            :header-cell-style="{
              textAlign: 'center',
              background: '#eff3f8'
            }"
            :row-style="{
              height: '60px'
            }"
            :cell-style="{
              textAlign: 'center'
            }"
            ref="logsRef"
          >
            <el-table-column label="序号" width="50">
              <template slot-scope="scope">
                <div>
                  {{ scope.$index + 1 }}
                </div>
              </template>
            </el-table-column>
            <el-table-column label="内容" prop="title">
              <template slot-scope="scope">
                <div>
                  <el-form-item
                    label="标题"
                    :prop="'leftTable.' + scope.$index + '.demandDescription'"
                    :rules="rules.demandDescription"
                  >
                    <el-input
                      maxlength="100"
                      v-model="scope.row.demandDescription"
                      placeholder="标题不能为空"
                    ></el-input>
                  </el-form-item>
                  <el-form-item label="内容">
                    <el-input
                      maxlength="300"
                      show-word-limit
                      v-model="scope.row.demandContent"
                      type="textarea"
                      :autosize="{ minRows: 2 }"
                    ></el-input>
                  </el-form-item>
                  <el-form-item label="配图">
                    <div class="add-img">
                      <Upload
                        :index="scope.$index"
                        :images="scope.row.imageUrl"
                        type="left"
                      />
                    </div>
                  </el-form-item>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template slot-scope="scope">
                <div class="center">
                  <el-button type="primary" size="mini" @click="leftAdd"
                    >+</el-button
                  >
                  <el-button
                    type="danger"
                    size="mini"
                    icon="el-icon-delete"
                    @click="leftDelete(scope)"
                  ></el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-form>
        <div
          v-else
          style="display:flex;height:100%;align-items:center;justify-content:center"
        >
          <el-button @click="leftAdd" type="primary" size="small">
            添加
          </el-button>
        </div>
      </fieldset>
      <fieldset class="right">
        <legend>体验优化</legend>
        <el-form
          label-width="50px"
          :model="tableForm"
          :rules="rules"
          v-if="tableForm.rightTable.length"
        >
          <el-table
            border
            :data="tableForm.rightTable"
            :show-header="false"
            :header-cell-style="{
              textAlign: 'center',
              background: '#eff3f8'
            }"
            :row-style="{
              height: '60px'
            }"
            :cell-style="{
              textAlign: 'center'
            }"
            ref="logsRef"
          >
            <el-table-column label="序号" width="50">
              <template slot-scope="scope">
                <div>
                  {{ scope.$index + 1 }}
                </div>
              </template>
            </el-table-column>
            <el-table-column label="内容" min-width="300">
              <template slot-scope="scope">
                <div>
                  <el-form-item
                    label="标题"
                    :prop="
                      'rightTable.' +
                        scope.$index +
                        '.repairSuggestionDescription'
                    "
                    :rules="rules.repairSuggestionDescription"
                  >
                    <el-input
                      maxlength="100"
                      v-model="scope.row.repairSuggestionDescription"
                      placeholder="标题不能为空"
                    ></el-input>
                  </el-form-item>
                  <el-form-item label="内容">
                    <el-input
                      maxlength="300"
                      show-word-limit
                      v-model="scope.row.repairSuggestionContent"
                      type="textarea"
                      :autosize="{ minRows: 2 }"
                    ></el-input>
                  </el-form-item>
                  <el-form-item label="配图">
                    <div class="add-img">
                      <Upload
                        :index="scope.$index"
                        :images="scope.row.imageUrl"
                        type="right"
                      />
                    </div>
                  </el-form-item>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template slot-scope="scope">
                <div class="center">
                  <el-button
                    type="primary"
                    size="mini"
                    @click="rightAdd(scope.row)"
                    >+</el-button
                  >
                  <el-button
                    type="danger"
                    size="mini"
                    icon="el-icon-delete"
                    @click="rightDelete(scope)"
                  ></el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-form>
        <div
          v-else
          style="display:flex;height:100%;align-items:center;justify-content:center"
        >
          <el-button @click="rightAdd" type="primary" size="small">
            添加
          </el-button>
        </div>
      </fieldset>
    </div>
  </div>
</template>

<script>
import {
  getReleaseNote,
  addReleaseNote,
  updateReleaseNote,
  getImage
} from '../../../api/home'
import Upload from '../components/UploadImg.vue'
export default {
  components: {
    Upload
  },
  computed: {
    isAdd () {
      return this.$route.path.includes('addreleasenote')
    }
  },
  data () {
    return {
      dialogImageUrl: [],
      dialogVisible: false,
      id: '',
      topForm: { name: '' },
      tableForm: {
        leftTable: [],
        rightTable: []
      },
      rules: {
        demandDescription: [{ required: true, message: ' ', trigger: 'blur' }],
        repairSuggestionDescription: [
          { required: true, message: ' ', trigger: 'blur' }
        ],
        name: [{ required: true, message: '请输入版本名', trigger: 'blur' }],
        title: [{ required: true, message: '必填项', trigger: 'blur' }]
      }
    }
  },
  methods: {
    submit () {
      this.$refs['name'].validate(valid => {
        if (valid) {
          if (
            this.tableForm.leftTable.some(
              item => item.demandDescription.trim() === ''
            ) ||
            this.tableForm.rightTable.some(
              item => item.repairSuggestionDescription.trim() === ''
            )
          ) {
            this.$message({
              message: '有标题为空',
              type: 'error'
            })
            return
          }
          const versionName = this.topForm.name
          const demandNames = this.tableForm.leftTable
          const repairSuggestions = this.tableForm.rightTable
          if (this.isAdd) {
            this.addReleaseNote({ versionName, demandNames, repairSuggestions })
          } else {
            this.updateReleaseNote({
              versionName,
              demandNames,
              repairSuggestions
            })
          }
        }
      })
    },
    addReleaseNote ({ versionName, demandNames, repairSuggestions }) {
      addReleaseNote({
        versionName,
        demandNames,
        repairSuggestions
      }).then(() => {
        this.$message({
          message: '新增成功',
          type: 'success'
        })
        this.$router.replace('/management/releasenote')
      })
    },
    updateReleaseNote ({ versionName, demandNames, repairSuggestions }) {
      updateReleaseNote(
        { versionName, demandNames, repairSuggestions },
        this.id
      ).then(() => {
        this.$message({
          message: this.$t('ruleConfigure.ModifiedSuccessfully'),
          type: 'success'
        })
        this.$router.replace('/management/releasenote')
      })
    },
    leftAdd () {
      this.tableForm.leftTable.push({
        demandDescription: '',
        demandContent: '',
        imageUrl: []
      })
    },
    leftDelete (scope) {
      const list = this.tableForm.leftTable.filter(
        (item, index) => scope.$index !== index
      )
      this.tableForm.leftTable = list
    },
    rightAdd () {
      this.tableForm.rightTable.push({
        repairSuggestionDescription: '',
        repairSuggestionContent: '',
        imageUrl: []
      })
    },
    rightDelete (scope) {
      const list = this.tableForm.rightTable.filter(
        (item, index) => scope.$index !== index
      )
      this.tableForm.rightTable = list
    }
  },
  created () {
    if (!this.isAdd) {
      this.id = this.$route.params.id
      let versionName = this.$route.params.name
      getReleaseNote({ versionName }).then(res => {
        this.topForm.name = res.result.resultMap.versionName
        this.tableForm.leftTable = res.result.resultMap.demandNames
        this.tableForm.rightTable = res.result.resultMap.repairSuggestions
      })
    }
    this.$ebus.$on('GET_IMGS', formInline => {
      const { index, imgs, type } = formInline
      if (type === 'left') {
        this.tableForm.leftTable[index]['imageUrl'] = imgs
      } else {
        this.tableForm.rightTable[index]['imageUrl'] = imgs
      }
    })
  }
}
</script>
<style lang="less" scoped>
.add-img {
  text-align: left;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 4px;
}
.avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}
.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}
.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  line-height: 100px;
  text-align: center;
}
.avatar {
  width: 100px;
  height: 100px;
  display: block;
}
</style>
<style lang="less">
.add-release-main {
  .el-upload--picture-card {
    height: 100px !important;
    width: 100px !important;
    line-height: 100px !important;
  }
  .el-upload-list__item {
    height: 100px !important;
    width: 100px !important;
    line-height: 100px !important;
    margin-bottom: 0 !important;
  }
  .el-upload__input {
    display: none !important;
  }
}
.add-release-main {
  height: 100%;
  background: #fff;
  padding: 50px;
  .release-name {
    width: 400px;
  }
  .title {
    font-size: 20px;
    font-weight: bold;
    margin: 100px 0 10px 100px;
  }
  .content {
    height: calc(100% - 60px);
    display: flex;
    justify-content: space-between;
    .el-form-item {
      margin: 5px 0;
    }
  }
  .left {
    overflow-y: auto;
    width: 48%;
  }
  .right {
    overflow-y: auto;
    width: 48%;
  }
  fieldset {
    padding: 20px;
  }
  legend {
    font-size: 18px;
    width: auto;
    border: none;
  }
  .el-table th.is-leaf td {
    border-right: none;
  }
}
</style>
