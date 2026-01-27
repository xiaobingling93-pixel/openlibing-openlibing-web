<template>
  <el-dialog
    class="dialog-common"
    v-model="dialogVersionVisible"
    width="1000"
    height="900"
    title="版本信息"
    append-to-body
  >
    <div class="version-dialog-wrap">
      <el-table
        show-overflow-tooltip
        class="table-common"
        :data="mirrorTableData"
        style="width: 100%"
        max-height="800"
        highlight-current-row
        @sort-change="sortChange"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          v-for="columnItem in mirrorTableColumn"
          :key="columnItem.prop"
          :column-key="columnItem.prop"
          :label="columnItem.label"
          :prop="columnItem.prop"
          :min-width="columnItem.width"
          :sortable="columnItem.sortable"
        >
          <template #default="{ row }">
            <div v-if="columnItem.prop === 'imageUploadTime'">
              <div>
                <div class="nj-flex-center">
                  <el-icon size="14"><Calendar /></el-icon>
                  <span class="ml-5">
                    <div v-if="row.imageUploadTime">
                      {{
                        dayjs(row.imageUploadTime).format('YYYY-MM-DD HH:mm:ss')
                      }}
                    </div>
                    <div v-else>--</div>
                  </span>
                </div>
              </div>
            </div>
            <div
              class="downloadCommand-box"
              v-else-if="columnItem.prop === 'downloadCommand'"
            >
              {{ row.downloadCommand }}
              <div class="copy-icon">
                <el-button
                  @click="copy(row.downloadCommand)"
                  size="small"
                  type=""
                  :icon="CopyDocument"
                />
              </div>
            </div>
            <div
              class="commitId-box"
              v-else-if="columnItem.prop === 'commitId'"
            >
              {{ row.commitId || '--' }}
              <!-- <div class="copy-icon">
              <el-button
                @click="copy(row.downloadCommand)"
                size="small"
                type="primary"
                :icon="CopyDocument"
                circle
              />
            </div> -->
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="pagination.total > 0" class="pagination-common">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.pageNum"
          :page-sizes="pagination.pageSizes"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          layout="sizes, total, prev, pager, next"
        />
      </div>
    </div>

    <!-- <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="dialogVersionVisible = false">
          关闭
        </el-button>
      </div>
    </template> -->
  </el-dialog>
</template>

<script setup>
import dayjs from 'dayjs';
import { reactive, ref, onMounted } from 'vue';
import { imageTagList } from '@/api/MirrorImage/api';
import { ElMessage } from 'element-plus';
import { CopyDocument } from '@element-plus/icons-vue';
import Empty from '@/components/Empty.vue';
const { taskInfo } = defineProps(['taskInfo']);
const dialogVersionVisible = defineModel();
const mirrorTableColumn = ref([
  {
    label: '镜像版本',
    prop: 'tag',
  },
  {
    label: '下载指令',
    prop: 'downloadCommand',
  },
  {
    label: '更新时间',
    prop: 'imageUploadTime',
    sortable: 'custom',
  },
  {
    label: 'commitID',
    prop: 'commitId',
  },
]);
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});
const handleSizeChange = (val) => {
  mirrorTableLoading.value = true;
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getImageTagList();
};

const handleCurrentChange = (val) => {
  mirrorTableLoading.value = true;
  pagination.value.pageNum = val;
  getImageTagList();
};
// 查询构建任务列表
const mirrorTableData = ref([]);
const mirrorTableLoading = ref(false);
const sort_by_updated_at_asc = ref('');
const getImageTagList = () => {
  const params = {
    imageId: taskInfo.value.id,
    swrUrl: taskInfo.value.swrUrl,
    pageNumber: pagination.value.pageNum,
    pageSize: pagination.value.pageSize,
    sort_by_updated_at_asc: sort_by_updated_at_asc.value || '',
  };
  mirrorTableLoading.value = true;
  imageTagList({ data: params })
    .then((res) => {
      if (res.code === 200) {
        mirrorTableData.value = res.data.list;
        pagination.value.total = res.data.totalCount;
      }
      mirrorTableLoading.value = false;
    })
    .catch(() => {
      mirrorTableData.value = [];
      pagination.value.total = 0;
      mirrorTableLoading.value = false;
    });
};
// 排序
// 列表排序
const sortChange = (val) => {
  console.log(val);
  sort_by_updated_at_asc.value = val.order;
  getImageTagList();
};
// 复制下载指令
const copy = (value) => {
  const oInput = document.createElement('input');
  oInput.value = value;
  document.body.appendChild(oInput);
  oInput.select();
  document.execCommand('Copy');
  ElMessage.success('已复制！');
  oInput.remove();
};
onMounted(() => {
  getImageTagList();
});
</script>
<style lang="less" scoped>
.mirror-name {
  position: relative;
}
.mirror-name-mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}
.mirror-input-name {
  margin-bottom: 10px;
}
.nj-flex-center {
  display: flex;
  align-items: center;
}
.downloadCommand-box,
.commitId-box {
  position: relative;
  width: 100%;
  text-overflow: ellipsis;
  overflow: hidden;
}
.downloadCommand-box:hover .copy-icon {
  display: flex;
}
.copy-icon {
  display: none;
  position: absolute;
  top: 0;
  left: 0px;
  width: 100%;
  height: 100%;
  justify-content: end;
  align-items: center;
  cursor: pointer;
}
.version-dialog-wrap {
  height: 800px;
}
</style>
