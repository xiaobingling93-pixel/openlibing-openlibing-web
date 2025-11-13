<template>
  <div class="list-container">
    <div class="sbom-config-head">
      <div class="subTitle bottom-border">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        <span class="title" :class="{ 'border-right': !!productName }">制品信息</span>
        <el-button link v-if="!!productName && productConfigList?.length > 0" class="product-name" @click="showQuery = !showQuery">
          {{ productName }}
          <el-icon style="margin-left: 5px">
            <ArrowDown v-if="!showQuery" />
            <ArrowUp v-else />
          </el-icon>
        </el-button>
      </div>
      <div v-if="showQuery && productConfigList?.length > 0" class="header-form">
        <div>
          <el-form ref="productFormRef" :model="formData" label-position="left"
                   label-width="auto" :rules="rules" inline>
            <el-form-item
              v-for="(item, key) in productConfigList"
              :key="key"
              :label="item.label + '：'"
              :prop="item.name"
            >
              <FormItem
                :formData="formData"
                :data="item"
                @handleChange="
                (val, data, name) => {
                  productFormChange(val, data, name, key);
                }
              "
              >
              </FormItem>
            </el-form-item>
          </el-form>
        </div>
        <div class="footer-btn">
          <el-button type="primary" @click="queryProductName">确认</el-button>
          <el-button @click="reset">重置</el-button>
        </div>
      </div>
    </div>
    <div ref="contentTable" class="sbom-config-content">
      <div class="list-header bottom-border">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          <span class="title">软件成分数据</span>
        </div>
        <div class="search-params">
          <div class="query-item">
            <el-select v-model="queryInfo.licenseId" style="width: 200px" @change="handleCurrentChange(1)"
                       clearable filterable placeholder="请选择License类型">
              <el-option
                v-for="(item, itemIndex) in licenseIds"
                :key="itemIndex"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>
          <div class="query-item">
            <el-select v-model="queryInfo.licenseType" style="width: 200px" @change="handleCurrentChange(1)"
                       clearable placeholder="请选择License成分">
              <el-option
                v-for="(item, itemIndex) in licenseList"
                :key="itemIndex"
                :label="item.label"
                :value="item.prop"
              />
            </el-select>
          </div>
          <div class="query-item">
            <el-select v-model="queryInfo.vulSeverity" style="width: 200px" @change="handleCurrentChange(1)"
                       clearable placeholder="请选择漏洞级别">
              <el-option
                v-for="(item, itemIndex) in vulSeverityList"
                :key="itemIndex"
                :label="item.label"
                :value="item.prop"
              />
            </el-select>
          </div>
          <div class="query-item">
            精准查询
            <el-switch v-model="queryInfo.isExactly" style="margin: 5px;"
                       inline-prompt active-text="是" inactive-text="否" />
          </div>
          <div class="query-item" style="width: 300px">
            <el-input
              v-model="queryInfo.packageName"
              placeholder="输入package名称，按enter键搜索"
              :prefix-icon="Search"
              clearable
              @clear="handleCurrentChange(1)"
              @keyup.enter="handleCurrentChange(1)"
            />
          </div>
        </div>
      </div>
      <div class="content-table">
        <el-table
          ref="singleTableRef"
          :data="tableData"
          border
          highlight-current-row
        >
          <template #empty>
            <Empty />
          </template>

          <el-table-column
            fixed
            type="index"
            label="编号"
            width="70"
            :index="indexCounter"
          />

          <el-table-column
            fixed
            prop="name"
            label="软件包名称"
            width="250"
            show-overflow-tooltip
          >
            <template #default="scope">
              <img src="@/assets/images/sbom/package.png" alt="" />
              <span class="ml-5">{{ scope.row.name }}</span>
            </template>
          </el-table-column>

          <el-table-column
            prop="version"
            label="版本(epoch:version-release)"
            width="250"
            show-overflow-tooltip
            v-if="isOpenEuler"
          />
          <el-table-column
            prop="version"
            label="版本"
            width="250"
            show-overflow-tooltip
            v-else
          >
            <template #default="scope">
              <img src="@/assets/images/sbom/package.png" alt="" />
              <span class="ml-5">{{ scope.row.version }}</span>
            </template>
          </el-table-column>

          <el-table-column
            prop="licenseConcluded"
            label="漏洞风险数值"
            width="550"
          >
            <template #default="scope">
              <div class="vul-btnList">
                <template v-for="(vul, idx) in vluProps" :key="idx">
                  <div
                    v-if="scope.row.statistics && (scope.row.statistics[vul.prop] || scope.row.statistics[vul.prop] === 0)"
                    :class="['vulBtns', 'vul' + idx, { vulZero: scope.row.statistics[vul.prop] === 0 }]"
                    @click="openVulnDialog(scope.row, vul, scope.row.statistics[vul.prop])">
                    <span class="txt">{{ vul.label }}</span>
                    <span class="num">{{ scope.row.statistics[vul.prop] }}</span>
                  </div>
                </template>
              </div>
            </template>
          </el-table-column>

          <el-table-column
            prop="licenseConcluded"
            label="License"
            min-width="200"
            :formatter="NoAssertionFormat"
          >
            <template #default="scope">
              <template v-if="scope.row.licenses && scope.row.licenses.length">
                <div class="cellBox">
                  <template
                    v-for="(license, idx) in scope.row.licenses"
                    :key="idx"
                  >
                    <el-tooltip
                      v-if="license.licenseName"
                      effect="dark"
                      :content="license.licenseName"
                      placement="top"
                    >
                      <div
                        class="licenseItem"
                        :class="{ canClick: license.licenseUrl }"
                        @click="goPath(license)"
                      >
                        <span :class="['dot', license.legal ? 'green' : 'red']" />
                        <span class="txt">{{ license.licenseId }}</span>
                      </div>
                    </el-tooltip>
                    <div
                      v-else
                      class="licenseItem"
                      :class="{ canClick: license.licenseUrl }"
                      @click="goPath(license)"
                    >
                      <span :class="['dot', license.legal ? 'green' : 'red']" />
                      <span class="txt">{{ license.licenseId }}</span>
                    </div>
                  </template>
                </div>
              </template>
              <span v-else>--</span>
            </template>
          </el-table-column>

          <el-table-column
            prop="supplier"
            label="Supplier"
            min-width="200"
            show-overflow-tooltip
            :formatter="NoAssertionFormat"
          />

          <el-table-column fixed="right" width="100" label="更多">
            <template #default="scope">
              <el-button link type="primary" @click="goDetail(scope.row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          class="mt-10"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :page-size="pageInfo.pageSize"
          :page-sizes="[10, 20, 30]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pageInfo.total"
        ></el-pagination>
      </div>
    </div>
    <el-dialog
      title="漏洞详情列表"
      v-if="showVulnDialog"
      v-model="showVulnDialog"
      :close-on-click-modal="false"
      width="80%"
    >
      <div style="height: 627px">
        <SbomVulnerabilityTable
          :productName="productName"
          :severity="vulnSeverity"
          :packageId="packageId"
          isByProductName
        />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>

