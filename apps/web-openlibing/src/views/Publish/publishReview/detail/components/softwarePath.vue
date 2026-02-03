<template>
  <div style="width: 100%;">
    <div class="software-content">
      <div class="left-part part">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          待选列表
        </div>
        <obsDetails
          :is-publish-review="true"
          :init-bucket-name="bucketName"
          @get-selected-data="getSelectedData"
        />
        <div class="dialog-btns">
          <el-button
            type="primary"
            v-uem-record="{ operationModule: '确定选择软件包路径' }"
            @click="confirmChecked"
          >
            确定
          </el-button>
        </div>
      </div>
      <div class="right-part part">
        <div class="title">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          已选列表
        </div>
        <el-table
          :data="pathList"
          show-overflow-tooltip
          style="width: 100%"
          class="table-common"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column width="55">
            <template #header>
              <el-tooltip
                placement="top"
              >
                <template #content>
                  <div>删除</div>
                </template>
                <i class="iconfont icon-shanchu" @click="handleDeleteAll"></i>
              </el-tooltip>
            </template>
            <template #default="scope">
              <i class="iconfont icon-shanchu" @click="handleDelete(scope.row)"></i>
            </template>
          </el-table-column>
          <el-table-column label="序号" width="55">
            <template #default="scope">
              <span>{{ scope.$index + 1 }}</span>
            </template>
          </el-table-column>
          <el-table-column label="路径" prop="filePath" />
          <el-table-column label="大小" prop="contentLengthStr" />
          <el-table-column label="最后修改时间" prop="lastModified" />
        </el-table>
        <div class="dialog-btns">
          <el-button
            type="primary"
            v-uem-record="{ operationModule: '确定选择软件包路径' }"
            @click="confirm"
          >
            确定
          </el-button>
          <!-- <el-button
            v-uem-record="{ operationModule: '取消选择软件包路径' }"
            @click="cancel"
          >
            取消
          </el-button> -->
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, toRefs } from 'vue';

import obsDetails from '@/views/Publish/obs/obsDetails.vue';
import Empty from '@/components/Empty.vue';

const props = defineProps(['bucketName']);
const emit = defineEmits(['cancel', 'getSoftwarePath']);
const { bucketName } = toRefs(props);

const pathList = ref([]);
const currentPathList = ref([]);
const getSelectedData = (val) => {
  currentPathList.value = val;
};
const confirmChecked = () => {
  pathList.value = pathList.value.concat(currentPathList.value);
  pathList.value = [
    ...new Map(
      pathList.value.map((item) => [item.filePath, item]),
    ).values(),
  ];
};

const confirm = () => {
  emit('getSoftwarePath', pathList.value);
};

const cancel = () => {
  emit('cancel');
};

const handleDeleteAll = () => {
  pathList.value = [];
};

const handleDelete = (row) => {
  const index = pathList.value.findIndex(item => item.filePath === row.filePath);
  if(index > -1) {
    pathList.value.splice(index, 1);
  }
};
</script>

<style lang="less" scoped>
.software-content{
  display: flex;
  justify-content: space-between;
  .part {
    width: calc(50% - 8px);
    .title {
      font-size: 16px;
      font-weight: bold;
      color: #191a35;
      margin-bottom: 20px;
      .icons {
        display: inline-block;
        margin-right: 5px;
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
    &:first-child {
      padding-right: 16px;
      border-right: 2px dashed #d9e0ed;
    }
    
    .iconfont {
      cursor: pointer;
      display: inline-block;
      &:hover{
        color: #5e7ce0;
      }
    }
  }
}
</style>
