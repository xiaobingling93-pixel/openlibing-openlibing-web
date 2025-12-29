<template>
  <div class="adaptation-container">
    <div class="leftPart">
      <div
        v-for="(tab, tabIndex) in typeList"
        :key="tabIndex"
        class="tabItem"
        :class="{ active: activeName === tab.prop }"
        @click="activeName = tab.prop"
      >
        <i class="el-icon-user-solid"></i>
        {{ $t(tab.label) }}
        <span
          class="line"
          :class="{ active: activeName === tab.prop }"
        ></span>
      </div>
    </div>
    <div class="rightPart" v-loading="loading">
      <div v-show="activeName === 'project'">
        <div class="main">
          <div class="part1">
            <div class="item">
              <div class="label">{{ $t('cve.adaptationField') }}</div>
              <el-select
                v-model="proFieldName"
                @change="handleProChange"
                clearable
                :disabled="proDisabled"
              >
                <el-option
                  v-for="item in fieldNameList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </div>
          </div>
          <div class="part2">
            <div
              class="item"
              v-for="(item, itemIndex) in proDataList"
              :key="itemIndex"
            >
              <div class="label">{{ $t('cve.originalValue') }}</div>
              <el-input
                v-model="item.originalValue"
                :disabled="proDisabled"
              ></el-input>
              <template
                v-if="!proDisabled && canHandle('community_adaptation:detele')"
              >
                <el-icon
                  :size="16"
                  class="icon"
                  @click="handleProClick('delete', item, itemIndex)"
                >
                  <CircleCloseFilled />
                </el-icon>
              </template>
            </div>
            <div
              v-if="!proDisabled && canHandle('community_adaptation:add')"
              class="addBtn"
              @click="handleProClick('add')"
            >
              +{{ $t('CVETable.add') }}
            </div>
          </div>
          <div class="btns" v-if="canHandle('community_adaptation:update')">
            <el-button
              v-if="proDisabled"
              type="primary"
              @click="proDisabled = false"
            >
              {{ $t('cve.edit') }}
            </el-button>
            <template v-else>
              <el-button
                type="primary"
                @click="submitPro('project')"
              >
                {{ $t('feedBack.submit') }}
              </el-button>
              <el-button type="info" @click="cancelEdit('project')">
                {{ $t('feedBack.cancel') }}
              </el-button>
            </template>
          </div>
        </div>
      </div>
      <div v-show="activeName === 'community'">
        <div class="main">
          <div class="part1">
            <div class="item">
              <div class="label">{{ $t('cve.adaptationField') }}</div>
              <el-select
                v-model="comFieldName"
                clearable
                @change="getCommunityData"
              >
                <el-option
                  v-for="item in fieldNameList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </div>
          </div>
          <div class="part2">
            <div
              class="item community"
              v-for="(item, itemIndex) in comDataList"
              :key="itemIndex"
            >
              <div class="label">将</div>
              <el-select
                v-model="item.originalValue"
                clearable
                :disabled="comDisabled"
              >
                <template v-if="originalValue[comFieldName]">
                  <el-option
                    v-for="item in originalValue[comFieldName]"
                    :key="item"
                    :label="item"
                    :value="item"
                  >
                  </el-option>
                </template>
              </el-select>
              <div class="label input">适配/映射为</div>
              <el-input
                v-model="item.adaptationValue"
                :disabled="comDisabled"
              ></el-input>
              <template v-if="!comDisabled">
                <el-icon
                  :size="16"
                  class="icon"
                  @click="handleComClick('delete', item, itemIndex)"
                >
                  <CircleCloseFilled />
                </el-icon>
              </template>
            </div>
            <div
              v-if="!comDisabled"
              class="addBtn"
              @click="handleComClick('add')"
            >
              +{{ $t('CVETable.add') }}
            </div>
          </div>
          <div class="btns">
            <el-button
              v-if="comDisabled"
              type="primary"
              @click="comDisabled = false"
            >
              {{ $t('cve.edit') }}
            </el-button>
            <template v-else>
              <el-button
                type="primary"
                @click="submitPro('community')"
              >
                {{ $t('feedBack.submit') }}
              </el-button>
              <el-button type="" @click="cancelEdit('community')">
                {{ $t('feedBack.cancel') }}
              </el-button>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

