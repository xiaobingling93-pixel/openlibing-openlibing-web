<template>
  <template v-if="routeType === 'table'">
    <div class="pr-manage-container">
      <div class="filter">
        <div class="select-filter">
          <el-form ref="formRef" :model="formData" inline>
            <el-form-item label="仓库所属空间" prop="owner">
              <el-select size="default" style="width: 250px" v-model="formData.owner" @change="changeOwner">
                <el-option v-for="item in ownerList" :key="item" :value="item.value" :label="item.label"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="代码仓" prop="repo">
              <el-select size="default" style="width: 250px" v-model="formData.repo" @change="changeRepo">
                <el-option v-for="item in repoList" :key="item.repoId" :value="item.repoName" :label="item.repoName"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="状态" prop="state">
              <el-select size="default" style="width: 250px" v-model="formData.state" @change="changeState">
                <el-option v-for="item in stateList" :key="item" :value="item.value" :label="item.label"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="标题检索" prop="search">
              <el-tooltip content="仅支持对开启状态的PR进行标题检索" placement="top" trigger="hover" :disabled="formData.state === 'open'">
                <el-input v-model="formData.search" :disabled="formData.state !== 'open'"
                          placeholder="搜索 pull request" style="width: 300px" clearable
                          @change="handleSizeChange(10)" @clear="handleSizeChange(10)">
                  <template #suffix>
                    <el-icon class="cu-pointer" @click="handleSizeChange(10)"><Search /></el-icon>
                  </template>
                </el-input>
              </el-tooltip>
            </el-form-item>
          </el-form>
        </div>
        <div class="refresh-btn">
          <el-button type="primary" :icon="Refresh" @click="searchPr" circle></el-button>
        </div>
      </div>
      <div class="result-table">
        <el-table ref="resultTable" :data="tableData" max-height="calc(100vh - 200px)"
                  header-cell-class-name="center-cell" fit stripe>
          <template #empty>
            <Empty />
          </template>
          <el-table-column label="标题" prop="title" show-overflow-tooltip>
            <template #default="scope">
              <a @click="toDetail(scope.row)">{{ scope.row.title }}</a>
            </template>
          </el-table-column>
          <el-table-column label="PR链接" prop="html_url" show-overflow-tooltip>
            <template #header>
              <div class="dis-flex">
                <span>PR链接</span>
                <el-tooltip effect="light" trigger="click" placement="bottom">
                  <template #content>
                    <el-input v-model="prId" style="width: 130px" size="small"
                              placeholder="输入PR ID进行检索" @change="searchById"/>
                  </template>
                  <el-icon class="ml-10 cu-pointer"><search /></el-icon>
                </el-tooltip>
              </div>
            </template>
            <template #default="scope">
              <a @click="goToNotice(scope.row.html_url)" target="_blank">{{ scope.row.html_url }}</a>
            </template>
          </el-table-column>
          <el-table-column label="创建人" column-key="author" width="180px">
            <template #header>
              <div class="dis-flex" :class="{ 'hasFilter': !!formData.author }">
                <span>创建人</span>
                <el-popover ref="memberPopover" placement="bottom" trigger="click">
                  <template #reference>
                    <el-icon class="ml-10"><Filter /></el-icon>
                  </template>
                  <el-input v-model="filterKey" size="small" placeholder="请输入内容"/>
                  <div class="custom-filter">
                    <div v-for="member in filterMemberList" :key="member.value" class="custom-member"
                         :class="{ 'checked': formData.author === member.value }" :title="member.text"
                         @click="filterCreator(member)">{{ member.text }}</div>
                  </div>
                </el-popover>
              </div>
            </template>
            <template #default="scope">
              <span>{{ scope.row?.user?.name }}</span>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" prop="created_at" width="180px"></el-table-column>
          <el-table-column label="门禁检查项" width="150px" align="center">
            <template #default="scope">
              <el-tooltip placement="right" effect="light" trigger="hover"
                          popper-class="cooperate-table" :show-after="200"
                          :disabled="getBuildStatus(scope.row).status === 'none'">
                <template #content>
                  <el-table :data="scope.row.buildChecks" fit stripe header-cell-class-name="sub-center-cell">
                    <el-table-column label="检查项" prop="title" align="center" width="120px" show-overflow-tooltip></el-table-column>
                    <el-table-column label="状态" prop="state" align="center">
                      <template #default="subScope">
                        <el-icon :class="{'success-icon': subScope.row.state === 'success', 'failed-icon': subScope.row.state !== 'success'}">
                          <circle-check-filled v-if="subScope.row.state === 'success'" />
                          <warn-triangle-filled v-else />
                        </el-icon>
                      </template>
                    </el-table-column>
                    <el-table-column label="操作" align="center">
                      <template #default="subScope">
                        <a @click="goToNotice(subScope.row.url)" type="primary">链接</a>
                      </template>
                    </el-table-column>
                  </el-table>
                </template>
                <span class="build-status" :class="getBuildStatus(scope.row).status">{{ getBuildStatus(scope.row).text }}</span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column label="评审">
            <el-table-column label="Committer" width="350px">
              <template #default="scope">
                <div class="dis-flex">
                  <el-tooltip placement="top" effect="light" :show-after="200">
                    <template #content>
                      <div style="max-height: 100px">
                        <div v-for="item in scope.row.assignees" :key="item.name"> {{ item.name }}</div>
                      </div>
                    </template>
                    <div v-if="scope.row?.assignees?.length > 0" class="committer-tag">
                      <div v-for="item in scope.row.assignees" :key="item.name">
                        <div class="tag" :class="{'success': item.accept}"
                             :style="{'background-color': getRandomColor(item.name)}">
                          {{ getNameTag(item.name) }}
                        </div>
                      </div>
                    </div>
                  </el-tooltip>
                  <div>
                    <template v-if="getAcceptStatus(scope.row, 'assignees')">
                      <el-icon class="success-icon"><circle-check /></el-icon>
                      <span class="ml-5">已完成</span>
                    </template>
                    <template v-else>
                      <el-icon class="progress-icon"><pie-chart /></el-icon>
                      <span class="ml-5">进行中</span>
                    </template>
                    <span>{{ `( ${scope.row.assignees.filter(item => item.accept).length} / ${scope.row?.assignees_number} )` }}</span>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="Tester" width="350px">
              <template #default="scope">
                <div class="dis-flex">
                  <el-tooltip placement="top" effect="light" :show-after="200">
                    <template #content>
                      <div style="max-height: 100px">
                        <div v-for="item in scope.row.testers" :key="item.name"> {{ item.name }}</div>
                      </div>
                    </template>
                    <div v-if="scope.row?.testers?.length > 0" class="committer-tag">
                      <div v-for="item in scope.row.testers" :key="item.name">
                        <div class="tag" :class="{'success': item.accept}"
                             :style="{'background-color': getRandomColor(item.name)}">
                          {{ getNameTag(item.name) }}
                        </div>
                      </div>
                    </div>
                  </el-tooltip>
                  <div>
                    <template v-if="getAcceptStatus(scope.row, 'testers')">
                      <el-icon class="success-icon"><circle-check /></el-icon>
                      <span class="ml-5">已完成</span>
                    </template>
                    <template v-else>
                      <el-icon class="progress-icon"><pie-chart /></el-icon>
                      <span class="ml-5">进行中</span>
                    </template>
                    <span>{{ `( ${scope.row.testers.filter(item => item.accept).length} / ${scope.row?.testers_number} )` }}</span>
                  </div>
                </div>

              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column label="状态" prop="state" width="150px" align="center">
            <template #default="scope">
              <span class="state-text" :class="scope.row.state">{{ stateMap[scope.row.state] }}</span>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination background style="margin-top: 20px; float: right;" :current-page="pageInfo.page"
                       :page-size="pageInfo.per_page" :page-sizes="[10, 20, 30, 50]"
                       layout="sizes, prev, next, slot" :total="total" @size-change="handleSizeChange"
                       @current-change="handleCurrentChange">
          <template #default>
            <a @click="handleSizeChange(pageInfo.per_page)" class="ml-10">首页</a>
            <span style="margin-left: 10px; margin-right: 20px">页码</span>
            <el-input disabled v-model="pageInfo.page" style="width: 50px"></el-input>
          </template>
        </el-pagination>
      </div>
    </div>
  </template>
  <template v-else>
    <pr-detail :detail-row="detailRow" @go-back="backToList"></pr-detail>
  </template>
