<template>
  <div class="authorrity-management">
    <div class="header">
      <div class="txt">{{ $t('management.menuManagement') }}</div>
    </div>
    <el-button
      v-if="canHandle('menu_manage:add')"
      size="small"
      type="primary"
      style="margin: 0 0 20px 20px"
      @click="addRow()"
      ><i class="el-icon-plus"></i> {{ $t('CVETable.add') }}
    </el-button>
    <div class="cl-table">
      <el-table
        :data="authManageData"
        border
        row-key="id"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          prop="menuName"
          :label="$t('platformRelease.name')"
          width="320"
        >
          <template #default="{ row }">
            <img
              src="@/majun/src/assets/images/management/frontIcon.png"
              alt=""
              v-if="row.menuName === '前台界面'"
            />
            <img
              src="@/majun/src/assets/images/management/backendIcon.png"
              alt=""
              style="margin-right: 10px"
              v-if="row.menuName === '管理中心'"
            />
            <div class="thImg" v-if="row.menuName === '通用配置'">
              <i class="iconfont icon-a-tongyongpeizhi2"></i>
            </div>
            {{ row.menuName }}
          </template>
        </el-table-column>
        <el-table-column prop="menuNumber" :label="$t('management.sort')">
        </el-table-column>
        <el-table-column
          prop="identification"
          :label="$t('management.identification')"
          width="300"
        >
        </el-table-column>
        <el-table-column prop="menuLevel" label="功能级别" width="300">
        </el-table-column>

        <el-table-column prop="menuType" :label="$t('cve.type')" width="100px">
          <template #default="{ row }">
            <img
              v-if="row.menuType === '0'"
              src="@/majun/src/assets/images/菜单.png"
              alt=""
            />
            <img
              v-if="row.menuType === '1'"
              src="@/majun/src/assets/images/按钮.png"
              alt=""
            />
            {{
              row.menuType === '0' ? $t('common.menu') : $t('management.button')
            }}
          </template>
        </el-table-column>
        <el-table-column
          prop="urls"
          :label="$t('management.AssociatedUrl')"
          minWidth="300"
        >
          <template #default="{ row }">
            <template v-if="Array.isArray(row.urls) && row.urls.length">
              <el-tooltip
                effect="light"
                trigger="hover"
                placement="top"
                :disabled="row.urls.length <= 1"
                hide-after="100"
                offset="-5"
              >
                <template #content>
                  <div v-for="(item, index) in row.urls" :key="index">
                    {{ item.menuUrl }}
                  </div>
                </template>
                <template #default>
                  <span>
                    {{ row.urls[0].menuUrl }}
                    <span v-if="row.urls.length > 1">...</span>
                  </span>
                </template>
              </el-tooltip>
            </template>
            <template v-else> -- </template>
          </template>
        </el-table-column>
        <el-table-column :label="$t('platformRelease.operation')" width="150px">
          <template #default="scope">
            <el-button
              v-if="canHandle('menu_manage:add')"
              text
              class="buttonIcon"
              @click="addRow(scope.row)"
            >
              <i class="iconfont icon-xinzeng"></i>
            </el-button>
            <el-button
              v-if="canHandle('menu_manage:update')"
              text
              class="buttonIcon"
              :disabled="isDisabled(scope.row)"
              @click="updateRow(scope.row)"
            >
              <i class="iconfont icon-bianji1-copy"></i>
            </el-button>
            <el-button
              v-if="canHandle('menu_manage:delete')"
              text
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
        v-model="dialogVisible"
        @close="closeForm"
        :title="
          dialogInfo.operationType === 'add'
            ? $t('CVETable.add')
            : $t('platformRelease.modify')
        "
        width="50%"
        :close-on-click-modal="false"
        custom-class="backendDialog"
      >
        <el-form
          class="form"
          :model="dialogInfo"
          label-width="auto"
          label-position="left"
          :rules="rules"
          ref="menuElForm"
        >
          <el-form-item :label="$t('management.PreviousMenu')">
            <treeselect
              v-model="dialogInfo.parentId"
              :options="menuOptions()"
              :placeholder="$t('management.plzSelectPreviousMenu')"
              :normalizer="normalizer"
              :show-count="true"
              class="treeselect-main"
            />
          </el-form-item>
          <el-form-item :label="$t('platformRelease.name')" prop="menuName">
            <el-input
              v-model="dialogInfo.menuName"
              :placeholder="$t('daily.plzIptUser')"
            >
            </el-input>
          </el-form-item>
          <el-form-item
            :label="$t('management.identification')"
            prop="identification"
          >
            <el-input
              v-model="dialogInfo.identification"
              :placeholder="$t('management.plzEnterPermissionIdentifier')"
              :disabled="dialogInfo.identification === 'general_config'"
            >
            </el-input>
          </el-form-item>
          <el-form-item label="URL配置">
            <div v-for="(item, index) in urlList" :key="index" class="con-item">
              <div class="url-config-container">
                <div class="config-left-content">
                  <div class="config-line-wrap">
                    <div class="config-item-wrap method-item-wrap">
                      <div class="config-label">请求方式</div>
                      <el-select
                        v-model="item.requestMethod"
                        class="config-item method-item"
                        placeholder="请求方式"
                      >
                        <el-option
                          v-for="method in methodList"
                          :key="method"
                          :label="method"
                          :value="method"
                        >
                        </el-option>
                      </el-select>
                    </div>
                    <div class="config-item-wrap url-item-wrap">
                      <div class="config-label">URL地址</div>
                      <el-input
                        class="config-item"
                        v-model="item.menuUrl"
                        :placeholder="$t('management.plzEnterAssociatedUrl')"
                      >
                      </el-input>
                    </div>
                  </div>
                  <div class="config-line-wrap">
                    <div class="config-item-wrap">
                      <div class="config-label">可匹配值</div>
                      <el-input
                        v-model="item.availableValue"
                        class="config-item"
                        :autosize="{ minRows: 1, maxRows: 3 }"
                        type="textarea"
                        placeholder="请输入URL参数可匹配值"
                      />
                    </div>
                    <div class="config-item-wrap">
                      <div class="config-label">不可匹配值</div>
                      <el-input
                        v-model="item.unavailableValue"
                        class="config-item"
                        :autosize="{ minRows: 1, maxRows: 3 }"
                        type="textarea"
                        placeholder="请输入URL参数不可匹配值"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <el-icon
                    style="
                      color: #409eff;
                      font-size: 18px;
                      margin: 0 5px;
                      cursor: pointer;
                    "
                    @click="addUrl(index)"
                  >
                    <CirclePlus />
                  </el-icon>
                  <el-icon
                    v-if="urlList.length > 1"
                    style="color: #f78686; font-size: 18px; cursor: pointer"
                    @click="subUrl(index)"
                  >
                    <Remove />
                  </el-icon>
                </div>
              </div>
              <el-divider class="diveder-line" border-style="dashed" />
            </div>
          </el-form-item>
          <el-form-item label="功能级别" prop="menuLevel">
            <el-radio-group v-model="dialogInfo.menuLevel">
              <el-radio value="menu_system" label="平台" />
              <el-radio value="menu_product" label="组织" />
              <el-radio value="menu_project" label="项目" />
              <el-radio value="menu_repo" label="仓库" />
              <el-radio value="menu_general" label="通用" />
            </el-radio-group>
          </el-form-item>
          <el-form-item :label="$t('cve.type')" prop="menuType">
            <el-radio-group v-model="dialogInfo.menuType">
              <el-radio
                v-for="item in typeList"
                :key="item.value"
                :label="item.value"
                >{{ $t(item.label) }}</el-radio
              >
            </el-radio-group>
          </el-form-item>
          <el-form-item :label="$t('platformRelease.number')" prop="menuNumber">
            <el-input-number
              v-model="dialogInfo.menuNumber"
              :min="0"
              controls-position="right"
              :placeholder="$t('management.plzEnterNumber')"
            ></el-input-number>
          </el-form-item>
        </el-form>
        <div class="dialogBtns">
          <el-button type="primary" @click="submit">{{
            $t('platformRelease.confirm')
          }}</el-button>
          <el-button type="info" @click="closeForm">{{
            $t('feedBack.cancel')
          }}</el-button>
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
  deleteOpretionPermission,
} from '@/api/api';
import Treeselect from 'vue3-treeselect';
import 'vue3-treeselect/dist/vue3-treeselect.css';
import Empty from '@/majun/src/components/Empty.vue';
import { CirclePlus, Remove } from '@element-plus/icons-vue';

