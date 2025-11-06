<template>
  <div class="sensitive-config-container">
    <div class="dialog-title">
      查询到 {{ app.projectInfo.projectName }} 社区，敏感词正则表达式如下：
    </div>

    <div class="dialog-box">
      <div
        v-for="item in dataList"
        :key="item.sensitive_set_id"
        class="box-item"
        :class="{ higglight: item.checked }"
      >
        <div
          class="mj-li-top padding-common"
          :class="{ custom: item.isDefaultTemplate === '0' }"
          @click="handleChangeSensitiveSet(item)"
        >
          <span :title="item.sensitive_set_name">{{
            item.sensitive_set_name
          }}</span>
          <div class="mj-out" :class="{ borderSize: item.checked }">
            <div v-if="item.checked" class="mj-in" />
          </div>
        </div>
        <div
          class="mj-li-minddle padding-common"
          :title="item.sensitive_ids.join(',')"
          @click="goPath(item)"
        >
          唯一标识：{{ item.sensitive_ids.join(',') }}
        </div>
      </div>
    </div>

    <div class="dialogBtns">
      <el-button v-if="dataList.length" type="primary" @click="submitForm"
        >确认</el-button
      >
      <el-button type="info" @click="$emit('closeDialog')">取消</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { goToNotice } from '@/utils/until';
import {
  getActiveSensitive,
  queryCodeCheckSensitive,
} from '@/api/ruleSetAndInspection/api';
import { useAppStore } from '@/stores/app';

const props = defineProps({
  sensitiveInfo: { type: Object, default: () => ({}) },
});
const emit = defineEmits(['handleConfirm', 'closeDialog']);

const route = useRoute();
const router = useRouter();
const app = useAppStore();

/* ---------- 数据 ---------- */
const dataList = ref([]);
const checkedItemId = ref('');

/* ---------- function ---------- */
async function getDataList() {
  const res = await queryCodeCheckSensitive({
    params: {
      projectId: app.projectInfo.projectId,
    },
  });
  if (res.code === 200) {
    dataList.value =
      res?.data.map((item) => ({ ...item, checked: false })) || [];
    if (props.sensitiveInfo?.ruleName) {
      getActiveSensitiveData();
    }
  }
}

async function getActiveSensitiveData() {
  const res = await getActiveSensitive({
    params: {
      projectId: app.projectInfo.projectId,
      templateId: route.query.templateId,
      ruleName: props.sensitiveInfo.ruleName,
    },
  });
  if (res.code === 200 && res.data) {
    formatChecked(res.data);
  }
}

function formatChecked(val) {
  dataList.value.forEach(
    (item) => (item.checked = item.sensitive_rule_set_id === val),
  );
}

function handleChangeSensitiveSet(data) {
  checkedItemId.value = data.sensitive_rule_set_id;
  formatChecked(data.sensitive_rule_set_id);
}

function submitForm() {
  emit('handleConfirm', checkedItemId.value);
}

function goPath(item) {
  const query = {
    ruleSetId: item.sensitive_rule_set_id,
    sensitiveSetName: item.sensitive_set_name,
    isDisabled: '1',
  };
  const { href } = router.resolve({
    path: '/management/sensitiveWordSet/customConfig/config',
    query: { query: encodeURIComponent(JSON.stringify(query)) },
  });
  goToNotice(href);
}

/* ---------- 生命周期 ---------- */
onMounted(() => getDataList());
</script>

<style lang="less" scoped>
.sensitive-config-container {
  .dialog-title {
    color: #4971ff;
  }

  .dialog-box {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    width: 100%;

    .box-item {
      border: 1px solid #e5e5e5;
      background-color: #ffffff;
      border-radius: 8px;
      width: calc(33% - 20px);
      padding: 20px 15px 20px 20px;
      margin-top: 24px;
      margin-left: 10px;
      margin-right: 10px;

      &.higglight {
        background-color: #f4f7ff;
        border: 1px solid #4971ff;
        border-left: 5px solid #4971ff;

        .mj-li-top span {
          color: #000;
        }
      }

      .mj-li-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
        position: relative;
        cursor: pointer;

        span {
          font-size: 14px;
          font-weight: bold;
          color: #000;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .mj-out {
          flex-shrink: 0;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 1px solid #d2d2d2;
          display: flex;
          justify-content: center;
          align-items: center;

          .mj-in {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background-color: #fff;
          }

          &.borderSize {
            background-color: #4971ff;
          }
        }

        &:hover span {
          color: #4971ff;
        }
      }

      .mj-li-minddle {
        font-size: 14px;
        color: #666666;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
        -webkit-line-clamp: 3;
        cursor: pointer;

        &:hover {
          color: #4971ff;
        }
      }
    }
  }

  .dialogBtns {
    margin-top: 24px;
    text-align: center;
  }
}
</style>