</template>

<script setup>

import { computed, reactive, ref, watch } from 'vue';
import {
  CircleCheckFilled,
  Search,
  WarnTriangleFilled,
  Refresh,
  CircleCheck,
  PieChart,
  Filter
} from '@element-plus/icons-vue';
import Empty from '@/components/Empty.vue';
import { useAppStore } from '@/stores/app';
import {
  checkGiteeToken,
  queryGiteePr,
  queryPlatformOwner,
  queryPrDetail,
  queryRepo,
  queryRepoMember,
} from '@/api/api';
import { goToNotice } from '@/utils/until.js';
import PrDetail from '@/views/PRManage/prDetail.vue';
import { ElMessageBox } from 'element-plus';

const app = useAppStore();
const stateMap = {
  'open': '开启的',
  'merged': '已合并',
  'closed': '已关闭',
}
const stateList = [
  {
    value: 'all',
    label: '全部'
  },
  {
    value: 'open',
    label: '开启的'
  },
  {
    value: 'merged',
    label: '已合并'
  },
  {
    value: 'closed',
    label: '已关闭'
  },
]

const projectId = computed(() => {
  return app.projectInfo?.projectId;
});
const total = computed(() => {
  let total = Number(pageInfo.page) * Number(pageInfo.per_page) + 1
  if(tableData.value.length < pageInfo.per_page) {
    total = Number(pageInfo.page - 1) * Number(pageInfo.per_page) + tableData.value.length
  }
  return total
})

