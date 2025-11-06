<template>
  <div class="account-detail-container">
    <div class="detail-content">
      <div
        v-for="(item, index) in acountDetailConfigList"
        :key="index"
        class="content-item"
      >
        <div class="label">{{ item.label }}</div>
        <div v-if="item.prop === 'endpoint'" class="value">
          {{ getEndpoint(accountInfor.endpoint) }}
        </div>
        <div v-else-if="item.prop === 'source'" class="value">
          <div
            class="txt"
            v-if="accountInfor.source && accountInfor.source.personal"
          >
            个人创建
          </div>
          <template v-else>
            <div class="txt">
              授权人邮箱：{{ accountInfor.source.authorizedUserEmail }}
            </div>
            <div class="txt">
              授权人用户名：{{ accountInfor.source.authorizedUserName }}
            </div>
          </template>
        </div>
        <div v-else class="value">{{ accountInfor[item.prop] }}</div>
      </div>
      <div class="content-item">
        <div class="label">授权列表</div>
      </div>
      <authorizeTable :accountInfor="accountInfor" :roleList="roleList" />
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
import { ref, toRefs, onMounted } from 'vue';
import authorizeTable from './components/authorizeTable';
import { getCommunityRoleListAll } from '@/api/api';
import { acountDetailConfigList } from './config.ts';
const emit = defineEmits(['refresh', 'cancel', 'oneClickLogin']);
const props = defineProps(['accountInfor', 'regionOptions']);
const { accountInfor, regionOptions } = toRefs(props);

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
    ...accountInfor.value,
  });
};

const getEndpoint = (endpoint) => {
  if (!endpoint) {
    return '--';
  } else {
    const tmp = regionOptions.value.find((item) => item.value === endpoint);
    return tmp ? tmp.label : endpoint;
  }
};

onMounted(() => {
  getRoleList();
});
</script>

<style lang="less" scoped>
.account-detail-container {
  .detail-content {
    .content-item {
      margin-bottom: 25px;
      display: flex;
      align-items: baseline;
      .label {
        color: #606266;
        width: 120px;
      }
      .value {
        color: #191a36;
        width: calc(100% - 120px);
        line-height: 20px;
        .txt {
          line-height: 24px;
        }
      }
    }
    .content-button {
      margin-top: 20px;
    }
  }
  .dialog-btns {
    text-align: right;
    margin-top: 30px;
  }
}
</style>