export default {
  props: ['formInline', 'active', 'cveActive'],
  components: {},
  data() {
    return {
      fieldNameList: [
        { label: 'issue_customize_state', value: 'issue_customize_state' },
        { label: 'user_login', value: 'user_login' },
      ],
      projectData: {},
      communityData: {},
      proFieldName: 'issue_customize_state',
      comFieldName: 'issue_customize_state',
      proDataList: [],
      comDataList: [],
      originalValue: {},
      comDisabled: true,
      proDisabled: true,
      activeName: 'project',
      changeScreen: true,
      typeList: [
        { label: 'cve.projectAdministrator', prop: 'project' },
        { label: 'cve.communityAdministrator', prop: 'community' },
      ],
      loading: false,
    };
  },
  mounted() {},
  methods: {
    getProjectData() {
      this.projectData = {};
      this.proDisabled = true;
      const url = '/cve-repair/query-cve-adaptation-menu';
      apiClientInstant
        .get(`${vulnerabilityView}${url}`, {}, { disabledLoading: true })
        .then((res) => {
          if (res.code === 200) {
            if (JSON.stringify(res.result) !== '{}') {
              const keys = Object.keys(res.result);
              keys.forEach((key) => {
                const tmpData = res.result[key];
                const subKeys = Object.keys(tmpData);
                this.originalValue[key] = [];
                let data = [];
                subKeys.forEach((subKey) => {
                  data.push({
                    originalValue: subKey,
                    adaptationValue: tmpData[subKey],
                  });
                  this.originalValue[key].push(subKey);
                });
                this.projectData[key] = data;
              });
            }
            this.handleProChange();
          } else {
            this.$message.error(res.message);
          }
        });
    },
    handleProChange() {
      const data = JSON.parse(JSON.stringify(this.projectData));
      this.proDataList = data[this.proFieldName]
        ? data[this.proFieldName]
        : [{}];
    },
    handleComChange() {
      const data = JSON.parse(JSON.stringify(this.communityData));
      this.comDataList = data[this.comFieldName]
        ? data[this.comFieldName]
        : [{}];
    },
    getCommunityData() {
      this.communityData = {};
      this.comDisabled = true;
      const url = '/cve-repair/query-cve-adaptation';
      this.loading = true;
      apiClientInstant
        .post(
          `${vulnerabilityView}${url}`,
          {
            data: {
              organization: this.formInline.community,
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            if (JSON.stringify(res.result) !== '{}') {
              const keys = Object.keys(res.result);
              keys.forEach((key) => {
                const tmpData = res.result[key];
                const subKeys = Object.keys(tmpData);
                let data = [];
                subKeys.forEach((subKey) => {
                  data.push({
                    originalValue: subKey,
                    adaptationValue: tmpData[subKey],
                  });
                });
                this.communityData[key] = data;
              });
            }
            this.handleComChange();
          } else {
            this.$message.error(res.message);
          }
          this.loading = false;
        })
        .catch(() => {
          this.loading = false;
        });
    },
    handleProClick(type, item, index) {
      if (type === 'add') {
        const tmp = {
          originalValue: '',
        };
        this.proDataList.splice(this.proDataList.length, 0, tmp);
      } else {
        this.proDataList.splice(index, 1);
      }
    },
    handleComClick(type, item, index) {
      if (type === 'add') {
        const tmp = {
          originalValue: '',
        };
        this.comDataList.splice(this.comDataList.length, 0, tmp);
      } else {
        if (this.comDataList.length === 1) {
          return;
        }
        this.comDataList.splice(index, 1);
      }
    },
    submitPro(type) {
      const flag = type === 'project';
      const url = `/cve-repair/add-or-update-cve-adaptation/${flag}`;
      let data = [];
      const dataList = flag ? this.proDataList : this.comDataList;
      dataList.forEach((item) => {
        data.push({
          organization: flag ? 'cve-organization' : this.formInline.community,
          fieldName: flag ? this.proFieldName : this.comFieldName,
          originalValue: item.originalValue,
          adaptationValue: item.adaptationValue || '',
        });
      });
      apiClientInstant
        .post(
          `${vulnerabilityView}${url}`,
          { data: { cveAdaptations: data } },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.$message.success('保存成功');
            if (flag) {
              this.getProjectData();
            } else {
              this.getCommunityData();
            }
          } else {
            if (flag) {
              this.handleProChange();
            } else {
              this.handleComChange();
            }
          }
        })
        .catch((error) => {
          this.$message.error(error.message);
        });
    },
    cancelEdit(type) {
      if (type === 'project') {
        this.handleProChange();
        this.proDisabled = true;
      } else {
        this.handleComChange();
        this.comDisabled = true;
      }
    },
    initData() {
      if (!this.formInline.community) {
        this.projectData = {};
        this.communityData = {};
        return;
      }
      this.getProjectData();
      this.getCommunityData();
      this.changeScreen = false;
    },
  },
  computed: {},
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'configure' && this.cveActive === 'adaptation') {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    cveActive: function (newVal) {
      if (this.active === 'configure' && newVal === 'adaptation') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'configure' && this.cveActive === 'adaptation') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    '$i18n.locale': function () {
      this.initData();
    },
  },
};
</script>
<style lang="less" scoped>
.adaptation-container {
  display: flex;
  justify-content: space-between;
  flex-wrap: nowrap;
  margin-top: 40px;
  .leftPart {
    width: 230px;
    border-right: 1px solid #f4f4f4;
    .tabItem {
      height: 40px;
      padding: 10px 10px;
      color: #333333;
      font-size: 14px;
      margin-bottom: 10px;
      cursor: pointer;
      i {
        font-size: 18px;
        color: #a0a6ba;
        margin-right: 10px;
      }
      .line {
        float: right;
        height: 20px;
        width: 3px;
        background-color: transparent;
        border-radius: 2px;
        &.active {
          background-color: #4971ff;
        }
      }
      &.active {
        color: #4971ff;
      }
    }
  }
  .rightPart {
    width: calc(100% - 300px);
    min-height: 300px;
    max-height: calc(100vh - 340px);
    overflow: auto;
    .main {
      width: 600px;
      .el-button {
        width: 88px;
        margin-left: 10px;
      }
      .item {
        display: flex;
        height: 36px;
        align-items: center;
        justify-content: flex-start;
        .label {
          color: #666666;
          min-width: 80px;
          text-align: right;
          padding-right: 15px;
        }
        .el-select {
          width: 480px;
        }
        .el-input {
          width: 480px;
          .el-input__inner {
            background-color: #f5f7fa;
            height: 36px;
            line-height: 36px;
            border-radius: 4px;
            border: 1px solid #cfd5e3;
            color: #000000;
            &::placeholder {
              color: #cfd5e3;
              font-size: 14;
            }
          }
        }
        .icon {
          cursor: pointer;
          color: #adabab;
          margin-left: 25px;
          &:hover{
            color: #191919;
          }
        }
      }
      .part2 {
        .addBtn {
          color: #4971ff;
          font-size: 14px;
          cursor: pointer;
          margin-left: 95px;
          margin-top: 15px;
        }
        .item {
          padding: 15px 0;
          border-bottom: 1px solid #ededef;
          height: 80px;
          &.community {
            .el-select,
            .el-input {
              width: 190px;
            }
            .input {
              margin-left: 20px;
              min-width: 100px;
            }
          }
        }
      }
      .btns {
        text-align: center;
        margin-top: 40px;
      }
    }
  }
}
</style>
