<template>
  <div class="account-detail-container">
    <div class="detail-content">
      <div
        v-for="(item, index) in configList"
        :key="index"
        class="content-item"
      >
        <div class="label">{{ item.label }}</div>
        <div
          v-if="item.prop === 'source'"
          class="value"
        >
          <div class="txt" v-if="accountInfor.source && accountInfor.source.personal">
            个人创建
          </div>
          <template v-else>
            <div class="txt">被授权人邮箱：{{ accountInfor.source.authorizedUserEmail }}</div>
            <div class="txt">被授权人用户名：{{ accountInfor.source.authorizedUserName }}</div>
          </template>
        </div>
        <div v-else class="value">{{ accountInfor[item.prop] }}</div>
      </div>
      <div class="content-item">
        <div class="label">授权列表</div>
      </div>
      <authorizeTable
        :accountInfor="accountInfor"
        :roleList="roleList"
      />
      <div class="content-button">
        <el-button
          type="primary"
          v-uem-record="{ operationModule: '一键登录' }"
          @click="handleClick"
        >
          一键登录
        </el-button>
      </div>
    </div>
    <div class="dialog-btns">
      <el-button
        v-uem-record="{ operationModule: '关闭账号详情窗口' }"
        @click="cancel"
      >
        关闭窗口
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, toRefs, onMounted } from 'vue';
import { useAppStore } from '@/stores/app';
const emit = defineEmits(['refresh', 'cancel', 'oneClickLogin']);
const props = defineProps([
  'accountInfor',
]);
const {
  accountInfor,
} = toRefs(props);
import { ElMessage } from 'element-plus';
const app = useAppStore();
import authorizeTable from './components/authorizeTable';
import { 
  getCommunityRoleListAll,
} from '@/api/api';

const configList = ref([
  { label: '账号名称', prop: 'name' },
  { label: '租户名', prop: 'domainName' },
  { label: 'IAM用户名', prop: 'userName' },
  { label: '来源', prop: 'source' },
  { label: '区域', prop: 'endpoint' },
  { label: '描述', prop: 'description' },
  { label: '创建时间', prop: 'createTime' },
]);
const roleList = ref([]);

const getRoleList = async () => {
  const { code, data } = await getCommunityRoleListAll();
  if (code == 200) {
    roleList.value = data;
  }
};

const cancel = () => {
  emit('cancel');
};

const handleClick = () => {
  emit('oneClickLogin', {
    ...accountInfor.value
  });
};

onMounted(() => {
  getRoleList();
});

</script>

<style lang="less" scoped>
.account-detail-container{
  .detail-content{
    .content-item{
      height: 32px;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      .label{
        color: #606266;
        width: 120px;
      }
      .value{
        color: #191A36;
        .txt{
          line-height: 24px;
        }
      }
    }
    .content-button{
      margin-top: 20px;
    }
  }
  .dialog-btns{
    text-align: right;
    margin-top: 30px;
  }
}
</style>
