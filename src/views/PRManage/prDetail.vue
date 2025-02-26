<template>
  <div class="pr-detail-container">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item @click="goBack" :to="{}">Pull Requests</el-breadcrumb-item>
      <el-breadcrumb-item @click="getDetail">详情</el-breadcrumb-item>
    </el-breadcrumb>
    <div class="center-content" v-if="detail">
      <div class="title">
        <span class="id">{{ detail.number }}</span>
        <strong>{{ detail.title }}</strong>
        <el-button type="primary" size="small" :icon="Refresh" class="ml-10" @click="queryData"></el-button>
      </div>
      <div class="dis-flex mt-10">
        <div class="state-icon" :class="detail.state">
          <img :src="pullRequest" alt=""/>
          <span>{{ stateMap[detail.state] }}</span>
        </div>
        <div class="branch dis-flex">
          <el-tag type="info" :closable="false">
            <div class="dis-flex">
              <span>{{ `${detail.head.user.name}:${detail.head.label}` }}</span>
              <el-icon class="branch-icon"><copy-document /></el-icon>
            </div>
          </el-tag>
          <el-icon class="caret-right"><caret-right /></el-icon>
          <el-tag type="info" :closable="false">
            <div class="dis-flex">
              <span>{{ `${detail.base.user.name}:${detail.base.label}` }}</span>
              <el-icon class="branch-icon"><copy-document /></el-icon>
            </div>
          </el-tag>
        </div>
        <div class="dis-flex">
          <el-alert type="error" show-icon class="blank-alert ml-10" :closable="false">
            <template #title>
              <div style="background: white;padding: 0 5px;">
                PR状态不满足合入要求
              </div>
            </template>
          </el-alert>
          <span class="ml-10">不满足原因： {{}}</span>
        </div>

      </div>
      <div class="creator dis-flex">
        <div class="tag" :style="{'background-color': getRandomColor(detail?.user?.name)}">
          {{ getNameTag(detail?.user?.name) }}
        </div>
        <span class="ml-10">{{ detail.user.name }}</span>
        <span class="ml-10">创建于</span>
        <span class="ml-10">{{ detail.created_at }}</span>
      </div>
      <div class="pr-editor">
        <mavon-editor v-if="detail.body" ref="markdown" v-model="detail.body" language="zh" style="max-height:350px;width: 100%;" :subfield="false" defaultOpen="preview"
                      :toolbarsFlag="false" :editable="false" :scrollStyle="false" :navigation="false"
                      :boxShadow="false" :ishljs="true" :imageClick="imgClick" :xssOptions="{
                    whiteList: whiteListObj,
                    stripIgnoreTag: true,
                    stripIgnoreTagBody: ['script']
                  }"></mavon-editor>
        <div v-else class="empty-body">
          <span>暂无描述。</span>
        </div>
      </div>
      <div class="operate-button">
        <el-button :disabled="detail.state !== 'open'" type="info" class="ml-10">关闭</el-button>
        <el-button v-if="detail.state === 'open'" type="success" class="ml-10">合并代码</el-button>
      </div>
      <div class="audit-access">
        <detail-table>
          <template #header>
            <span class="ml-10">此 Pull Request 需要通过一些审核项</span>
            <el-alert :type="getAuditStatus().status" show-icon class="blank-alert ml-10" :closable="false">
              <template #title>
                <div style="background: white;padding: 0 5px;">
                  {{ getAuditStatus().msg }}
                </div>
              </template>
            </el-alert>
          </template>
          <template #main>
            <el-table :data="auditData" header-cell-class-name="center-cell" fit stripe>
              <el-table-column label="类型" prop="type" align="center" width="150px" />
              <el-table-column label="仓库成员" align="center">
                <template #default="scope">
                  <div class="committer-tag">
                    <div v-for="item in scope.row.members" :key="item.name">
                      <el-tooltip :content="item.name" placement="top" effect="light">
                        <div class="tag" :class="{'success': item.accept}"
                             :style="{'background-color': getRandomColor(item.name)}">
                          {{ getNameTag(item.name) }}
                        </div>
                      </el-tooltip>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column align="center" width="100px">
                <template #default="scope">
                  <template v-if="scope.row.name === 'testers'">
                    <el-button v-if="getBtnStatus(scope.row).status"
                               :type="getBtnStatus(scope.row).btnText === '测试通过' ? 'success' : 'warning'"
                               @click="changeTestStatus(getBtnStatus(scope.row).btnText)" >
                      {{ getBtnStatus(scope.row).btnText }}
                    </el-button>
                  </template>
                  <template v-else>
                    <el-button v-if="getBtnStatus(scope.row).status" type="primary" @click="goToNotice(detail.html_url)">去捡视</el-button>
                  </template>
                </template>
              </el-table-column>
              <el-table-column label="状态" align="center" width="200px">
                <template #default="scope">
                  <div>
                    <template v-if="getAcceptStatus(scope.row)">
                      <el-icon class="success-icon"><circle-check /></el-icon>
                      <span class="ml-10">已完成</span>
                    </template>
                    <template v-else>
                      <el-icon class="progress-icon"><pie-chart /></el-icon>
                      <span class="ml-10">进行中</span>
                    </template>
                    <span>{{ `( ${scope.row.members.filter(item => item.accept).length} / ${scope.row.numbers} )` }}</span>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </template>
        </detail-table>
        <detail-table class="mt-10">
          <template #header>
            <span class="ml-10">流水线门禁信息</span>
            <el-alert type="error" show-icon class="blank-alert ml-10" :closable="false">
              <template #title>
                <div style="background: white;padding: 0 5px;">
                  流水线门禁未通过
                </div>
              </template>
            </el-alert>
          </template>
          <template #main>
            <el-table :data="accessData" header-cell-class-name="center-cell" fit stripe>
              <el-table-column label="流水线" prop="type" align="center"/>
              <el-table-column label="任务状态" align="center" show-overflow-tooltip/>
              <el-table-column label="耗时" align="center"/>
              <el-table-column label="未解决问题数" align="center"/>
              <el-table-column label="问题总数" align="center"/>
              <el-table-column label="检查结果" align="center"/>
            </el-table>
          </template>
        </detail-table>
        <detail-table class="mt-10">
          <template #header>
            <span class="ml-10">黄蓝协同</span>
          </template>
          <template #main>
            <el-table :data="collaborationData" header-cell-class-name="center-cell" fit stripe>
              <el-table-column label="操作" prop="type" align="center" width="150px">
                <template #default="scope">
                  <a @click="updateCrossRegionInfo(scope.row.type)">{{ scope.row.btnName }}</a>
                </template>
              </el-table-column>
              <el-table-column label="当前状态" prop="message" align="center" show-overflow-tooltip>
                <template #default="scope">
                  <div v-if="scope.row.state === 'success'">
                    <span>任务创建成功，任务链接-</span>
                    <a @click="goToNotice(scope.row.taskUrl)">{{ scope.row.taskUrl }}</a>
                  </div>
                  <div v-else-if="scope.row.state === 'failed'">
                    <span>{{ `任务创建失败，失败原因:${scope.row.failReason}` }}</span>
                  </div>
                  <div v-else>
                    <span>任务创建中</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="结果" align="center" width="200px">
                <template #default="scope">
                  <span class="cross-state" :class="scope.row.state">{{ collaborationStatus[scope.row.state] }}</span>
                </template>
              </el-table-column>
            </el-table>
          </template>
        </detail-table>
      </div>
    </div>
    <image-preview v-if="imgPreview.show" :url="imgPreview.imgUrl" v-model:show="imgPreview.show"
                   @close="(value) => imgPreview.show = value"></image-preview>
  </div>
