<template>
  <div
    :class="[
      'bucket-object-container',
      { isPublishReview: isPublishReview }
    ]"
  >
    <div v-if="!isPublishReview" class="back-icon" @click="returnBucketList">
      <el-icon :size="16" style="margin-right: 5px"> <Back /> </el-icon>返回
    </div>
    <div class="bucket-object-main">
      <div class="top breadcrumb">
        <el-tooltip
          effect="dark"
          content="返回上一级"
          placement="top"
        >
          <el-button
            text
            :disabled="pathArray.length === 1"
            @click="goToParentLevel"
          >
            <span class="iconfont icon-chexiao"></span>
          </el-button>
        </el-tooltip>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item
            v-for="(item, index) in pathArray"
            :key="index"
            @click="jumpToLevel(index)"
            ><div
              :title="index === 0 ? bucketName : getLastPathComponent(item)"
              class="path-item"
              :class="{ 'active-item': index === pathArray.length - 1 }"
            >
              {{ index === 0 ? bucketName : getLastPathComponent(item) }}
            </div></el-breadcrumb-item
          >
        </el-breadcrumb>
      </div>
      <div class="top">
        <el-input
          v-model="searchValue"
          style="width: 300px"
          clearable
          placeholder="输入对象名前缀进行搜索"
          :prefix-icon="Search"
          @change="handleSearch"
        />
        <div class="btns">
          <el-button text class="has-icon" @click="handleSearch">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
      <el-table
        :data="tableData"
        max-height="calc(100vh - 335px)"
        show-overflow-tooltip
        style="width: 100%"
        class="table-common"
        @selection-change="handleSelectionChange"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          v-if="isPublishReview"
          :selectable="selectable"
          type="selection"
          width="55"
        />
        <el-table-column
          v-for="columnItem in tableColumn"
          :key="columnItem.prop"
          :column-key="columnItem.prop"
          :label="columnItem.label"
          :prop="columnItem.prop"
          :min-width="columnItem.width"
        >
          <template #default="{ row }">
            <div v-if="columnItem.prop === 'fileName'">
              <div class="object-name">
                <img
                  v-if="row.type === 'folder'"
                  src="@/assets/obs/img_folder.svg"
                  alt=""
                />
                <img
                  v-else-if="['log'].includes(row.type)"
                  src="@/assets/obs/img_log.svg"
                  alt=""
                />
                <img
                  v-else-if="['html'].includes(row.type)"
                  src="@/assets/obs/img_html.svg"
                  alt=""
                />
                <img
                  v-else-if="['csv'].includes(row.type)"
                  src="@/assets/obs/img_form.svg"
                  alt=""
                />
                <img
                  v-else-if="['jar', 'css'].includes(row.type)"
                  src="@/assets/obs/img_program.svg"
                  alt=""
                />
                <img
                  v-else-if="['gz', 'rar', '7z'].includes(row.type)"
                  src="@/assets/obs/img_zip.svg"
                  alt=""
                />
                <img
                  v-else-if="['png', 'jpg', 'jpeg'].includes(row.type)"
                  src="@/assets/obs/img_img.svg"
                  alt=""
                />
                <img v-else src="@/assets/obs/img_other.svg" alt="" />
                <el-button
                  v-if="row.type === 'folder'"
                  type="text"
                  @click="showSubList(row)"
                  v-uem-record="{ operationModule: '查询桶对象' }"
                  >{{ row.fileName }}</el-button
                >
                <span v-else>{{ row.fileName }}</span>
              </div>
            </div>
            <div
              v-if="columnItem.prop === 'operation' && row.type !== 'folder' && !isPublishReview"
            >
              <el-tooltip
                content="下载"
                class="item"
                effect="dark"
                placement="top"
              >
                <el-button
                  text
                  style="padding: 0"
                  @click="downloadObject(row)"
                  v-uem-record="{ operationModule: '下载桶对象文件' }"
                >
                  <span class="iconfont icon-download16418061978571"></span>
                </el-button>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-common">
        <span style="margin-right: 20px">总条数：{{ pagination.total }}</span>
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.pageNum"
          :page-sizes="pagination.pageSizes"
          :page-size="pagination.pageSize"
          :page-count="pagination.pageCount"
          layout="sizes, prev, pager, slot, next"
        >
          <div
            class="page-more"
            v-show="pagination.pageNum !== prevMarkerArray.length + 1"
          >
            ...
          </div>
        </el-pagination>
      </div>
    </div>
    <el-dialog
      v-model="dialogVisible"
      title="提示"
      width="500"
      class="dialog-common"
    >
      <span>当前文件为非公开文件，是否跳转至华为云进行下载？</span>
      <template #footer>
        <div class="dialog-btns">
          <el-button type="primary" @click="confirmJump"> 确定 </el-button>
          <el-button @click="cancelJump">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  onUnmounted,
  watch,
  nextTick,
  reactive,
  computed,
  toRefs,
} from 'vue';
import { queryBucketFileInfoAxios, obsInfoDownloadFileAxios } from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import Empty from '@/majun/src/components/Empty.vue';
import { Back, Refresh, Search } from '@element-plus/icons-vue';
import { useAppStore } from '@/stores/app';
import { useRoute, useRouter } from 'vue-router';
import useRouterActive from '@/hooks/routerActive.js';
import { formatUtcDate, formatBytes } from '@/utils/tools.ts';
import { goToNotice, safeOpen } from '@/utils/until.js';
const emit = defineEmits(['getSelectedData', 'goBack']);
const props = defineProps(['isPublishReview', 'initBucketName']);
const { isPublishReview, initBucketName } = toRefs(props);

