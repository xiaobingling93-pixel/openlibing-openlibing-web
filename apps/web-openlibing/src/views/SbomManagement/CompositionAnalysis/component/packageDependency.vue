<template>
  <div class="packageDependency-container sbom-container">
    <div class="row-2x2">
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
              placeholder="请输入 namespace 或 name，按 enter 键搜索"
              style="width: 350px"
              :suffix-icon="Search"
              clearable
              @blur="getData"
              @clear="getData"
              @keyup.enter="getData"
            />
          </div>
        </div>
        <div class="table-wrapper">
          <el-table
            :data="tableData[part.prop]"
            class="table-common"
          >
            <template #empty><Empty /></template>
            <el-table-column type="index" label="编号" width="80" />
            <el-table-column
              v-for="col in columns[part.prop]"
              :key="col.prop"
              :label="col.label"
              show-overflow-tooltip
              :class-name="col.prop === 'qualifiers' ? 'cell-list' : ''"
            >
              <template #default="scope">
                <div v-if="col.prop === 'qualifiers' && scope.row[col.prop]">
                  <div v-for="(v, k) in scope.row[col.prop]" :key="k">
                    <span>{{ k }}: </span><span>{{ v }}</span>
                  </div>
                </div>
                <span v-else>{{ scope.row[col.prop] }}</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import Empty from "@/sca/src/components/Empty.vue";
import {queryPackageBinaryManagement} from "@/api/sbom/api";

const route = useRoute()

const config = [
  { title: 'Package Info', prop: 'packageInfo' },
  { title: 'Module Info', prop: 'module' },
  { title: 'Dependency', prop: 'dependency' },
  { title: 'Runtime Dependency', prop: 'runtime' }
]

const columns = {
  packageInfo: [
    { label: '软件包名', prop: 'pkgName' },
    { label: '包管理类型', prop: 'type' },
    { label: 'name', prop: 'name' },
    { label: 'version', prop: 'version' },
    { label: 'qualifiers', prop: 'qualifiers' }
  ],
  module: [
    { label: '软件包名', prop: 'pkgName' },
    { label: '包管理类型', prop: 'type' },
    { label: 'namespace', prop: 'namespace' },
    { label: 'name', prop: 'name' },
    { label: 'version', prop: 'version' }
  ],
  dependency: [
    { label: '软件包名', prop: 'pkgName' },
    { label: '包管理类型', prop: 'type' },
    { label: 'namespace', prop: 'namespace' },
    { label: 'name', prop: 'name' },
    { label: 'version', prop: 'version' }
  ],
  runtime: [
    { label: '软件包名', prop: 'pkgName' },
    { label: '包管理类型', prop: 'type' },
    { label: 'name', prop: 'name' },
    { label: 'version', prop: 'version' },
    { label: 'qualifiers', prop: 'qualifiers' }
  ]
}

const search = reactive({
  packageInfo: '',
  module: '',
  dependency: '',
  runtime: ''
})

const tableData = reactive({
  packageInfo: [],
  module: [],
  dependency: [],
  runtime: []
})

const dataList = reactive({
  packageList: [],
  provideList: [],
  externalList: [],
  relationshipList: []
})

const transferPurl = (list) => list.filter(e => e.type === 'purl').map(e => ({ ...e.purl, pkgName: e.pkgName }))

const filterTableData = (keyword, list) => {
  const data = transferPurl(list)
  if (!keyword) return data
  const kw = keyword.toLowerCase()
  return data.filter(d =>
    String(d.name).toLowerCase().includes(kw) ||
    String(d.namespace).toLowerCase().includes(kw)
  )
}

const getData = () => {
  tableData.packageInfo = filterTableData(search.packageInfo, dataList.packageList)
  tableData.module = filterTableData(search.module, dataList.provideList)
  tableData.dependency = filterTableData(search.dependency, dataList.externalList)
  tableData.runtime = filterTableData(search.runtime, dataList.relationshipList)
}

const queryPackageBinary = async () => {
  if (!route.query.packageId) {
    return
  }
  try {
    const res = await queryPackageBinaryManagement({
      params: {
        packageId: route.query.packageId,
        binaryType: 'ALL'
      }
    })
    Object.assign(dataList, res?.data || { packageList: [], provideList: [], externalList: [], relationshipList: [] })
    getData()
  } catch (e) {
    Object.assign(dataList, { packageList: [], provideList: [], externalList: [], relationshipList: [] })
  }
}

onMounted(() => {
  queryPackageBinary()
})
</script>

<style lang="less" scoped>
.packageDependency-container {
  height: 100%;
  padding: 20px;
  box-sizing: border-box;

  .row-2x2 {
    display: flex;
    flex-wrap: wrap;
    height: 100%;
    gap: 0;
  }

  .package-main {
    width: 50%;
    height: 50%;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    padding: 0 20px 20px;

    &:nth-child(1) {
      border-right: 2px dashed #d9e0ed;
      border-bottom: 2px dashed #d9e0ed;
      padding-left: 0px;
    }
    &:nth-child(2) {
      border-bottom: 2px dashed #d9e0ed;
      padding-right: 0px;
    }
    &:nth-child(3) {
      padding-top: 10px;
      border-right: 2px dashed #d9e0ed;
      padding-left: 0px;
    }
    &:nth-child(4) {
      padding-top: 10px;
      padding-right: 0px;
    }

    .package-title {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      margin-bottom: 12px;
      .title {
        font-size: 16px;
        font-weight: bold;
        display: flex;
        align-items: center;
        margin-right: 10px;
        img {
          margin-right: 10px;
        }
      }
    }


    .table-wrapper {
      flex: 1 1 0;
      overflow: hidden;
      border: 1px solid #e4e7ed;
      position: relative;
    }
  }
}
</style>
