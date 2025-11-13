<template>
  <div class="upstream-container sbom-container">
    <div
      v-for="part in config"
      :key="part.prop"
      class="package-main"
    >
      <div class="package-title">
        <div class="title">
          <img src="@/assets/images/sbom/titleIcon2.png" alt="">
          {{ part.title }}
        </div>
        <div class="search">
          <el-input
            v-model="search[part.prop]"
            placeholder="请输入关键字，按enter键搜索"
            :suffix-icon="Search"
            clearable
            @blur="getData"
            @clear="getData"
            @keyup.enter="getData"
            style="width: 300px;"
          />
        </div>
      </div>
      <div class="sbom-table">
        <el-table
          :data="tableData[part.prop]"
          stripe
          border
          highlight-current-row
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column type="index" label="序号" width="80" />
          <el-table-column
            v-for="col in columns[part.prop]"
            :key="col.prop"
            :label="col.label"
            show-overflow-tooltip
          >
            <template #default="scope">
              <a
                v-if="col.link"
                :class="{ link: scope.row.url }"
                @click="goPath(scope.row)"
              >
                {{ scope.row[col.prop] }}
              </a>
              <span v-else>{{ scope.row[col.prop] }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import Empty from "@/sca/src/components/Empty.vue";
import {queryUpstreamAndPatchInfoAxios} from "@/api/sbom/api.js";
import {goToNotice} from "@/utils/until.js";

const route = useRoute()

const config = [
  { title: '上游社区', prop: 'upstream' },
  { title: 'Patch', prop: 'patch' }
]

const columns = {
  upstream: [{ label: 'URL', prop: 'url', link: true }],
  patch: [{ label: 'URL', prop: 'url', link: true }]
}

const search = reactive({ upstream: '', patch: '' })

const tableData = reactive({ upstream: [], patch: [] })

const dataList = reactive({ upstreamList: [], patchList: [] })

const filterTableData = (kw, list) =>
  !kw ? list : list.filter(item =>
    String(item.url).toLowerCase().includes(kw.toLowerCase())
  )

const getData = () => {
  tableData.upstream = filterTableData(search.upstream, dataList.upstreamList)
  tableData.patch = filterTableData(search.patch, dataList.patchList)
}

const queryUpstreamAndPatchInfo = async () => {
  try {
    const res = await queryUpstreamAndPatchInfoAxios({
      params: {
        packageId: route.query.packageId,
      }
    })
    Object.assign(dataList, res?.data || { upstreamList: [], patchList: [] })
    getData()
  } catch (e) {
    Object.assign(dataList, { upstreamList: [], patchList: [] })
  }
}

const goPath = (item) => {
  item.url && goToNotice(item.url)
}

onMounted(() => {
  queryUpstreamAndPatchInfo()
})
</script>

<style lang="less" scoped>
.upstream-container {
  height: 100%;
  display: flex;
  flex-direction: column;

  .package-main {
    max-height: 50%;
    display: flex;
    flex-direction: column;
    padding: 20px 0;
    &:first-child {
      border-bottom: 2px dashed #D9E0ED;
    }

    .package-title {
      height: 32px;
      display: flex;
      align-items: center;
      margin-bottom: 15px;
      padding: 0 20px;

      .search {
        margin-left: 10px;
      }
    }

    .sbom-table {
      flex: 1;
      overflow: hidden;
      padding: 0 20px;

      .el-table {
        height: 100%;
        &__body-wrapper {
          flex: 1;
          overflow-y: auto;
        }
      }

      a {
        color: #4971ff;
        cursor: pointer;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
}
</style>