const router = useRouter();
const route = useRoute();
const app = useAppStore();
const active = useRouterActive();
const bucketName = computed(
  () => {
    if(isPublishReview.value) {
      return initBucketName.value;
    } else {
      return route.query.bucketName;
    }
  }
);
const tableData = ref([]);
const searchValue = ref('');
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  pageCount: 1,
  total: '',
});
const tableColumn = ref([
  {
    label: '名称',
    prop: 'fileName',
    width: '350px',
  },
  {
    label: '存储类别',
    prop: 'objectStorageClass',
    width: '100px',
  },
  {
    label: '大小',
    prop: 'contentLength',
    width: '100px',
  },
  {
    label: '最后修改时间',
    prop: 'lastModified',
    width: '100px',
  },
  {
    label: '操作',
    prop: 'operation',
    width: '80px',
  },
]);
const storageClassEnum = {
  STANDARD: '标准存储',
  WARM: '低频访问存储',
  COLD: '归档存储',
  DEEP_ARCHIVE: '深度归档存储',
};
const pathArray = ref(['']);
const prevMarkerArray = ref([]);

// 获取后缀名
const getFileExtension = (filename) => {
  if (!filename || typeof filename !== 'string') {
    return '';
  }

  const lastDotIndex = filename.lastIndexOf('.');

  if (lastDotIndex === -1 || lastDotIndex === 0) {
    return '';
  }

  return filename.substring(lastDotIndex + 1);
};

// 获取文件名
const getLastPathComponent = (path, level = -1) => {
  if (!path || typeof path !== 'string') return '';

  const normalizedPath = path.replace(/\\/g, '/').replace(/\/+$/, '');
  if (!normalizedPath) return '';

  const components = normalizedPath.split('/');

  // 处理负数索引（从后往前）
  const index = level < 0 ? components.length + level : level;

  // 检查索引有效性
  if (index < 0 || index >= components.length) {
    return '';
  }

  return components[index];
};

const getBucketFileData = () => {
  tableData.value = [];

  queryBucketFileInfoAxios({
    data: {
      pageSize: pagination.value.pageSize,
      pageNum: pagination.value.pageNum,
      projectId: app.projectInfo.projectId,
      bucketName: bucketName.value,
      filePath: pathArray.value[pathArray.value.length - 1],
      prevMarker: prevMarkerArray.value[pagination.value.pageNum - 2],
      prefix: searchValue.value,
    },
  }).then((res) => {
    if (res.code === 200) {
      const { pageData, isTruncated, nextMarker, total } = res.data;
      if (isTruncated) {
        // 存在下一页
        prevMarkerArray.value[pagination.value.pageNum - 1] = nextMarker;
        pagination.value.total = `${prevMarkerArray.value.length * pagination.value.pageSize}+`;
      } else {
        // 最后一页
        pagination.value.total =
          total + prevMarkerArray.value.length * pagination.value.pageSize;
      }
      pagination.value.pageCount = prevMarkerArray.value.length + 1;

      tableData.value = pageData.map((item) => {
        if (typeof item === 'string') {
          return {
            type: 'folder',
            fileName: getLastPathComponent(item),
            objectStorageClass: '-',
            contentLength: '-',
            originalContentLength: 0,
            lastModified: '-',
            path: item,
          };
        } else {
          return {
            type: getFileExtension(item.objectKey),
            fileName: getLastPathComponent(item.objectKey),
            objectStorageClass:
              storageClassEnum?.[item?.metadata?.objectStorageClass] || '-',
            contentLength: formatBytes(item?.metadata?.contentLength),
            originalContentLength: item?.metadata?.contentLength || 0,
            lastModified: item?.metadata?.lastModified
              ? formatUtcDate(item?.metadata?.lastModified)
              : '',
            objectKey: item.objectKey,
          };
        }
      });
    }
  });
};