const formData = reactive({
  owner: '',
  repo: '',
  author: '',
  state: 'open',
  search: ''
})
const tableData = ref([])
const pageInfo = reactive({
  page: 1,
  per_page: 10
})
const ownerList = ref([])
const repoList = ref([])
const memberList = ref([])
const routeType = ref('table')
const detailRow = ref({})
const prId = ref()
const filterKey = ref()
const memberPopover = ref()

const filterMemberList = computed(() => {
  if(filterKey.value) {
    return memberList.value.filter(item => item.value.includes(filterKey.value))
  }else {
    return memberList.value
  }
})

watch(projectId, async (value) => {
  if(value) {
    await queryAllData()
  }
},{ immediate: true })

async function searchById() {
  if(!prId.value) {
    await searchPr()
    return
  }
  await queryPrDetail(
    {
      data: {
        owner: formData.owner,
        repo: formData.repo,
      }
    },
    {
      restfulParams: {
        projectId: projectId.value,
        number: prId.value
      },
    }
  ).then(res => {
    const { code, data, msg } = res
    if (code === 200) {
      tableData.value = data ? [{...data}] : []
    }
  })
}

function searchPr() {
  const param = {
    ...formData,
    ...pageInfo,
  };
  prId.value = ''
  queryGiteePr(
    {
      data: { ...param },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    }).then(res => {
    const { code, data, msg } = res;
    if(code === 200) {
      tableData.value = data
    }
  });
}

function handleSizeChange(val) {
  pageInfo.per_page = val
  pageInfo.page = 1
  searchPr()
}

function handleCurrentChange(val) {
  pageInfo.page = val
  searchPr()
}

function filterCreator(member) {
  formData.author = member.value === formData.author ? '' : member.value
  pageInfo.per_page = 10
  pageInfo.page = 1
  memberPopover.value.hide()
  searchPr()
}

function getNameTag(name) {
  return name.charAt(0).toUpperCase()
}

function getRandomColor(item) {
  const first = getNameTag(item).charCodeAt();
  const colors = ['#7693F5','#FFD138','#FF8B87']
  const index = first % 3
  return colors[index];
}

function getAcceptStatus(row, key) {
  const acceptList = row[key].filter(item => item.accept)
  return acceptList.length >= row[`${key}_number`]
}

function getBuildStatus(row) {
  const result = {
    status: 'none',
    text: '无流水线门禁信息'
  }
  if(!row?.buildChecks || row?.buildChecks.length === 0) {
    return result
  }
  let hasFailed = row.buildChecks.find(item => item.state !== 'success')
  if(!hasFailed){
    result.status = 'success'
    result.text = '成功'
  } else {
    result.status = 'failed'
    result.text = '失败'
  }
  return result
}

async function changeOwner() {
  await queryRepoList()
  queryMember()
  changeState()
}

function changeRepo() {
  queryMember()
  changeState()
}

function changeState() {
  formData.search = ''
  pageInfo.page = 1
  pageInfo.per_page = 10
  searchPr()
}