import {computed, nextTick, onActivated, reactive, ref, watch} from "vue";
import Empty from "@/sca/src/components/Empty.vue";
import FormItem from "../components/ProductFormItem";
import {ArrowDown, ArrowUp, Search} from "@element-plus/icons-vue";
import {
  NoAssertionFormat,
  vulSeverityList,
  vluProps,
  licenseList,
  formatVulSeverity
} from '../common'
import { useAppStore } from "@/stores/app.js";
import { useRouter } from "vue-router";
import { goToNotice } from "@/utils/until.js";
import SbomVulnerabilityTable from "@/views/SbomManagement/components/SbomVulnerabilityTable.vue";
import {
  queryProductAttr,
  queryProductConfig,
  queryProductStatisticsAxios, querySbomPackages
} from "@/api/sbom/api.js";
import {ElMessage} from "element-plus";
import useRouterActive from '@/hooks/routerActive.js';

const app = useAppStore()
const router = useRouter()
const active = useRouterActive();

const productFormRef = ref()
const formData = ref({})
const rules = ref({})
const showQuery = ref(true)
const licenseIds = ref()
const queryInfo = reactive({
  licenseId: '',
  licenseType: '',
  vulSeverity: '',
  isExactly: false,
  packageName: ''
})
const tableData = ref()
const pageInfo = reactive({
  pageSize: 10,
  pageNum: 1,
  total: 0
})
const contentTable = ref()
const productConfigList = ref()
const productName = ref()

const projectName = computed(() => app.projectInfo.projectName)

const isOpenEuler = computed(() => {
  return app.prejectInfo?.productName.includes('openEuler')
})

const projectId = ref('')

onActivated(() => {
  if (projectId.value && projectId.value !== app.projectInfo?.projectId) {
    projectId.value = app.projectInfo?.projectId
    reset()
    queryConfig()
  }
})

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      if (!active.value) {
        return
      }
      projectId.value = app.projectInfo?.projectId
      reset()
      queryConfig()
    }
  },
  {
    immediate: true,
  },
);

function indexCounter(index) {
  return index + (pageInfo.pageNum - 1) * pageInfo.pageSize + 1;
}

async function queryProductName() {
  await productFormRef.value.validate();
  const res = await queryProductAttr({
    data: {
      ...formData.value
    },
    params: {
      productType: projectName.value
    }
  })
  if (res.code === 200) {
    productName.value = res?.data?.name;
    showQuery.value = false
    queryList();
    queryProductStatistics()
  } else {
    ElMessage.error('获取软件包信息失败')
  }
}