</template>

<script setup>
import { computed, defineEmits, onMounted, ref } from 'vue';
import { mavonEditor } from 'mavon-editor';
import { CopyDocument, CaretRight, Refresh, CircleCheck, PieChart } from '@element-plus/icons-vue';
import { useAppStore } from '@/stores/app';
import { queryCrossInfo, queryPrDetail, updateCrossRegion, updatePrTestStatus } from '@/api/api';
import { goToNotice, whiteListObj } from '@/utils/until.js';
import pullRequest from '@/assets/images/home/mr.png'
import ImagePreview from '@/components/ImagePreview.vue';
import DetailTable from '@/views/PRManage/detailTable.vue';

const stateMap = {
  'open': '开启的',
  'merged': '已合并',
  'closed': '已关闭',
}

const collaborationStatus = {
  'running': '进行中',
  'success': '成功',
  'failed': '失败'
}

const app = useAppStore()
const props = defineProps({
  detailRow: {
    type: Object,
    default: () => {}
  }
})
const detailRow = computed(() => {
  return props.detailRow
})
const detail = ref()
const emits = defineEmits(['goBack']);
const imgPreview = ref({ imgUrl: '', show: false })
const auditData = computed(() => {
  const result = []
  result.push(
    {
      type: '检视门禁',
      name: 'assignees',
      numbers: detail.value.assignees_number,
      members: detail.value.assignees
    }
  )
  result.push(
    {
      type: '测试门禁',
      name: 'testers',
      numbers: detail.value.testers_number,
      members: detail.value.testers
    }
  )
  return result
})
const accessData = ref([])
const collaborationData = ref([
  {
    type: 'compile',
    btnName: '同步黄区PR',
    taskUrl: '',
    state: '',
    failReason: ''
  }
])

async function queryData() {
  await getDetail()
  queryCrossRegionInfo();
}

function imgClick(img) {
  imgPreview.value.imgUrl = img.src
  imgPreview.value.show = true
}

