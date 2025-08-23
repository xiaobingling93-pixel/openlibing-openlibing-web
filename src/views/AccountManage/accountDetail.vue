<template>
  <div class="account-detail-container">
    <div class="detail-content">
      <div
        v-for="(item, index) in configList"
        :key="index"
        class="content-item"
      >
        <div class="label">{{ item.label }}</div>
        <div class="value">{{ detailInfo[item.prop] }}</div>
      </div>
      <div class="content-item">
        <div class="label">授权列表</div>
      </div>
      <authorizeTable
        :accountInfor="accountInfor"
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
import { 
  getAccountDetailById
} from '@/api/api';
import authorizeTable from './components/authorizeTable';

const detailInfo = ref({ name:'111', userName: '222', time: '2025-08-19 10:10:23', endTime: '2025-08-22 10:10:23' });

const configList = ref([
  { label: '账号名称', prop: 'name' },
  { label: '租户名', prop: 'dimainName' },
  { label: 'IAM用户名', prop: 'userName' },
  { label: '区域', prop: 'endpoint' },
  { label: '描述', prop: 'description' },
  { label: '创建时间', prop: 'createTime' },
]);

const getAccountDetail = () => {
  getAccountDetailById(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        id: accountInfor.value.id
      },
    },
  ).then(res => {
    if(res.code === 200) {
      detailInfo.value = { ...res.result };
    }
  });
};

const cancel = () => {
  emit('cancel');
};

const handleClick = () => {
  emit('oneClickLogin');
};

onMounted(() => {
  // getAccountDetail();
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