function queryProductStatistics() {
  queryProductStatisticsAxios({
    params: {
      productName: productName.value
    }
  }).then(res => {
    if (res.code === 200) {
      licenseIds.value = res?.data
    }
  })
}

function queryList() {
  if (!productName.value) {
    return
  }
  const param = {
    page: pageInfo.pageNum - 1,
    size: pageInfo.pageSize,
    productName: productName.value,
  }
  if (queryInfo.packageName) {
    param.packageName = queryInfo.packageName
    param.isExactly = queryInfo.isExactly
  }
  if(queryInfo.licenseType) {
    let prop
    let val
    if(pageInfo.licenseType === 'legalLicense' || pageInfo.licenseType === 'ilegalLicense') {
      prop = 'isLegalLicense'
      val = (queryInfo.licenseType === 'legalLicense')
    } else {
      prop = queryInfo.licenseType
      val = true
    }
    param[prop] = val
  }
  if(queryInfo.vulSeverity) {
    param.vulSeverity = queryInfo.vulSeverity
  }
  if(queryInfo.licenseId) {
    param.licenseId = queryInfo.licenseId
  }
  querySbomPackages({
    params: { ...param }
  }).then(res => {
    if (res.code === 200) {
      tableData.value = res?.data?.content || []
      pageInfo.total = res?.data?.totalElements || 0
    } else {
      tableData.value = []
      pageInfo.total = 0
    }
  }).catch(() => {
    tableData.value = []
    pageInfo.total = 0
  })
}

function handleSizeChange(val) {
  pageInfo.pageNum = 1
  pageInfo.pageSize = val
  queryList()
}

function handleCurrentChange(val) {
  pageInfo.pageNum = val || 1
  queryList()
}

function productFormChange(val, data, name, index) {
  if (index === 0) {
    formData.value = {};
    formData.value[name] = val;
  }
  if (val) {
    if (data[val] && data[val].name) {
      productConfigList.value?.splice(index + 1, 1, data[val]);
      productConfigList.value = productConfigList.value?.slice(0, index + 2);
    } else {
      productConfigList.value = productConfigList.value?.slice(0, index + 1);
    }
  } else {
    productConfigList.value = productConfigList.value?.slice(0, index + 1);
  }
  formatFormData(data[val], index);
}

function formatFormData(data, index) {
  if (data && data.name) {
    const keys = Object.keys(data.valueToNextConfig);
    formData.value[data.name] = keys.length && keys.length === 1 ? keys[0] : "";
    rules.value[data.name] = [
      {
        required: true,
        message: `${data.label}必选`,
      },
    ];
    if (data.valueToNextConfig) {
      if (keys.length && keys.length === 1) {
        const val = data.valueToNextConfig[keys[0]];
        productFormChange(
          keys[0],
          data.valueToNextConfig,
          val.name,
          index + 1
        );
      }
    }
  }
}

async function queryConfig() {
  if (!projectName.value) {
    return
  }
  try {
    const res = await queryProductConfig({
      params: {
        productType: projectName.value
      }
    })
    if (res.code === 200) {
      productConfigList.value = res?.data?.name ? [res?.data] : [];
      formatFormData(res?.data, 0);
      showQuery.value = true
      if (productConfigList.value?.length === 0) {
        ElMessage.error('不存在制品SBOM信息')
      }
    } else {
      productConfigList.value = [];
    }
    productName.value = '';
    nextTick(() => {
      resetProductForm();
    });
  } catch (e) {
    productConfigList.value = [];
  }

}

function reset() {
  formData.value = {};
  pageInfo.pageSize = 10
  pageInfo.pageNum = 1
  pageInfo.total = 0
  productName.value = ''
  resetProductForm();
  tableData.value = []
  showQuery.value = true
}

function resetProductForm() {
  if (productFormRef.value) {
    productFormRef.value.resetFields();
  }
}

function goPath(item) {
  if(item.licenseUrl) {
    goToNotice(item.licenseUrl)
  }
}

const vulnSeverity = ref()
const packageId = ref()
const showVulnDialog = ref(false)

function openVulnDialog(row, item, num) {
  if(!item || num === 0) return
  vulnSeverity.value = formatVulSeverity(item.label)
  packageId.value = row.id
  showVulnDialog.value = true
}

function goDetail(row) {
  router.push({
    name: 'sbomManageDetail',
    query: { packageId: row.id, productName: productName.value, projectId: app.projectInfo.projectId }
  })
}
</script>

<style scoped lang="less">
.mt-10 {
  margin-top: 10px;
}
.ml-5 {
  margin-left: 5px;
}

