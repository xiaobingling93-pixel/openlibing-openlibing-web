<template>
  <el-drawer
    v-model="drawerVisible"
    :destroy-on-close="true"
    title="机机账号接口权限配置"
    direction="rtl"
    size="900px"
    class="permissionDrawer"
  >
    <div v-if="Object.keys(dataList).length" class="account-content">
      <el-collapse v-model="activeNames">
        <el-collapse-item
          v-for="(list, prop) in dataList"
          :key="prop"
          :name="prop"
        >
          <template #title>
            <div class="drawer-title">
              <div class="icons">
                <span class="blue"></span>
                <span class="black"></span>
              </div>
              {{ prop }}
            </div>
          </template>
          <div
            class="interface"
            v-for="(items, interfacesKey) in list"
            :key="interfacesKey"
          >
            <el-checkbox v-model="items.havePermission"></el-checkbox>
            <div class="interface-content">
              <div
                v-for="(item, itemKey) in configList"
                :key="itemKey"
                class="interface-item"
              >
                <span class="left">{{ item.label }}：</span>
                <span class="right">{{ items[item.prop] }}</span>
              </div>
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
    </div>
    <Empty v-else />
    <template #footer>
      <div v-if="Object.keys(dataList).length" class="btns">
        <el-button type="primary" @click="submit"> 确定 </el-button>
        <el-button class="cancel" @click="drawerVisible = false"
          >取消</el-button
        >
      </div>
    </template>
  </el-drawer>
</template>

<script>
import Empty from '@/components/Empty.vue';
import {
  queryInterfaceListByAccount,
  updateInterfacePermission,
} from '@/api/api.ts';

const configList = [
  { prop: 'module', label: '所属模块' },
  { prop: 'name', label: '接口名称' },
  { prop: 'url', label: '接口Url' },
];

export default {
  name: 'permissionDrawer',
  data() {
    return {
      drawerVisible: false,
      accountId: '',
      dataList: {},
      activeNames: [],
      configList,
    };
  },
  components: { Empty },
  methods: {
    getMachineAccount(info) {
      this.accountId = info.id;
      this.drawerVisible = true;
      queryInterfaceListByAccount({
        params: {
          id: info.id,
        },
      }).then((res) => {
        if (res.code === 200) {
          this.dataList = { ...res.data };
        }
      });
    },
    submit() {
      let checkedIds = [];
      const keys = Object.keys(this.dataList);
      if (keys && keys.length) {
        keys.forEach((key) => {
          const list = this.dataList[key];
          list.forEach((item) => {
            if (item.havePermission) {
              checkedIds.push(item.interfaceId);
            }
          });
        });
      }
      const params = {
        id: this.accountId,
      };
      const data = {
        interfaceIds: checkedIds,
      };
      updateInterfacePermission({ params, data }).then((res) => {
        if (res.code === 200) {
          this.$message.success(res.msg);
          this.drawerVisible = false;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
  },
};
</script>

<style lang="less" scoped>
.permissionDrawer {
  border-radius: 4px 0 0 4px;
}
</style>
<style lang="less">
.permissionDrawer.el-drawer {
  .el-drawer__header {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 0px;
    padding: 20px;
    color: #000000;
    border-bottom: 1px solid #dee3ed;
  }
  .el-drawer__body {
    padding: 0;
  }
  .el-collapse {
    .el-collapse-item__header {
      height: 60px;
      line-height: 60px;
      padding: 0 20px;
      .drawer-title {
        display: flex;
        align-items: center;
        font-size: 16px;
        font-weight: bold;
        color: #191a35;
        flex: none;
        .icons {
          display: inline-block;
          margin-right: 10px;
          span {
            display: inline-block;
            height: 14px;
            width: 14px;
            border-radius: 50%;
            &.blue {
              background-color: #4971ff;
            }
            &.black {
              background-color: #aab8ff;
              margin-left: -5px;
            }
          }
        }
      }
    }
    .el-collapse-item__content {
      padding: 0 20px;
      .interface {
        display: flex;
        align-items: center;
        border-bottom: 2px dashed #dee3ed;
        padding: 20px 0;
        &:first-child {
          padding-top: 0;
        }
        &:last-child {
          border-bottom: none;
        }
        .interface-content {
          margin-left: 20px;
          .interface-item {
            color: #000000;
            margin-bottom: 10px;
            .left {
              color: #666;
            }
            &:last-child {
              margin-bottom: 0;
            }
          }
        }
      }
    }
  }
  .btns {
    padding-top: 40px;
    padding-bottom: 20px;
    text-align: left;
    .el-button {
      padding: 12px 20px;
      border-radius: 4px;
      font-size: 14px;
      &.cancel {
        margin-left: 12px;
        color: #000000;
      }
    }
  }
}
</style>