export default {
  components: {
    Treeselect,
    Empty,
    CirclePlus,
    Remove,
  },
  data() {
    return {
      dialogVisible: false,
      typeList: [
        {
          label: 'common.menu',
          value: '0',
        },
        {
          label: 'management.button',
          value: '1',
        },
      ],
      dialogInfo: {
        operationType: 'add',
        pName: '',
        parentId: 0,
        menuType: '',
        menuName: '',
        identification: '',
        urls: [],
        menuLevel: 'menu_general',
      },
      authManageData: [],
      rules: {
        menuLevel: [{ required: true }],
        menuName: [
          {
            required: true,
            message: this.$t('daily.plzIptUser'),
            trigger: 'blur',
          },
        ],
        menuNumber: [
          {
            required: true,
            message: this.$t('management.plzEnterNumber'),
            trigger: 'blur',
          },
        ],
        identification: [
          {
            required: true,
            message: this.$t('management.plzEnterIdentification'),
            trigger: 'blur',
          },
        ],
        menuType: [
          {
            required: true,
            message: this.$t('management.plzSelectType'),
            trigger: 'change',
          },
        ],
      },
      urlList: [
        {
          menuUrl: '',
          requestMethod: 'GET',
          availableValue: '',
          unavailableValue: '',
        },
      ],
      methodList: ['GET', 'POST'],
    };
  },
  methods: {
    isDisabled(row) {
      const identification = row.identification;
      return (
        row.parentId === 0 &&
        (identification === 'homepage_config' ||
          identification === 'manage_config' ||
          identification === 'general_config')
      );
    },
    menuOptions() {
      const menus = [];
      const menu = { id: 0, menuName: '主类目', children: [] };
      menu.children = this.authManageData;
      menus.push(menu);
      return menus;
    },
    normalizer(node) {
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.menuName,
        children: node.children,
      };
    },
    getParentId(list, id) {
      if (!list || !list.length) return;
      for (let i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          return [list[i]];
        }
        if (list[i].children !== null) {
          let node = this.getParentId(list[i].children, id);
          if (node !== undefined) {
            return node.concat(list[i]);
          }
        }
      }
    },
    getMenuList() {
      getOpretionPermission().then((res) => {
        const { code, data } = res;
        if (code === 200) {
          this.authManageData = this.sortMenu(data);
        }
      });
    },
    sortMenu(data) {
      data.forEach((element) => {
        if (Array.isArray(element.children)) {
          this.sortMenu(element.children);
        }
      });
      return data.sort((pre, cur) => ~~pre.menuNumber - ~~cur.menuNumber);
    },
    updateRow(row) {
      let list = this.getParentId(this.authManageData, row.id);
      if (list && list.length > 1) {
        this.dialogInfo.pName = list[1].menuName;
        this.dialogInfo.parentId = list[1].id;
      } else {
        this.dialogInfo.pName = '主类目';
        this.dialogInfo.parentId = 0;
      }

      this.dialogInfo.operationType = 'update';
      this.dialogInfo = { ...row };
      this.urlList = row.urls?.length
        ? row.urls.map((url) => {
            return {
              menuUrl: url.menuUrl || '',
              requestMethod: url.requestMethod || '',
              availableValue: url.availableValue || '',
              unavailableValue: url.unavailableValue || '',
            };
          })
        : [
            {
              menuUrl: '',
              requestMethod: 'GET',
              availableValue: '',
              unavailableValue: '',
            },
          ];
      this.dialogVisible = true;
    },
    addRow(row) {
      this.dialogInfo.operationType = 'add';
      if (row) {
        this.dialogInfo.pName = row.menuName;
        this.dialogInfo.parentId = row.id;
        if (row.identification === 'general_config') {
          this.dialogInfo.identification = row.identification;
        }
      } else {
        this.dialogInfo.pName = '主类目';
      }
      this.dialogVisible = true;
    },
    deleteRow(row) {
      this.$confirm(
        this.$t('ruleConfigure.confirmDelete'),
        this.$t('ruleConfigure.tipTitle'),
        {
          confirmButtonText: this.$t('platformRelease.confirm'),
          cancelButtonText: this.$t('feedBack.cancel'),
          type: 'warning',
        },
      ).then(async () => {
        const { code } = await deleteOpretionPermission({
          params: {
            menuId: row.id,
          },
        });
        if (code === 200) {
          this.$message({
            type: 'success',
            message: this.$t('ruleConfigure.DeleteSuccessfully'),
          });
          this.getMenuList();
        }
      });
    },
    submit() {
      this.$refs['menuElForm'].validate(async (valid) => {
        if (valid) {
          const urls = this.urlList.length ? this.urlList : [];
          const {
            menuName,
            identification,
            parentId,
            menuType,
            menuNumber,
            id,
            menuLevel,
          } = this.dialogInfo;
          const data = {
            identification,
            parentId: parentId || 0,
            menuType,
            menuNumber,
            menuName,
            urls,
            menuLevel,
          };
          let res = {};
          let message = '';
          if (this.dialogInfo.operationType === 'add') {
            message = this.$t('ruleConfigure.AddedSuccessfully');
            res = await addOpretionPermission({ data });
          } else {
            message = this.$t('ruleConfigure.ModifiedSuccessfully');
            res = await updateOpretionPermission({
              data: {
                ...data,
                id,
              },
            });
          }
          const { code } = res;
          if (code === 200) {
            this.$message({ type: 'success', message });
            this.closeForm();
            this.getMenuList();
          }
        }
      });
    },
    closeForm() {
      this.clearForm();
      this.$refs['menuElForm'] || this.$refs['menuElForm'].resetFields();
      this.dialogVisible = false;
    },
    clearForm() {
      Object.assign(this.dialogInfo, {
        operationType: 'add',
        pName: '',
        parentId: 0,
        menuType: '0',
        menuName: '',
        identification: '',
        menuNumber: '',
        id: '',
        urls: '',
      });
      this.urlList = [
        {
          menuUrl: '',
          requestMethod: 'GET',
          availableValue: '',
          unavailableValue: '',
        },
      ];
    },
    addUrl(index) {
      const tmp = {
        menuUrl: '',
        requestMethod: 'GET',
        availableValue: '',
        unavailableValue: '',
      };
      this.urlList.splice(index + 1, 0, tmp);
    },
    subUrl(index) {
      this.urlList.splice(index, 1);
    },
  },
  mounted() {
    this.getMenuList();
  },
};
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
    border-bottom: 1px solid #cfd5e3;
    .txt {
      font-size: 16px;
      color: #191a36;
      height: 36px;
      line-height: 36px;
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
  .cell img {
    margin-right: 8px;
  }
  .thImg {
    padding: 2px 4px 0 4px;
    border-radius: 4px;
    background-color: #eceff9;
    margin-right: 10px;
    .iconfont {
      color: #4971ff;
      font-size: 18px;
    }
  }
  .con-item {
    margin-bottom: 10px;
    width: 100%;

    .url-config-container {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .config-left-content {
        width: 92%;

        .config-line-wrap {
          display: flex;
          margin-bottom: 10px;

          .config-item-wrap {
            display: flex;
            align-items: center;
            justify-content: flex-start;
            width: 50%;

            .config-label {
              width: 100px;
            }
          }

          .method-item-wrap {
            width: 30%;
          }

          .url-item-wrap {
            width: 70%;
          }

          .config-item {
            margin: 0 10px 0 0;
          }

          .method-item {
            :deep .el-select__wrapper {
              min-width: 150px !important;
            }
          }
        }
      }
    }

    .diveder-line {
      margin: 0;
    }
  }
}
</style>