.list-container {
  height: 100%;
  overflow: auto;
  display: flex;
  flex-direction: column;

  .subTitle {
    display: flex;
    align-items: center;

    .icons {
      padding-top: 3px;
      margin-right: 8px;

      span {
        display: inline-block;
        width: 14px;
        height: 14px;
        border-radius: 50%;

        &.blue {
          background: #1890ff;
        }

        &.black {
          background: #333;
          margin-left: -5px;
        }
      }
    }

    .title {
      font-size: 16px;
      font-weight: 700;
    }

    .border-right {
      padding-right: 10px;
      border-right: 1px solid #eef0f1;
    }

    .product-name {
      margin-left: 10px;
      cursor: pointer;
    }
  }

  .bottom-border {
    padding-bottom: 10px;
    border-bottom: 1px solid #eef0f1;
  }

  .sbom-config-head {
    background-color: #fff;
    padding: 20px;
    border-radius: 6px;
    border-bottom: 2px solid #eef0f1;

    .header-form {
      margin-top: 10px;

      :deep(.form-radio) {
        .el-radio-button__inner {
          min-width: 75px;
        }
      }
    }

    .footer-btn {
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }

  .sbom-config-content {
    display: flex;
    flex-direction: column;
    background-color: #fff;
    margin-bottom: 10px;
    padding: 20px;
    border-radius: 6px;
    flex: 1;
    min-height: 0;

    .list-header {
      display: flex;
      align-items: center;

      .search-params {
        display: flex;
        align-items: center;
        .query-item {
          display: flex;
          align-items: center;
          margin-left: 10px;
        }
      }
    }

    .content-table {
      flex: 1;
      overflow: hidden;
      margin-top: 10px;

      :deep(.cell) {
        white-space: nowrap;
      }

      .el-table {
        height: calc(100% - 50px);
        &__body-wrapper {
          flex: 1;
          overflow-y: auto;
        }
      }

      .vul-btnList {
        display: flex;
        align-items: center;
        padding: 5px 0;

        .vulBtns {
          font-size: 14px;
          margin-right: 10px;
          height: 24px;
          line-height: 24px;
          cursor: pointer;
          .txt{
            color: #fff;
            display: inline-block;
            padding: 0 5px 0 10px;
            border-radius: 11px 0 0 11px;
            border: 1px solid #BDBFD1;
            background-color: #BDBFD1;
          }
          .num{
            display: inline-block;
            padding: 0 10px 0 7px;
            border-radius: 0px 11px 11px 0px;
            border: 1px solid #BDBFD1;
            color: #BDBFD1;
            min-width: 34px;
            text-align: center;
          }
          &.vul0{
            .txt{
              background-color: #FF0000;
              border-color: #FF0000;
            }
            .num{
              color: #FF0000;
              border-color: #FF0000;
            }
          }
          &.vul1{
            .txt{
              background-color: #FF9126;
              border-color: #FF9126;
            }
            .num{
              color: #FF9126;
              border-color: #FF9126;
            }
          }
          &.vul2{
            .txt{
              background-color: #EFCE18;
              border-color: #EFCE18;
            }
            .num{
              color: #EFCE18;
              border-color: #EFCE18;
            }
          }
          &.vul3{
            .txt{
              background-color: #67D68C;
              border-color: #67D68C;
            }
            .num{
              color: #67D68C;
              border-color: #67D68C;
            }
          }
          &.vul4{
            .txt{
              background-color: #B5E1FF;
              border-color: #B5E1FF;
            }
            .num{
              color: #B5E1FF;
              border-color: #B5E1FF;
            }
          }
          &.vul5{
            .txt{
              background-color: #9402ff;
              border-color: #9402ff;
            }
            .num{
              color: #9402ff;
              border-color: #9402ff;
            }
          }
          &.vulZero{
            cursor: default;
            .txt{
              background-color: #BDBFD1;
              border-color: #BDBFD1;
            }
            .num{
              color: #BDBFD1;
              border-color: #BDBFD1;
            }
          }
        }
      }

      .licenseItem{
        height: 32px;
        line-height: 30px;
        padding: 0 10px;
        border: 1px solid #E5E5E5;
        border-radius: 8px;
        font-size: 14px;
        color: #000000;
        margin-right: 10px;
        &.canClick{
          cursor: pointer;
        }
        .dot{
          display: inline-block;
          width: 8px;
          height: 8px;
          background-color: #626CD9;
          border-radius: 50%;
          margin-right: 5px;
          &.green{
            background-color: #67D68C;
          }
          &.red{
            background-color: #FF0000;
          }
        }
      }

      .cellBox{
        width: 100%;
        overflow-x: auto;
        display: flex;
        align-items: center;
      }
    }
  }
}
</style>
