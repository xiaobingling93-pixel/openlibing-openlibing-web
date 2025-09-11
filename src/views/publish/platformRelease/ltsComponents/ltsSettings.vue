<template>
  <div class="review-container">
    <div class="top-Main">
      <div class="review-left">
        <div class="listBox">
          <div class="left-top">
            <div class="txt" @click="togglePartShow('sig')">
              <img src="@/assets/images/release/review.png" alt="" />
              <span>{{ $t('home.sig') }}</span>
            </div>
            <el-button
              v-if="hasAuth('publish:lts:config')"
              type="primary"
              icon="el-icon-plus"
              @click="openDialog('add', {})"
            ></el-button>
          </div>
          <div class="left-list" v-if="sigList && sigList.length && isShowPart.sig">
            <div
              class="left-item"
              v-for="item in sigList"
              :key="item.id"
              :class="{ active: checkedItem.id === item.id }"
            >
              <span class="dot"></span>
              <span class="txt"
                @click="handleCheck(item, 'sig')"
              >
                {{ item.sigName }}
              </span>
              <div class="icons" v-if="checkedItem.id === item.id">
                <el-dropdown v-if="hasAuth('publish:lts:config')">
                  <span class="el-dropdown-link">
                    <i class="iconfont icon-disanfangjicheng"></i>
                  </span>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item v-if="hasAuth('publish:lts:config')">
                        <el-button
                          type="text"
                          :disabled="item.usedFlag && item.usedFlag === '1'"
                          @click="openDialog('update', item)"
                        >
                          {{ $t('platformRelease.modify')}}
                        </el-button>
                      </el-dropdown-item>
                      <el-dropdown-item v-if="hasAuth('publish:lts:config')">
                        <el-button
                          type="text"
                          :disabled="item.usedFlag && item.usedFlag === '1'"
                          @click="openDialog('delete', item)"
                        >
                          {{ $t('platformRelease.delete') }}
                        </el-button>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>
          </div>
        </div>
        <div class="listBox">
          <div class="left-top">
            <div class="txt" @click="togglePartShow('field')">
              <img src="@/assets/images/release/review.png" alt="" />
              <span>{{ $t('platformRelease.reviewField') }}</span>
            </div>
          </div>
          <div class="left-list" v-if="fieldList && fieldList.length && isShowPart.field">
            <div
              class="left-item"
              v-for="item in fieldList"
              :key="item.id"
              :class="{ active: checkedItem.id === item.id }"
            >
              <span class="dot"></span>
              <span class="txt" @click="handleCheck(item, 'reviewField')">{{ item.fieldName }}</span>
            </div>
          </div>
        </div>
        <div class="listBox">
          <div class="left-top">
            <div class="txt" @click="togglePartShow('setting')">
              <img src="@/assets/images/release/baseSetting.png" alt="" />
              <span>{{ $t('platformRelease.basicSettings') }}</span>
            </div>
          </div>
          <div class="left-list" v-if="isShowPart.setting">
            <div
              v-for="(item, itemIndex) in baseSettingList"
              class="left-item"
              :key="itemIndex"
              :class="{ active: checkedItem.id === item.id }"
            >
              <span class="dot"></span>
              <span class="txt" @click="handleCheck(item, item.id)">{{ $t('platformRelease.' + item.label ) }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="review-right">
        <sigTable
          v-if="checkedItem.prop === 'sig'"
          :hasReleaseAuth="hasReleaseAuth"
          :projectId="projectId"
          :data="checkedItem"
        />
        <fieldTable
          v-if="checkedItem.prop === 'reviewField'"
          :hasReleaseAuth="hasReleaseAuth"
          :data="checkedItem"
          :sigList="sigList"
        />
        <versionNumTable
          v-if="checkedItem.prop === 'versionNum'"
          :hasReleaseAuth="hasReleaseAuth"
        />
        <issuePersonTable
          v-if="checkedItem.prop === 'issuePerson'"
          :hasReleaseAuth="hasReleaseAuth"
        />
      </div>
    </div>
    <el-dialog
      v-model="showDialog"
      :title="dialogTitle"
      :width="dialogType === 'delete' ? '380px' : '730px'"
      class="releaseDialog"
      :close-on-click-modal="false"
      @close="showDialog = false"
    >
      <div class="deletePart" v-if="dialogType === 'delete'">
        <DeleteConfirmBox @confirm="confirmDelete" @cancel="cancel" />
      </div>
      <template v-else>
        <el-form
          :model="formInfo"
          label-width="auto"
          :rules="reviewFieldRuleList"
          label-position="left"
          ref="reviewField"
        >
          <el-form-item :label="$t('platformRelease.name')" prop="fieldName">
            <el-input
              v-model="formInfo.sigName"
              :placeholder="$t('platformRelease.name')"
              maxlength="50"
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
import DeleteConfirmBox from '@/views/Publish/platformRelease/updateComponents/deleteConfirmBox.vue';
import sigTable from './publishSettings/sigTable.vue';
import fieldTable from './publishSettings/fieldTable.vue';
import versionNumTable from './publishSettings/versionNumTable.vue';
import issuePersonTable from './publishSettings/issuePersonTable.vue';
import {
  getReviewSigs,
  getReviewFileds,
  addReviewSigs,
  updateReviewSigs,
  deleteSig
} from '@/api/apiPlatformRelease';

const reviewFieldRuleList = {
  sigName: [
    { required: true, message: '必填', trigger: 'blur' },
    { max: 50, message: '长度不超过50', trigger: 'blur' }
  ]
};

export default {
  name: 'officialSettings',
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
  data() {
    return {
      sigList: [],
      fieldList: [],
      checkedItem: {},
      showDialog: false,
      dialogType: '',
      dialogTitle: '',
      formInfo: {},
      reviewFieldRuleList,
      selectedData: [],
      isShowPart: {
        sig: true,
        field: true,
        setting: true
      },
      baseSettingList: [
        { id: 'versionNum', label: 'versionNumManagement', prop: 'versionNum' },
        { id: 'issuePerson', label: 'issuePersonManagement', prop: 'issuePerson' },
      ],
    }
  },
  components: {
    DeleteConfirmBox,
    sigTable,
    fieldTable,
    versionNumTable,
    issuePersonTable
  },
  mounted() {
    this.getFieldList()
    this.getSigList()
  },
  computed: {},
  created() {},
  methods: {
    togglePartShow (prop) {
      this.isShowPart[prop] = !this.isShowPart[prop]
      this.isShowPart = { ...this.isShowPart }
    },
    handleCheck(item, prop) {
      this.checkedItem = { ...item, prop }
    },
    openDialog(type, info, title) {
      const titles = {
        add: 'platformRelease.addSigGroup',
        update: 'platformRelease.modifySigGroup',
        delete: 'platformRelease.deletePrompt'
      }
      this.dialogType = type
      this.formInfo = { ...info }
      this.dialogTitle = this.$t(titles[type])
      this.showDialog = true
    },
    cancel() {
      this.showDialog = false
      this.formInfo = {}
    },
    getSigList() {
      getReviewSigs().then(res => {
        const { code, result } = res
        if(code === 200) {
          this.sigList = result
          if(JSON.stringify(this.checkedItem) === '{}') {
            this.checkedItem = result && result.length 
              ? { ...result[0], prop: 'sig' } 
              : {}
          }
        } else {
          this.$message.error(res.message)
        }
      })
    },
    getFieldList() {
      getReviewFileds().then(res => {
        if(res.code === 200) {
          this.fieldList = res.result
        } else {
          this.$message.error(res.message)
        }
      })
    },
    saveInfo() {
      const funMap = {
        add: addReviewSigs,
        update: updateReviewSigs
      }
      funMap[this.dialogType](
        {
          data: this.formInfo
        }
      ).then(res => {
        if(res.code === 200) {
          const msg = this.dialogType === 'add' ? 'ruleConfigure.AddedSuccessfully' : 'ruleConfigure.ModifiedSuccessfully'
          this.$message.success(this.$t(msg))
          this.getSigList()
          this.cancel()
        } else {
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.$message.error(error.message)
      })
    },
    confirmDelete() {
      deleteSig(
        {
          params: {
            sigId: this.formInfo.id
          }
        }
      ).then(res => {
        if(res.code === 200) {
          this.$message.success(this.$t('ruleConfigure.DeleteSuccessfully'))
          this.getSigList()
          this.cancel()
        } else {
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.$message.error(error.message)
      })
    },
    hasAuth(auth) {
      return this.canHandle(auth) && this.hasReleaseAuth
    }
  }
}
</script>
<style lang="less" scoped>
@import '../updateComponents/common.less';
.review-container{
  .left-top .txt{
    cursor: pointer;
  }
}
</style>