const handleSizeChange = (val) => {
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  prevMarkerArray.value = [];
  getBucketFileData();
};

const handleCurrentChange = (val) => {
  pagination.value.pageNum = val;
  getBucketFileData();
};

const handleSearch = () => {
  pagination.value.pageNum = 1;
  prevMarkerArray.value = [];
  getBucketFileData();
};

const showSubList = (row) => {
  pagination.value.pageNum = 1;
  prevMarkerArray.value = [];
  searchValue.value = '';
  pathArray.value.push(row.path);
  getBucketFileData();
};

const goToParentLevel = () => {
  pagination.value.pageNum = 1;
  prevMarkerArray.value = [];
  searchValue.value = '';
  pathArray.value.pop();
  getBucketFileData();
};

const jumpToLevel = (pathIndex) => {
  pagination.value.pageNum = 1;
  prevMarkerArray.value = [];
  searchValue.value = '';
  pathArray.value = pathArray.value.slice(0, pathIndex + 1);
  getBucketFileData();
};

const dialogVisible = ref(false);
const jumpUrl = ref('');

const confirmJump = () => {
  dialogVisible.value = false;
  goToNotice(jumpUrl.value);
};

const cancelJump = () => {
  dialogVisible.value = false;
};

const downloadObject = (row) => {
  obsInfoDownloadFileAxios({
    params: {
      objectKey: row.objectKey,
      bucketName: bucketName.value,
      projectId: app.projectInfo.projectId,
    },
  }).then((res) => {
    if (res?.data?.isPublicRead) {
      goToNotice(res?.data?.downloadUrl, true);
    } else {
      dialogVisible.value = true;
      jumpUrl.value = res?.data?.downloadUrl;
    }
  });
};

const returnBucketList = () => {
  router.push({ name: 'obsArtifactRepository' });
};

const selectable = (row) => row.type !== 'folder';

const handleSelectionChange = (val) => {
  const res = val?.map((item) => {
    return {
      filePath: item.objectKey,
      lastModified: item.lastModified,
      contentLength: item.originalContentLength,
      contentLengthStr: item.contentLength,
    };
  });
  emit('getSelectedData', res);
};

let flag = false; // 只显示当前项目的桶对象

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId && !flag) {
      flag = true;
      handleSearch();
    } else if (app.projectInfo?.projectId && flag) {
      returnBucketList(); // 切换项目，返回桶列表
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.bucket-object-container {
  padding: 20px;
  height: 100%;
  &.isPublishReview{
    height: auto;
    padding: 0;
    .bucket-object-main {
      padding: 0;
    }
  }

  .back-icon {
    display: flex;
    font-size: 14px;
    width: 70px;
    cursor: pointer;
    margin-bottom: 12px;
    &:hover {
      color: #5e7ce0;
    }
  }
  .bucket-object-main {
    padding: 20px;
    background-color: #ffffff;
    border-radius: 4px;
    height: calc(100% - 32px);
    .top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      &.breadcrumb{
        justify-content: flex-start;
        .el-button{
          padding: 0;
          margin-right: 8px;
          &:hover{
            background-color: transparent;
          }
        }
      }
    }
  }

  .object-name {
    display: flex;
    align-items: center;

    img {
      margin-right: 5px;
    }
  }

  .path-item {
    cursor: pointer;
    max-width: 250px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 14px;
    text-decoration: none;
    color: #191919;
    line-height: 20px;
  }

  .active-item {
    font-weight: 600;
  }
}

.pagination-common {
  display: flex;
  align-items: center;

  .page-more {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.dialog-footer {
  display: flex;
  justify-content: center;
  align-items: center;
}

.pointer {
  cursor: pointer;
}
</style>