async function queryOwners() {
  await queryPlatformOwner(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then(res => {
    const { code, data, msg } = res
    if(code === 200){
      ownerList.value = data.map(item => {
        return {
          value: item,
          label: item
        }
      })
      formData.owner = data[0]
    }
  });
}

async function queryRepoList() {
  await queryRepo(
    {
      data: {
        projectId: app.projectInfo?.projectId,
        platformOwner: formData.owner,
        pageSize: 200,
        pageNum: 1,
        assumePr: '1'
      }
    }
  ).then(res => {
    const { code, data, msg } = res
    if(code === 200) {
      repoList.value = data.list
      formData.repo = data.list?.[0]?.repoName
    }
  })
}

function queryMember() {
  if(!formData.repo || !formData.owner) {
    memberList.value = []
    return
  }
  queryRepoMember({
    params: {
      projectId: app.projectInfo?.projectId,
      repoName: formData.repo,
      owner: formData.owner,
    }
  }).then(res => {
    const { code, data, msg } = res
    if(code === 200){
      memberList.value = data?.map(item => {
        return {
          text: item.name,
          value: item.name
        }
      })
      formData.author = ''
    }
  })
}

function toDetail(row) {
  detailRow.value = {
    ...formData,
    ...row
  }
  routeType.value = 'detail'
}

function backToList() {
  routeType.value = 'table'
  searchPr()
}

async function checkGiteeLogin() {
  return await checkGiteeToken();
}

async function queryAllData() {
  if(!app.checkGitee()) {
    return
  }
  if(!await checkGiteeLogin()) {
    await ElMessageBox.alert('该功能需要前往gitee授权，是否前往？', '通知', {
      confirmButtonText: '确认',
      callback: action => {
        if (action === 'confirm') {
          window.location.href = `/gateway/platform/account/bind/gitee?redirect=${window.location.href}`
        }
      }
    });
    return
  }
  await queryOwners()
  await queryRepoList()
  searchPr()
  queryMember()
}


</script>

<style scoped lang="less">
.dis-flex {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
}
.ml-5 {
  margin-left: 5px;
}
.ml-10 {
  margin-left: 10px;
}
.cu-pointer {
  cursor: pointer;
}
.pr-manage-container {
  padding: 10px;
  .filter {
    display: flex;
    justify-content: space-between;
    .select-filter {
      :deep(.el-form-item) {
        margin-bottom: 0;
      }
      .clear-filter {
        margin-left: 10px;
        display: flex;
        align-items: center;
        &:hover {
          color: #1d77d2;
        }
        .clear-icon {
          font-size: 16px;
          margin-right: 5px;
        }
      }
    }
  }
  :deep(.result-table) {
    margin-top: 10px;
    .center-cell {
      .cell {
        line-height: 15px;
        display: flex;
        justify-content: center;
      }
    }
    .committer-tag {
      display: flex;
      width: 25%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      justify-content: flex-end;
      cursor: pointer;
      .tag {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 25px;
        height: 25px;
        border-radius: 50%;
        color: white;
        margin-left: 10px;
      }
      .success {
        &:after {
          content: "\e60f";
          color: #43d03c;
          font-family: "iconfont",serif;
          position: absolute;
          font-size: 14px;
          margin-top: 20px;
          margin-left: 20px;
        }
      }
    }
    .build-status {
      cursor: pointer;
      &.success {
        color: #43d03c;
      }
      &.failed {
        color: #f14333;
      }
    }
    .success-icon {
      color: #43d03c;
      vertical-align: middle;
      font-size: 16px;
    }
    .progress-icon {
      color: #dc935c;
      vertical-align: middle;
      font-size: 16px;
    }
    .state-text {
      &.open {
        color: #409eff;
      }
      &.merged {
        color: #43d03c;
      }
      &.closed {
        color: #f14333;
      }
    }
    .hasFilter {
      color: #5e7ce0;
    }
    a {
      color: #5e7ce0;
      &:hover {
        cursor: pointer;
        text-decoration: underline;
      }
    }
  }
}
</style>
<style lang="less">
.cooperate-table {
  padding: 0;
  .sub-center-cell {
    .cell {
      display: block !important;
    }
  }
  .success-icon {
    color: #43d03c;
    vertical-align: middle;
    font-size: 16px;
  }
  .failed-icon {
    color: #f14333;
    vertical-align: middle;
    font-size: 16px;
  }
  a {
    color: #5e7ce0;
    &:hover {
      cursor: pointer;
      text-decoration: underline;
    }
  }
}
.custom-filter {
  margin-top: 10px;
  max-height: 250px;
  overflow: auto;
  .custom-member {
    padding: 5px 5px;
    max-width: 130px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    &:hover {
      color: #000000d9;
      background-color: #fe73000d;
    }
    &.checked {
      color: #000000d9;
      background-color: #fe73000d;
    }
  }
}

</style>