function goBack() {
  emits('goBack')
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

function getAcceptStatus(row) {
  const { members, numbers } = row
  const acceptList = members.filter(item => item.accept)
  return acceptList.length >= numbers
}

function getAuditStatus() {
  const { assignees, testers, assignees_number, testers_number } = {...detail.value}
  const assigneesStatus = assignees.filter(item => item.accept).length >= assignees_number
  const testersStatus = testers.filter(item => item.accept).length >= testers_number
  const status = assigneesStatus & testersStatus
  return {
    status: status ? 'success' : 'error',
    msg: status ? '评审已完成' : '评审未完成'
  }
}

function getBtnStatus(row) {
  const { members, name } = row
  const result = {
    status: false,
    btnText: ''
  }
  const acceptStatus = getAcceptStatus(row)
  const personAccept = members.find(item => item.name === detail.value.giteeAccount)
  if(!personAccept) {
    return result
  }else {
    result.status = !acceptStatus && !personAccept.accept
    if(name === 'testers') {
      result.btnText = result.status ? '测试通过' : '取消测试'
      result.status = true
    }
  }
  return result
}

async function changeTestStatus(btnText) {
  await updatePrTestStatus(
    {
      data: {
        owner: detailRow.value.owner,
        repo: detailRow.value.repo,
        state: btnText === '测试通过'
      }
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
        number: detail.value.number
      },
    }
  )
  await getDetail()
}

async function getDetail() {
  await queryPrDetail(
    {
      data: {
        owner: detailRow.value.owner,
        repo: detailRow.value.repo,
      }
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
        number: detailRow.value.number
      },
    }
  ).then(res => {
    const { code, data, msg } = res
    if(code === 200) {
      detail.value = data
    }
  })
}

function queryCrossRegionInfo() {
  queryCrossInfo(
    {
      data: {
        org_name: detailRow.value.owner,
        repo_name: detailRow.value.repo,
        pr_id: detail.value.number
      }
    }
  ).then(res => {
    const { code, data, msg } = res
    if(code === 200) {
      collaborationData.value[0].state = data.status
      collaborationData.value[0].taskUrl = data.taskUrl
      collaborationData.value[0].failReason = data.failReason
    }
  })
}

async function updateCrossRegionInfo(type) {
  await updateCrossRegion(
    {
      data: {
        org_name: detailRow.value.owner,
        repo_name: detailRow.value.repo,
        pr_id: detail.value.number,
        br_name: detail.value.base.ref,
        req_type: type
      }
    }
  )
  queryCrossRegionInfo()
}

onMounted(async () => {
  await queryData()
})
</script>

<style scoped lang="less">
.dis-flex {
  display: flex;
  align-items: center;
}
.ml-10 {
  margin-left: 10px;
}
.mt-10 {
  margin-top: 10px;
}
.pr-detail-container {
  padding: 10px;
  background-color: white;
  height: 100%;
  .center-content {
    margin-left: 14%;
    margin-right: 14%;
  }
  .title {
    margin-top: 10px;
    font-size: 24px;
    display: flex;
    .id {
      margin-right: 20px;
      &:before {
        content: '!';
      }
    }
  }
  .state-icon {
    display: flex;
    padding: 5px;
    align-items: center;
    border-radius: 5px;
    &.open {
      background-color: #4baf50;
    }
    &.merged {
      background-color: #8c92a4;
    }
    &.closed {
      background-color: #f14333;
    }
    img {
      width: 15px;
      height: 15px;
    }
    span {
      margin-left: 5px;
      font-size: 14px;
      color: white;
    }
  }
  .branch {
    margin-left: 10px;
    .branch-icon {
      font-size: 14px;
      margin-left: 5px;
    }
    .caret-right {
      margin-left: 5px;
      margin-right: 5px;
      font-size: 16px;
    }
  }
  .pr-editor {
    margin-top: 10px;
    .empty-body {
      padding-top: 10px;
      height: 50px;
      width: 100%;
    }
  }
  .operate-button {
    margin-top: 10px;
    display: flex;
    align-items: center;
    flex-direction: row-reverse;
  }
  .audit-access {
    margin-top: 10px;
    :deep(.center-cell) {
      .cell {
        display: flex;
        justify-content: center;
      }
    }
    .committer-tag {
      display: flex;
      justify-content: center;
      align-items: center;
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
    .success-icon {
      color: #43d03c;
      vertical-align: middle;
      font-size: 16px;
    }
    .failed-icon {
      color: #c9bc2a;
      vertical-align: middle;
      font-size: 16px;
    }
    .progress-icon {
      color: #dc935c;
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
    .cross-state {
      &.success {
        color: #50d4ab;
      }

      &.failed {
        color: #f66f6a;
      }

      &.running {
        color: #5e7ce0;
      }
    }
  }
  .creator {
    margin-top: 10px;
    .tag {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      color: white;
    }
  }
  .blank-alert {
    width: auto;
    height: 25px;
    border-radius: 5px;
    padding: 8px 5px 8px 8px;
  }
}
</style>