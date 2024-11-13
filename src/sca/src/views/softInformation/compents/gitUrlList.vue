<template>
  <div class="card git-url-list">
    <div class="tableList">
      <div class="detail-header">
        <span style="display: flex; align-items: center">
          <scaReturnIcon @click.native="returnBoard" />
          <span class="title">风险数据详情</span>
        </span>
        <span
          v-if="activeName === 'openSourceCompliance'"
          class="update-time"
        >最新扫描时间：
          <span class="time-num">{{ scanTime }}</span>
        </span>
      </div>
      <el-container id="svgBox" class="data-detail-content">
        <el-aside
          id="svgLeft"
          v-loading="getTreeLoading"
          width="328px"
          class="left-content version-path-moudle"
        >
          <div class="search">
            <el-input
              v-model="filterText"
              size="mini"
              placeholder="输入关键字进行过滤"
            />
            <el-button
              v-if="activeName === 'openSourceCompliance'"
              v-permissionRemoved="'repo_batch_analysis'"
              size="mini"
              type="primary"
              :disabled="isUpdateResultByPath"
              class="batch-button"
              @click="confrimUpdatePath"
            >批量分析</el-button>
          </div>
          <span
            class="root-switch-content"
            :class="{ 'root-active-select': rootSwitch }"
            @click="changeSwitch()"
          >
            <span class="root-switch-label">
              <!-- <i class="el-icon-menu" /> -->
              <span class="imgIcon" />
              root
            </span>
          </span>
          <div class="left-content-tree">
            <el-tree
              v-if="refreshType"
              ref="treeListContent"
              class="el-tree"
              :data="treedatas"
              show-checkbox
              :props="defaultProps"
              node-key="pName"
              highlight-current
              :expand-on-click-node="expandIconSts"
              :default-expanded-keys="defaultChooseNode"
              :filter-node-method="filterNode"
              :indent="12"
              @check-change="updateTreeChecked"
            >
              <template v-slot="{ node, data }">
<div
                :class="[
                  'custom-tree-node ellipsis',
                  {
                    'current-node': data.showId === chooseActiveTreeNode.showId,
                  },
                ]"
              >
                <span
                  :class="{
                    'tree-file-img': true,
                    folder: isHasChildren(node, data),
                    file: !isHasChildren(node),
                  }"
                />
                <div class="tree-lable ellipsis" @click="handleNodeClick(node)">
                  <textTooltip
                    class="ellipsis"
                    :content="node.label"
                    ref-name="treeLabelTip"
                  />
                </div>
              </div>
</template>
            </el-tree>
          </div>
        </el-aside>
        <el-container>
          <div id="svgResize" class="hiddenHeaderChangeHeight" />
          <div class="table-main">
            <div class="dispatch-confirm">
              <div class="data-list-title">数据列表</div>
              <div class="file-infors" v-if="activeName === 'openSourceCompliance'">
                <span>
                  <img src="@/sca/src/assets/scan/风险总数.png" alt="">
                  <span class="item-label">风险总数:</span>
                  <span class="isClick" @click="queryConditionList('All')">{{
                    CountFile.riskFileNum
                  }}</span>
                </span>
                <span class="last-file">
                  <img src="@/sca/src/assets/scan/待处理.png" alt="">
                  <span class="item-label">待处理风险数:</span>
                  <span
                    class="isClick"
                    @click="queryConditionList('riskBeHandle')"
                  >{{ CountFile.unConfirmedFileNum }}</span>
                </span>
                <span class="last-file">
                  <img src="@/sca/src/assets/scan/已处理.png" alt="">
                  <span class="item-label">已处理风险数:</span>
                  <span
                    class="isClick"
                    @click="queryConditionList('riskHandle')"
                  >{{
                    CountFile.riskFileNum
                      ? CountFile.riskFileNum - CountFile.unConfirmedFileNum
                      : 0
                  }}</span>
                </span>
              </div>
            </div>
            <div style="position: relative">
              <sca-combination-condition
                v-if="activeName === 'openSourceCompliance'"
                ref="combinationCondition"
                class="combination-condition"
                :condition="condition"
                :combination-condition="combinationCondition"
                :condition-str="conditionStr"
                @updateCondition="updateCondition"
              />
              <sca-combination-condition
                v-else
                ref="combinationCondition"
                class="combination-condition"
                :condition="condition"
                :combination-condition="combinationCondition2"
                :condition-str="conditionStr"
                @updateCondition="updateCondition"
              />
              <div v-if="showTips" class="tips">
                <img src="@/sca/src/assets/tip.png" alt="">
                合规版本正在分析中，请稍后~
              </div>
              <div class="operate-btn-list" v-if="activeName === 'openSourceCompliance'">
                <el-button
                  v-permissionRemoved="'repo_batch_analysis'"
                  size="small"
                  :disabled="!batchUpdateStatus"
                  @click="openBox"
                >批量分析</el-button>
                <el-button
                  v-if="
                    chooseGitObject.fileName &&
                      chooseGitObject.fileName !== 'scan_result_empty' &&
                      hasPermission('repo_down_origin_report')
                  "
                  size="small"
                  @click="downloadFile"
                >下载原始报告</el-button>
                <el-dropdown
                  type="primary"
                  class="export-dropdown-btn"
                  @command="expandCommand"
                >
                  <el-button
                    v-permissionRemoved="'repo_export'"
                    type="primary"
                    size="small"
                    :loading="exportLoading"
                  >
                    导出
                    <i class="el-icon-arrow-down el-icon--right" />
                  </el-button>
                  <template v-slot:dropdown>
<el-dropdown-menu >
                    <el-dropdown-item command="excel">
                      <div
                        class="dropdown-item"
                        style="display: flex; align-items: center"
                      >
                        <img
                          style="padding-right: 10px"
                          src="@/sca/src/assets/scan/表格.png"
                          alt=""
                        >
                        导出Excel
                      </div>
                    </el-dropdown-item>
                    <el-dropdown-item command="pdf">
                      <div
                        class="dropdown-item"
                        style="display: flex; align-items: center"
                      >
                        <img
                          style="padding-right: 10px"
                          src="@/sca/src/assets/scan/报告.png"
                          alt=""
                        >
                        导出报告
                      </div>
                    </el-dropdown-item>
                  </el-dropdown-menu>
</template>
                </el-dropdown>
                <div class="select-field-icon">
                  <el-popover
                    v-model="tebelHeaderSelectVisible"
                    placement="bottom-end"
                    width="450"
                    popper-class="reporsMultiSelect"
                    trigger="click"
                    @show="updateSelectList"
                  >
                    <div class="repo-multiselect-title">
                      <span> 请选择表格标题内容 </span>
                      <i
                        class="el-icon-close"
                        @click="cancelUpdateTabelHeader"
                      />
                    </div>
                    <el-row>
                      <el-checkbox-group
                        v-model="checkedList"
                        :min="5"
                        @change="handleCheckedTabelChange"
                      >
                        <el-col
                          v-for="_list in selectList"
                          :key="_list.id"
                          :span="8"
                        >
                          <el-checkbox
                            class="repo-checkbox"
                            :value="_list.id"
                            :label="_list.id"
                            :disabled="_list.disabled"
                          >{{ _list.label }}</el-checkbox>
                        </el-col>
                      </el-checkbox-group>
                    </el-row>
                    <div class="check-all">
                      <div class="check-all-box">
                        <el-checkbox
                          v-model="checkAll"
                          class="check-all-box-button"
                          :indeterminate="isIndeterminate"
                          @change="handleCheckAllChange"
                        >全选</el-checkbox>
                      </div>
                      <div>
                        <el-button
                          type="primary"
                          @click="updateShowCulomList"
                        >确认</el-button>
                        <el-button
                          @click="cancelUpdateTabelHeader"
                        >取消</el-button>
                      </div>
                    </div>
                    <template v-slot:reference>
<i
                      
                      style="
                        display: inline-block;
                        line-height: 30px;
                        width: 32px;
                        text-align: center;
                        cursor: pointer;
                        border: 1px solid #e8ecef;
                        border-radius: 4px;
                        margin-left: 10px;
                      "
                      class="el-icon-s-tools"
                    />
</template>
                  </el-popover>
                </div>
              </div>
            </div>
            <div
              v-if="reLoading"
              v-loading="reLoading"
              class="loading-content"
            />
            <div v-else class="table-list sca-table">
              <el-table
                v-if="activeName === 'openSourceCompliance'"
                ref="multipleTable"
                :data="table.list"
                stripe
                height="auto"
                :header-cell-style="{
                  background: '#eff3f8',
                  height: '48px',
                }"
                :row-style="{
                  height: '48px',
                  borderColor: '#DFE1E6',
                }"
                @filter-change="filterTag"
                @selection-change="handleSelectionChange"
              >
                <template v-slot:empty>
                  <Empty />
                </template>
                <el-table-column type="selection" width="65" />
                <el-table-column
                  v-for="column in table.column.filter((it) => it.show)"
                  :key="column.id"
                  :label="column.label"
                  :width="column.width"
                  :column-key="column.id"
                  :filters="
                    ['type', 'clarifyType', 'reviewStatus'].includes(column.id)
                      ? headerDefaultFilter[column.id].filters
                      : null
                  "
                  :filter-multiple="
                    ['type', 'clarifyType', 'reviewStatus'].includes(column.id)
                      ? headerDefaultFilter[column.id].multiple
                      : null
                  "
                  :filtered-value="
                    ['type', 'clarifyType', 'reviewStatus'].includes(column.id)
                      ? headerDefaultFilter[column.id].filteredValue
                      : null
                  "
                  show-overflow-tooltip
                >
                  <template v-slot:header="scope" >
                    <span v-if="column.id === 'clarifyType'">
                      {{ column.label }}
                      <el-tooltip
                        class="item"
                        effect="dark"
                        content="每条数据的初始状态都是未确认，可根据实际情况选择对应结果，并且说明。"
                        placement="top"
                      >
                        <i class="el-icon-question" style="color: #9199ab" />
                      </el-tooltip>
                    </span>
                    <span v-else-if="column.id === 'reviewStatus'">
                      {{ column.label }}
                      <el-tooltip
                        class="item"
                        effect="dark"
                        content="此条数据创建的审核任务的状态"
                        placement="top"
                      >
                        <i class="el-icon-question" style="color: #9199ab" />
                      </el-tooltip>
                    </span>
                    <span v-else>{{ column.label }}</span>
                  </template>
                  <template v-slot="scope">
                    <!--文件名-->
                    <span
                      v-if="column.id === 'fileName'"
                      :class="[
                        'file-table-item',
                        { link: !showTips }
                      ]"
                      @click="checkObjRecord(scope.row)"
                    >
                      <img src="@/sca/src/assets/scan/文件图标.png" alt="">
                      <span class="ellipsis">{{
                        scope.row[column.id] || '--'
                      }}</span>
                    </span>
                    <!--许可证-->
                    <span v-else-if="column.id === 'licenses'">{{
                      scope.row[column.id].length
                        ? scope.row[column.id]
                          .map((item) => item.name)
                          .join(',')
                        : '--'
                    }}</span>
                    <!--漏洞-->
                    <span v-else-if="column.id === 'vulnerLeveList'">
                      <!--漏洞单独处理显示-->
                      <span
                        v-if="
                          scope.row.vulnerLeveList &&
                            scope.row.vulnerLeveList !== '-'
                        "
                      >
                        <span
                          v-for="(it, index) in (scope.row.vulnerLeveList &&
                            scope.row.vulnerLeveList.split(',')) ||
                            []"
                          :key="index"
                          class="vulner"
                          :class="{
                            'vulner-CRITICAL': it.includes('CRITICAL'),
                            'vulner-HIGH': it.includes('HIGH'),
                            'vulner-MEDIUM':
                              it.includes('MEDIUM') || it.includes('MODERATE'),
                            'vulner-LOW': it.includes('LOW'),
                            'vulner-UNKNOWN': it.includes('UNKNOWN'),
                          }"
                        >
                          {{ showVulnerLabel(it) }}
                        </span>
                      </span>
                      <span v-else>--</span>
                    </span>
                    <!--组件名称-->
                    <span
                      v-else-if="column.id === 'component'"
                      class="isClick"
                      @click="goUrl(scope.row.url)"
                    >{{ scope.row[column.id] || '--' }}</span>
                    <!--支持单个编辑更新字段 分析结果/分析说明-->
                    <span
                      v-else-if="column.id === 'clarifyRemark'"
                      v-html="xssFilter(scope.row[column.id])"
                    />
                    <span
                      v-else-if="
                        ['clarifyType', 'clarifyAuthor'].includes(column.id)
                      "
                      :class="{
                        'db-click-span': chooseUpdateId !== scope.row.issueId,
                      }"
                      @dblclick="updateListfiled(scope.row)"
                    >
                      <span>
                        {{
                          column.id === 'clarifyType'
                            ? scope.row[column.id] || '未确认'
                            : scope.row[column.id] || '--'
                        }}
                      </span>
                    </span>
                    <span
                      v-else-if="column.id === 'reviewStatus'"
                      :class="[
                        reviewStatusCssMap[scope.row[column.id]] || 'not-solve',
                        'review-status',
                      ]"
                    >
                      {{
                        (scope.row[column.id] &&
                          reviewStatusMap[scope.row[column.id]]) ||
                          '未分析'
                      }}
                    </span>
                    <span v-else-if="column.id === 'riskLevel'">
                      {{ scope.row['type'] === 'file' ? '低风险' : '高风险' }}
                    </span>
                    <span v-else-if="column.id === 'committerType'">
                      {{
                        scope.row['committerType']
                          ? scope.row['committerType'] === 'manual'
                            ? '人工确认'
                            : scope.row['committerType'] === 'auto'
                              ? '自动确认'
                              : scope.row['committerType']
                          : '--'
                      }}
                    </span>
                    <span v-else>{{ scope.row[column.id] || '--' }}</span>
                  </template>
                </el-table-column>
              </el-table>
              <el-table
                v-else
                ref="singleTable"
                :data="table.list"
                stripe
                height="auto"
                :header-cell-style="{
                  background: '#eff3f8',
                  height: '48px',
                }"
                :row-style="{
                  height: '48px',
                  borderColor: '#DFE1E6',
                }"
              >
                <template v-slot:empty>
                  <Empty />
                </template>
                <el-table-column
                  v-for="column in table.columnPro.filter((it) => it.show)"
                  :key="column.id"
                  :label="column.label"
                  :width="column.width"
                  :column-key="column.id"
                  show-overflow-tooltip
                >
                  <template v-slot="scope">
                    <!--文件名-->
                    <span
                      v-if="column.id === 'fileName'"
                      :class="[
                        'file-table-item',
                        { link: !showTips }
                      ]"
                      @click="checkObjRecord(scope.row)"
                    >
                      <img src="@/sca/src/assets/scan/文件图标.png" alt="">
                      <span class="ellipsis">{{
                        scope.row[column.id] || scope.row.file || '--'
                      }}</span>
                    </span>
                    <span v-else>{{ scope.row[column.id] || '--' }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </div>

            <sca-pagination
              :hidden="reLoading || pagesConfig.total < 10"
              v-model:page="pagesConfig.pageNo"
              v-model:limit="pagesConfig.pageSize"
              :total="pagesConfig.total"
              :page-sizes="pagesConfig.pageSizes"
              @pagination="fetchData"
            />
          </div>
        </el-container>
      </el-container>
    </div>
    <confirm-box
      v-if="dialogVisible"
      :is-batch-status="isBatchStatus"
      :is-repaired="batchUpdatePathDig"
      :nodes-path="nodesPath"
      @closeBox="closeBox"
    />
    <el-drawer
      v-if="operateDetailSts"
      :title="'文件名称：'+selectRowData.fileName"
      v-model:visible="operateDetailSts"
      class="detail-show-content"
      size="60%"
    >
      <div class="detail-tabs-content">
        <el-tabs v-model="activeDetailName" @tab-click="handleClick">
          <el-tab-pane label="疑似开源代码片段" name="comparison">
            <div class="comparison-content">
              <monacoComponent
                v-if="!drawerLoading"
                :height="minHeight"
                :row="diffValueObj.row"
                :old-value="diffValueObj.oldValue"
                :value="diffValueObj.value"
              />
              <div v-else v-loading="true" class="loading-content" />
            </div>
          </el-tab-pane>
          <el-tab-pane name="licenses">
            <template v-slot:label>
<div >
              <i
                v-if="checkShowObjInfor.licenseStatus"
                :class="['dot',{ green: checkShowObjInfor.licenseStatus === '1' }]"
              />
              License
            </div>
</template>
            <div class="records-content">
              <div v-if="checkShowObjInfor.licenseStatus" class="records-part">
                <div class="title">
                  <div class="icons"><span class="black" /><span class="blue" /></div>
                  License分析结果：
                </div>
                <div class="subTitle">
                  本地与开源License是否匹配：
                  <img
                    :src="checkShowObjInfor.licenseStatus === '1' ? passImg : failedImg"
                    class="icon-img"
                  >
                </div>
                <div v-if="checkShowObjInfor.licenseRemark" class="part-box">
                  {{ checkShowObjInfor.licenseRemark }}
                </div>
              </div>
              <div class="records-part">
                <vulnerList
                  :vulner-lists="licenses"
                  :columns="drawerTableColumns.opensourceLicenses"
                  :max-size="5"
                  label="开源软件的License"
                />
              </div>
              <div v-if="checkShowObjInfor.licenseStatus" class="records-part">
                <vulnerList
                  :vulner-lists="localLicenses"
                  :columns="drawerTableColumns.localLicenses"
                  :max-size="5"
                  label="本地文件的License"
                />
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane name="copyrights">
            <template v-slot:label>
<div >
              <i
                v-if="checkShowObjInfor.copyrightStatus"
                :class="['dot', { green: checkShowObjInfor.copyrightStatus === '1' }]"
              />
              Copyright
            </div>
</template>
            <div class="records-content">
              <div v-if="checkShowObjInfor.copyrightStatus" class="records-part">
                <div class="title">
                  <div class="icons"><span class="black" /><span class="blue" /></div>
                  Copyright分析结果：
                </div>
                <div class="subTitle">
                  本地与开源Copyright是否相同：
                  <img
                    :src="checkShowObjInfor.copyrightStatus === '1' ? passImg : failedImg"
                    class="icon-img"
                  >
                </div>
                <div v-if="checkShowObjInfor.copyrightRemark" class="part-box">
                  {{ checkShowObjInfor.copyrightRemark }}
                </div>
              </div>
              <div class="records-part">
                <vulnerList
                  :vulner-lists="copyrights"
                  :columns="drawerTableColumns.copyrights"
                  :max-size="5"
                  label="开源软件的Copyright"
                />
              </div>
              <div v-if="checkShowObjInfor.copyrightStatus" class="records-part">
                <vulnerList
                  :vulner-lists="localCopyrights"
                  :columns="drawerTableColumns.copyrights"
                  :max-size="5"
                  label="本地文件的Copyright"
                />
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="组件漏洞" name="vulnerList">
            <div class="records-content">
              <vulnerList
                :vulner-lists="vulnerLists"
                :columns="drawerTableColumns.vulnerLists"
                label="组件漏洞"
              />
            </div>
          </el-tab-pane>
          <el-tab-pane label="审核记录" name="examine">
            <div class="records-content">
              <examineRecord
                v-if="operateDetailSts"
                :parent="this"
                :check-obj-infor="checkShowObjInfor"
              />
            </div>
          </el-tab-pane>
          <el-tab-pane label="操作记录" name="records">
            <div class="records-content">
              <dataRecords
                v-if="operateDetailSts"
                :check-obj-infor="checkShowObjInfor"
              />
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-drawer>
    <el-drawer
      v-if="operateDetailStsPro"
      :title="'文件名称：'+selectRowData.fileName"
      v-model:visible="operateDetailStsPro"
      class="detail-show-content"
      size="60%"
    >
      <div class="detail-tabs-content">
        <el-tabs v-model="activeDetailName" @tab-click="handleClick">
          <el-tab-pane label="代码文件" name="comparison">
            <div class="comparison-content">
              <monacoComponent
                v-if="!drawerLoading"
                :height="minHeight"
                :row="diffValueObj.row"
                :old-value="diffValueObj.oldValue"
                :value="diffValueObj.oldValue"
                :active-name="activeName"
              />
              <div v-else v-loading="true" class="loading-content" />
            </div>
          </el-tab-pane>
          <el-tab-pane name="licenses">
            <template v-slot:label>
<div >
              <i
                v-if="checkShowObjInfor.licenseStatus"
                class="dot"
                :style="{backgroundColor: getColorIcon(checkShowObjInfor.licenseStatus)}"
              />
              License
            </div>
</template>
            <div class="records-content">
              <div v-if="checkShowObjInfor.licenseStatus" class="records-part">
                <div class="title">
                  <div class="icons"><span class="black" /><span class="blue" /></div>
                  License分析结果：
                </div>
                <div class="subTitle">
                  本地与开源License是否匹配：
                  <img
                    :src="getProImg(checkShowObjInfor.licenseStatus)"
                    class="icon-img"
                  >
                </div>
                <div v-if="checkShowObjInfor.licenseRemark" class="part-box">
                  {{ checkShowObjInfor.licenseRemark }}
                </div>
              </div>
              <div class="records-part">
                <vulnerList
                  :vulner-lists="licenses"
                  :columns="drawerTableColumns.opensourceLicenses.filter(i => i.label === 'name')"
                  :max-size="5"
                  label="项目的License"
                />
              </div>
              <div v-if="checkShowObjInfor.licenseStatus" class="records-part">
                <vulnerList
                  :vulner-lists="localLicenses"
                  :columns="drawerTableColumns.localLicensesPro"
                  :max-size="5"
                  label="本地文件的License"
                />
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-drawer>
    <labelInforCom
      v-if="exportActiveParams.status"
      v-model:status="exportActiveParams.status"
      :active-params="exportActiveParams"
    />
  </div>
</template>

<script>
import { windowOpenNewTab } from '@/sca/src/utils/open.js'
import { mapGetters } from 'pinia'
import softWareCompent from '@/sca/src/api/softWareCompent'
import confirmBox from '@/sca/src/views/softInformation/compents/confirmBox'
import mixinReqs from '@/sca/src/minixs/mixinReqs'
import util from '@/sca/src/utils/UtilCompent'
import dataRecords from './dataRecords'
import textTooltip from '@/sca/src/components/TextTooltip'
import labelInforCom from '@/sca/src/views/component/exportTipComponent'
import monacoComponent from '@/sca/src/views/component/monacoComponent'
import vulnerList from './vulnerList'
import examineRecord from './examineRecords.vue'
import Empty from '@/sca/src/components/Empty.vue'
import { drawerTableColumns } from './columns.js'
import {
  column,
  combinationCondition,
  combinationCondition2,
  headerDefaultFilter,
  clarifyTypeOpts
} from '@/sca/src/views/PRComponentAnalysis/components/analysisTable.config.js'
const data = {
  checkedList: [],
  checkAll: false,
  isIndeterminate: true,
  tebelHeaderSelectVisible: false,
  refreshType: true,
  table: {
    list: [],
    column,
    columnPro: [
      {
        label: '文件名',
        id: 'fileName',
        show: true,
        disabled: true
      },
      { label: '是否兼容', id: 'compatible', show: true, disabled: true }
    ]
  },
  multipleSelection: [],
  dialogVisible: false,
  reLoading: false,
  getTreeLoading: false,
  conditionStr: 'dataBoradTableList',
  isBatchStatus: true, // 默认支持批量更改确认
  condition: {},
  fromType: '',
  pagesConfig: {
    pageNo: 1,
    pageSize: 10,
    pageSizes: [10, 20, 30, 50, 100, 200, 500, 1000],
    total: 0
  },
  reviewStatusMap: {
    // 分析状态映射
    '-10': '未分析',
    '00': '未分析',
    10: '待审核',

    // '20':'审核中',
    30: '审核拒绝',
    40: '审核通过'
  },
  reviewStatusCssMap: {
    // 分析状态映射
    '-10': 'not-solve',
    '00': 'not-solve',
    10: 'not-examine',

    // '20':'审核中',
    30: 'examine-refuse',
    40: 'examine-pass'
  },
  combinationCondition,
  combinationCondition2,
  headerDefaultFilter,
  chooseUpdateId: '', // 支持单个编辑的数据标识
  clarifyTypeOpts,
  chooseObj: {
    clarifyType: '',
    clarifyRemark: '',
    clarifyAuthor: ''
  },
  operateDetailSts: false, // 是否展示详情
  operateDetailStsPro: false, // 是否展示详情
  checkShowObjInfor: {}, // 查看需要展示文件的信息记录
  chooseActiveTreeNode: {},
  treedatas: [],
  defaultProps: {
    children: 'children',
    label: 'name'
  },
  treeWidth: '150px', // 树形的展示项的宽度值
  filterText: '', // 树形的筛选输入值
  expandIconSts: false, // 树形组件只有点击图标才展开或者合并
  defaultChooseNode: [], // 树形组件默认展开的节点
  lastActiveName: '', // 上次选择的有效路径Name
  rootSwitch: false, // 是否整个树的root全局搜索
  switchWidth: 35, // 全局搜索宽度设置为35
  exportLoading: false, // 导出状态
  downLoading: false, // 下载状态
  showCon: [],
  drawerLoading: true,
  exportActiveParams: {
    // 查询导出的有效参数
    status: false, // 是否展示提示信息状态
    type: 'queryExportRecord' // 路由地址
  },
  diffValueObj: {
    // 不同文件的对比
    oldValue: '', // 本地代码仓的片段获取
    value: '' // 开源代码仓的片段获取
  },
  selectRowData: {},
  vulnerLists: [], // 详情中显示漏洞信息集合
  copyrights: [], // 详情中显示copyrights集合
  licenses: [], // 详情中显示licenses集合
  activeDetailName: 'comparison', // 默认显示的文件对比片段
  CountFile: {
    // PR文件数据的统计
    riskFileNum: 0,
    unConfirmedFileNum: 0
  },
  chooseScand: {},
  onlySpcialCond: false, // 定制特殊的筛选条件 筛选待处理风险数据
  batchUpdatePathDig: false, // 通过路径批处理确认结果
  isUpdateResultByPath: true, // 通过路径批量更新是否勾选状态
  betaUpdateSelectLists: [], // 需要批量更新的路径集合
  scanTime: '', // 最新扫描时间
  localCopyrights: [],
  localLicenses: []
}
export default {
  name: 'DataBoradTableList',
  components: {
    confirmBox,
    dataRecords,
    textTooltip,
    labelInforCom,
    monacoComponent,
    vulnerList,
    examineRecord,
    Empty
  },
  mixins: [mixinReqs],
  props: {
    chooseGitObject: {
      type: Object,
      default: () => {
        return {}
      },
      require: true
    },
    activeName: {
      type: String,
      default: 'openSourceCompliance',
      require: true
    }
  },
  data() {
    return {
      ...data,
      drawerTableColumns,
      showTips: false,
      passImg: require('@/sca/src/assets/scan/通过.png'),
      failedImg: require('@/sca/src/assets/scan/不通过.png'),
      unrecognizedImg: require('@/sca/src/assets/scan/unrecognized.png'),
      nodesPath: []
    }
  },
  computed: {

    batchUpdateStatus: function() {
      return !util.isEmptyValue(this.multipleSelection)
    },
    judgeIsHigh(i) {
      return (i) => {
        let status = false
        for (let j = 0; j < this.highLines.length; j++) {
          if (i + 1 >= this.highLines[j][0] && i + 1 <= this.highLines[j][1]) {
            status = true
            break
          }
        }
        return status
      }
    },
    minHeight() {
      const height = window.innerHeight
      return height > 800 ? 700 : 600
    },
    selectList() {
      const _newListArray = []
      this.table.column.forEach((col) => {
        _newListArray.push(col)
      })
      return _newListArray
    }
  },
  watch: {
    filterText(val) {
      if (!val) {
        this.refreshType = false
        this.$nextTick(() => {
          this.refreshType = true
        })
      } else {
        this.$refs.treeListContent.filter(val)
      }
    },
    chooseGitObject: {
      deep: true,
      handler: function() {
        // 判断代码仓选择更改响应
        this.lastActiveName = ''
        this.pagesConfig.pageNo = 1
        this.initData()
        this.initCondition()
      }
    },
    chooseUpdateId() {
      this.chooseObj.clarifyType = ''
      this.chooseObj.clarifyRemark = ''
    },
  },
  created() {
    this.initCondition()
    this.updateSelectList()
  },
  mounted() {
    this.initData()
    this.dragControllerDiv()
    this.fromType = ''
  },
  methods: {
    getColorIcon: function (key) {
      return {
        Yes: 'green',
        No: 'red',
        Unrecognized: '#666'
      }[key]
    },
    getProImg: function (key) {
      return {
        Yes: this.passImg,
        No: this.failedImg,
        Unrecognized: this.unrecognizedImg
      }[key]
    },
    returnBoard() {
      this.$emit('returnBoard')
    },
    handleCheckedTabelChange(val) {
      const checkedCount = val.length
      this.checkAll = checkedCount === this.checkedList.length
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.checkedList.length
    },
    handleCheckAllChange(val) {
      this.checkAll = val
      this.checkedList = val
        ? this.selectList.map((item) => item.id)
        : this.selectList
          .filter((item) => item.disabled)
          .map((item) => item.id)
      this.isIndeterminate = !val
    },

    /**
     * 初始化风险数据详情
     */
    initData() {
      this.queryBranchCommiter()
      this.queryTreeData()
      this.refreshCount()
      this.getScanTime()
      this.showTips = false
    },

    // 判断获取当前社区下代码仓对应的commiter列表
    queryBranchCommiter() {
      // 获取代码仓名称
      const obj = util.isEmptyValue(this.chooseScand)
        ? this.chooseGitObject
        : this.chooseScand
      if (!util.isEmptyValue(obj)) {
        const params = {
          community: obj.community,
          repository: obj.repository,
          type: 'all'
        }
        softWareCompent.queryCommiterList(params).then((res) => {
          const datas = (res && res.data) || []
          this.committers = datas
          this.combinationCondition.forEach((list) => {
            // 参数赋值
            if (list.key === 'reviewUserLogin') {
              list.valueList = []
              if (!util.isEmptyValue(this.committers)) {
                this.committers.forEach((it) => {
                  const tem = {
                    label: it.userName,
                    value: it.login
                  }
                  list.valueList.push(tem)
                })
              }
            }
          })
        })
      }
    },
    dragControllerDiv() {
      const that = this
      $(document).ready(function() {
        const svgResize = document.getElementById('svgResize')
        const svgLeft = document.getElementById('svgLeft')
        const svgBox = document.getElementById('svgBox')
        svgResize.onmousedown = function(e) {
          const startX = e.clientX
          svgResize.left = svgResize.offsetLeft
          document.onmousemove = function(e) {
            const endX = e.clientX
            let moveLen = svgResize.left + (endX - startX)
            const maxW = svgBox.clientWidth - svgResize.offsetWidth
            if (moveLen < 309) moveLen = 300 // 左侧最小控制在130
            if (moveLen > maxW - 30) moveLen = maxW - 30
            if (moveLen >= 730) moveLen = 730 // 左侧最大的控制宽带在730
            svgResize.style.left = moveLen
            that.treeWidth = moveLen - 65 + 'px'
            svgLeft.style.width = moveLen + 'px'
          }
          document.onmouseup = function(evt) {
            document.onmousemove = null
            document.onmouseup = null
          }
          svgResize.setCapture && svgResize.setCapture()
          return false
        }
      })
    },
    updateSelectList() {
      this.checkedList = []

      // 判断sessionStorage是否有缓存数据
      const lts =
        (sessionStorage.getItem('clunmLists') &&
          sessionStorage.getItem('clunmLists').split(',')) ||
        []
      this.table.column.forEach((_list) => {
        if (util.isEmptyValue(lts)) {
          if (_list.show) {
            this.checkedList.push(_list.id)
          }
        } else {
          _list.show = false
          const checked = lts.find((it) => {
            return it === _list.id
          })
          if (!util.isEmptyValue(checked)) {
            _list.show = true
            this.checkedList.push(_list.id)
          }
        }
      })
    },
    updateShowCulomList() {
      const columnList = []
      this.table.column.forEach((item) => {
        const checkItem = this.checkedList.find((_val) => {
          return _val === item.id
        })
        if (!util.isEmptyValue(checkItem)) {
          item.show = true
        } else {
          item.show = false
        }
        if (item.show) {
          columnList.push(item.id)
        }
      })
      sessionStorage.setItem('clunmLists', columnList)
      this.tebelHeaderSelectVisible = false
    },
    cancelUpdateTabelHeader() {
      this.tebelHeaderSelectVisible = false
    },

    /** **********************************树形************************************************ */
    // 更新全局筛选的开关按钮
    changeSwitch() {
      this.rootSwitch = !this.rootSwitch
      if (this.rootSwitch) {
        this.lastActiveName = null
        this.defaultChooseNode = []
      } else {
        const req = this.parseReq()
        if (req.pathName) {
          this.lastActiveName = req.pathName
        } else {
          // 获取树形的第一个节点的有效值
          if (!util.isEmptyValue(this.treedatas)) {
            this.lastActiveName = this.treedatas[0].pName
            this.chooseActiveTreeNode = this.treedatas[0]
          }
        }
      }
      this.setHightNode()
      this.queryRiskData()
    },

    // 点击左侧树节点的响应事件
    handleNodeClick(node) {
      this.chooseActiveTreeNode = (node && node.data) || {}
      this.rootSwitch = false
      this.queryRiskData()
    },

    // 左侧树型节点的勾选选择更新
    updateTreeChecked() {
      const keys = this.$refs.treeListContent.getCheckedKeys()
      if (util.isEmptyValue(keys)) {
        this.isUpdateResultByPath = true
        this.betaUpdateSelectLists = []
        return
      }
      keys.sort((a, b) => {
        return b.length - a.length
      })
      const news = []
      keys.forEach((it) => {
        let status = false
        for (let i = 0; i < keys.length; i++) {
          if (it !== keys[i] && keys[i].indexOf(it) > -1) {
            status = true
            break
          }
        }
        if (!status) {
          const checkActive = news.find((t2) => {
            return it.indexOf(t2) > -1
          })
          if (util.isEmptyValue(checkActive)) {
            news.push(it)
          }
        }
      })
      this.betaUpdateSelectLists = news
      this.$nextTick(() => {
        this.isUpdateResultByPath = false
      })
    },
    confrimUpdatePath() {
      this.batchUpdatePathDig = true
      this.isBatchStatus = true

      this.dialogVisible = true
      const selectNode = this.$refs.treeListContent.getCheckedNodes(true)
      this.nodesPath = selectNode.map(item => item.pName)
    },

    // 树形筛选响应
    filterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    },

    // 获取当前节点是否有字节点
    isHasChildren(node) {
      let status = false
      if (!util.isEmptyValue(node.childNodes)) {
        status = true
      }
      return status
    },

    // 获取左侧树形数据
    queryTreeData() {
      this.table.list = ''
      this.pagesConfig.total = 0
      const params = {
        scanId: this.chooseGitObject.id
      }
      this.reLoading = true
      this.getTreeLoading = true;
      (this.activeName === 'openSourceCompliance'
        ? softWareCompent.queryTreeData(params)
        : softWareCompent.queryTreeProjectData(params)).then((res) => {
        const tData = (res.data && res.data.children) || []
        this.getTreeLoading = false
        this.analaysTreeData(tData)
        this.treedatas = tData
        if (!util.isEmptyValue(tData)) {
          // 链接上没有上次选择的记录默认第一个节点
          if (!this.lastActiveName) {
            // 默认显示全局root数据
            this.rootSwitch = true
            this.lastActiveName = null
            this.defaultChooseNode = []
          }
          this.queryRiskData(true)
          if (this.lastActiveName) {
            this.setHightNode()
          }
        }
      })
    },

    // 标记选中的树形节点
    setHightNode() {
      this.$nextTick(() => {
        this.$refs.treeListContent.setCurrentKey(this.lastActiveName)
      })
    },

    // 处理树形数据
    analaysTreeData(tData, pName) {
      if (util.isEmptyValue(tData)) {
        return
      }

      // 字符串按字母排序
      tData = tData.sort(function(a, b) {
        const t1 = a.name.toLowerCase()
        const t2 = b.name.toLowerCase()
        if (t1 < t2) return -1
        if (t1 > t2) return 1
        return 0
      })
      tData.forEach((it) => {
        it.pName = !pName ? it.name : pName + '/' + it.name
        it.showId = it.pName

        // 默认初始化时候链接上有值则需要获取对应的信息
        if (
          util.isEmptyValue(this.chooseActiveTreeNode) &&
          this.lastActiveName === it.pName
        ) {
          this.chooseActiveTreeNode = it
        }
        if (!util.isEmptyValue(it.children)) {
          this.analaysTreeData(it.children, it.pName)
        }
      })
    },

    /** ************************列表信息******** */
    /**
     * 筛选参数适配选择
     */
    adjustUpdateParams(params) {
      if (util.isEmptyValue(this.condition)) {
        return
      }

      for (const [key, value] of Object.entries(this.condition)) {
        switch (key) {
          case 'reviewTime':
            if (!util.isEmptyValue(value)) {
              params.reviewStartTime = value[0]
              params.reviewEndTime = value[1]
            }
            break
          case 'applyTime':
            if (!util.isEmptyValue(value)) {
              params.applyStartTime = value[0]
              params.applyEndTime = value[1]
            }
            break
          case 'reviewStatus':
            this.processReviewStatusCondition(value, params, key)
            break
          case 'type': // 类型
            if (!util.isEmptyValue(this.condition[key])) {
              const reskType = this.condition[key]
              if (reskType.includes('license')) {
                params.licenseStatus = '2'
              }
              if (reskType.includes('copyright')) {
                params.copyrightStatus = '2'
              }
            }
            break
          default:
            params[key] = value
            break
        }
      }
    },
    processReviewStatusCondition(conditionValue, params, key) {
      const paramValues = []
      conditionValue.forEach((value) => {
        switch (value) {
          case '未分析':
            paramValues.push('-10')
            paramValues.push('00')
            break
          case '待审核':
            paramValues.push('10')
            break
          case '审核拒绝':
            paramValues.push('30')
            break
          default:
            paramValues.push('40')
            break
        }
      })
      params[key] = paramValues
    },

    // 获取风险数据信息
    queryRiskData(conditStatus) {
      const params = {
        pageNo: this.pagesConfig.pageNo,
        pageSize: this.pagesConfig.pageSize
      }

      if(this.activeName === 'openSourceCompliance'){
        params.scanId = this.chooseGitObject.id
      }else if(this.activeName === 'projectCompliance'){
        params.id = this.chooseGitObject.id
      }

      // 右侧列表更新筛选条件、左侧树全局开关为true则不需要传路径和重新赋值
      if (
        !conditStatus &&
        !this.rootSwitch &&
        !util.isEmptyValue(this.chooseActiveTreeNode)
      ) {
        params.path = this.chooseActiveTreeNode.pName
          ? this.chooseActiveTreeNode.pName
          : this.chooseActiveTreeNode.name
        if (this.lastActiveName !== this.chooseActiveTreeNode.pName) {
          this.req.pathName = this.chooseActiveTreeNode.pName
          this.updateReq('pathName')
        }
      }

      // 筛选参数适配选择
      this.adjustUpdateParams(params)

      // 查看风险看板是否存在筛选条件
      this.reLoading = true;
      (this.activeName === 'openSourceCompliance' ? softWareCompent.getScanIssue(params) : softWareCompent.getScanProjectIssue(params))
        .then((res) => {
          if (res.code === 200) {
            this.reLoading = false
            this.table.list = (res && res.data && res.data.list) || []

            if (this.activeName !== 'openSourceCompliance') {
              this.table.list = this.table.list.map(i => {
                return {
                  ...i,
                  fileName: i.fileName || i.file,
                  licenseStatus: i.compatible,
                  licenseRemark: i.licenseDesc,
                  licenses: (i.licenses || []).map(j => ({ name: j })),
                  copyrights: i.localLicenses || [],
                  localLicenses: i.localLicenses || []
                };
              });
            }

            this.pagesConfig.total = (res && res.data && res.data.total) || 0
            this.showTips = this.table.list.length && this.table.list.some(i => i.copyrightStatus === '0')
            this.formatTableData()
          } else {
            this.reLoading = false
            res.message && this.$message({
              type: 'error',
              message: res.message
            })
          }
        })
    },
    formatTableData() {
      this.table.list.forEach(item => {
        const arr = []
        if (item.licenseStatus && item.licenseStatus === '2') {
          arr.push('license')
        }
        if (item.copyrightStatus && item.copyrightStatus === '2') {
          arr.push('copyright')
        }
        item.type = arr.join('&')
      })
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    fetchData() {
      this.queryRiskData()
    },
    goUrl(url) {
      windowOpenNewTab(url)
    },
    openBox() {
      // 初始化批量修改路径更改
      this.batchUpdatePathDig = false
      this.isBatchStatus = true
      this.dialogVisible = true
    },
    closeBox(type) {
      if (!type) {
        this.completaUpdateInit(type)
        return
      }
      if (this.isBatchStatus) {
        this.$refs.multipleTable && this.$refs.multipleTable.clearSelection()
      }
      const params = {
        scanId: this.chooseGitObject.id
      }

      // 需要刷新一下页面的统计信息
      softWareCompent
        .refreshConfirmNum(params)
        .then((res) => {
          this.completaUpdateInit(type)
        })
        .catch((e) => {
          this.completaUpdateInit(type)
        })
    },

    // 完成更新后刷新和初始化信息
    completaUpdateInit(type) {
      this.dialogVisible = false
      if (this.batchUpdatePathDig) {
        this.betaUpdateSelectLists = []
        this.batchUpdatePathDig = false
        this.queryRiskData()
        this.refreshCount()

        // 树形节点勾选初始化
        this.isUpdateResultByPath = true
        this.$refs.treeListContent &&
          this.$refs.treeListContent.setCheckedKeys([])
      } else {
        if (type) {
          this.refreshCount()
        }
        this.$refs.multipleTable && this.$refs.multipleTable.clearSelection()
      }
    },
    refreshCount() {
      this.queryPersonFileCount()
    },

    // 获取最新扫描时间
    getScanTime() {
      softWareCompent
        .getScanInfo({ scanId: this.chooseGitObject.id })
        .then((res) => {
          this.scanTime = res.data.created
        })
    },

    // 显示可识别的漏洞信息
    showVulnerLabel(item) {
      const VulnerLevelList = {
        CRITICAL: '致命',
        HIGH: '高',
        MODERATE: '中',
        MEDIUM: '中',
        LOW: '低',
        UNKNOWN: '未知'
      }
      let str = '--'
      if (item && item.includes(':')) {
        const st = item.split(':')
        st[0] = VulnerLevelList[st[0]]
        str = st.join(':')
      }
      return str
    },

    /**
     * 表头筛选的响应
     */
    filterTag(filters) {
      const req = this.parseReq()
      const params = req[this.conditionStr] || {}
      this.onlySpcialCond = false
      for (const key in filters) {
        if (['clarifyType', 'type', 'reviewStatus'].includes(key)) {
          params[key] = filters[key]
        } else {
          params[key] = filters[key][0]
        }
      }
      this.req[this.conditionStr] = params
      this.updateReq(this.conditionStr)
      this.updateCondition(params, true)
      this.initHeaderCondition(params)
    },

    // 快捷筛选
    queryConditionList(value) {
      const req = this.parseReq()
      const params = (req && req[this.conditionStr]) || {}

      const riskHandleParams = {
        reviewStatus: ['审核通过']
      }

      const riskBeHandleParams = {
        reviewStatus: ['未分析', '待审核', '审核拒绝']
      }

      let newParams = {}

      if (util.isEmptyValue(params)) {
        newParams = value === 'riskHandle' ? riskHandleParams
          : value === 'riskBeHandle' ? riskBeHandleParams : {}
      } else {
        newParams = value === 'riskHandle' ? { ...params, ...riskHandleParams }
          : value === 'riskBeHandle' ? { ...params, ...riskBeHandleParams }
            : { ...params }
      }

      if (value === 'All') {
        for (const key in newParams) {
          if (['reviewStatus', 'clarifyType'].includes(key)) {
            newParams[key] = []
          } else {
            delete newParams[key]
          }
        }
      }

      this.req[this.conditionStr] = newParams
      this.updateReq(this.conditionStr)
      this.initHeaderCondition(newParams)
      this.condition = newParams
      this.pagesConfig.pageNo = 1
      this.queryRiskData(true)
      this.queryPersonFileCount()
    },

    /**
     * 响应数据的筛选条件的事件
     */
    updateCondition(condition, refreshHeader) {
      if (this.fromType) return
      if (JSON.stringify(condition) !== JSON.stringify(this.condition)) {
        this.condition = condition
        this.pagesConfig.pageNo = 1
        if (!util.isEmptyValue(condition)) {
          this.onlySpcialCond = false
        }
        if (!refreshHeader) {
          this.initHeaderCondition()
        }
        this.queryRiskData(true)
      }
    },

    // 初始化个人问题文件个数
    queryPersonFileCount() {
      if (!this.chooseGitObject.id) {
        return
      }
      const params = {
        scanId: this.chooseGitObject.id
      }
      softWareCompent.countVersion(params).then((res) => {
        this.CountFile.unConfirmedFileNum = res.data.unConfirmedFileNum || 0
        this.CountFile.riskFileNum = res.data.riskFileNum || 0
      })
    },

    /**
     * 初始化筛选参数
     */
    initCondition() {
      const req = this.parseReq()
      this.condition = req[this.conditionStr] || {}
      if (this.condition && this.condition.riskBeHandle) {
        this.fromType = this.condition.riskBeHandle
        this.onlySpcialCond = true
        if (this.condition.riskBeHandle === 'License引用风险') {
          this.condition.type = ['license']
          this.req[this.conditionStr]['type'] = ['license']
        } else if (this.condition.riskBeHandle === 'Copyright风险') {
          this.condition.type = ['copyright']
          this.req[this.conditionStr]['type'] = ['copyright']
        } else if (this.condition.riskBeHandle === 'LicenseCopyright风险') {
          this.condition.type = ['license', 'copyright']
          this.req[this.conditionStr]['type'] = ['license', 'copyright']
        }else if (this.condition.riskBeHandle === 'License兼容合规数') {
          this.condition.compatible = ['Yes']
          this.req[this.conditionStr]['compatible'] = ['Yes']
        }else if (this.condition.riskBeHandle === 'License兼容未确认数') {
          this.condition.compatible = ['No']
          this.req[this.conditionStr]['compatible'] = ['No']
        }else if (this.condition.riskBeHandle === 'License兼容未识别数') {
          this.condition.compatible = ['Unrecognized']
          this.req[this.conditionStr]['compatible'] = ['Unrecognized']
        }
      }
      switch (this.fromType) {
        case 'unConfirmedFileNum':
          this.condition.reviewStatus = ['未分析', '待审核', '审核拒绝']
          break
        case '高风险':
          this.condition.reviewStatus = ['未分析', '待审核', '审核拒绝']
          this.condition.riskLevel = ['high']
          break
        case '低风险':
          this.condition.reviewStatus = ['未分析', '待审核', '审核拒绝']
          this.condition.riskLevel = ['low']
          break
        case 'confirmedFileNum':
          // this.condition.clarifyType = ['有风险', '无风险', '误报', '非片段引用']
          this.condition.reviewStatus = ['审核通过']
          break
        case '人工分析数量':
          // this.condition.clarifyType = ['有风险', '无风险', '误报', '非片段引用']
          this.condition.reviewStatus = ['审核通过']
          this.condition.committerType = ['manual']
          break
        case '自动分析数量':
          // this.condition.clarifyType = ['有风险', '无风险', '误报', '非片段引用']
          this.condition.reviewStatus = ['审核通过']
          this.condition.committerType = ['auto']
          break
      }
      if (!util.isEmptyValue(req) && req.chooseGitUrl && req.pathName) {
        this.lastActiveName = req.pathName
        this.defaultChooseNode = [this.lastActiveName]
      }
      this.initHeaderCondition()
    },
    initHeaderCondition(params) {
      const condition = params || this.condition

      // 梳理数据的配制参数
      this.combinationCondition.forEach((list) => {
        if (['type', 'clarifyType', 'reviewStatus'].includes(list.key)) {
          this.headerDefaultFilter[list.key].filteredValue = util.isEmptyValue(
            condition[list.key]
          )
            ? []
            : condition[list.key]
          this.headerDefaultFilter[list.key].multiple = true
          list.valueList.forEach((lab) => {
            lab.text = lab.label
          })
          this.headerDefaultFilter[list.key].filters = list.valueList
        }
      })
    },

    /**
     * 支持双击编辑单条信息
     */
    updateListfiled(row) {
      this.chooseObj.clarifyType = this.chooseObj.clarifyType
        ? this.chooseObj.clarifyType
        : row.clarifyType && row.clarifyType !== '未确认'
          ? row.clarifyType
          : ''
      this.chooseObj.clarifyRemark = this.chooseObj.clarifyRemark
        ? this.chooseObj.clarifyRemark
        : row.clarifyRemark || ''
      this.chooseObj.clarifyAuthor =
        (this.userInfo && this.userInfo.userName) || ''
      this.chooseObj.id = row._id
      this.isBatchStatus = false
      this.batchUpdatePathDig = false
      this.dialogVisible = true
    },

    // 修改组件类型中的分析结果，分析说明信息联动
    changeClarifyType() {
      this.chooseObj.clarifyRemark =
        this.globalConstant.analyseResult[this.chooseObj.clarifyType] || ''
    },

    // 确认修改列表信息
    confirmUpdateInfor() {
      // 分析结果中确认人、分析结果是必填项
      if (!this.chooseObj.clarifyType || !this.chooseObj.clarifyAuthor) {
        this.$message({
          message: '请检查下修改信息，分析结果和确认人信息是必填项。',
          type: 'warning'
        })
        return
      }
      const params = {
        ids: [this.chooseObj.id],
        clarifyType: this.chooseObj.clarifyType,
        clarifyRemark: this.chooseObj.clarifyRemark,
        clarifyAuthor: this.chooseObj.clarifyAuthor,
        type: 'version',
        community: this.chooseGitObject.community,
        repository: this.chooseGitObject.repository
      }
      this.chooseUpdateId = ''
      this.reLoading = true
      softWareCompent
        .confirm(params)
        .then((res) => {
          this.reLoading = false
          this.$message({
            message: '确认成功',
            type: 'success'
          })
          this.queryRiskData()
          this.refreshCount()
        })
        .catch((e) => {
          this.reLoading = false
          this.$message({
            type: 'error',
            message: (e && e.message) || '操作失败'
          })
        })
    },

    // 取消修改
    cancelUpdateInfor() {
      this.chooseUpdateId = ''
    },

    // 查看文件的操作记录
    checkObjRecord(row) {
      if (this.showTips) {
        return
      }
      this.activeDetailName = 'comparison'
      this.checkShowObjInfor = row

      if (this.activeName === 'openSourceCompliance') {
        this.operateDetailSts = true;
      } else {
        this.operateDetailStsPro = true;
      }
      this.showContent(row)
      this.vulnerLists = row.vulnerabilities || []
      const newArr = []
      row.copyrights.forEach((item) => {
        newArr.push(typeof item === 'string' ? JSON.parse(item) : item)
      })
      this.copyrights = newArr
      this.licenses = row.licenses || []
      this.localCopyrights = row.localCopyrights || []
      this.localLicenses = row.localLicenses.map((item) => {
        return {
          ...item,
          approveStatus: item.approveStatus
            ? (item.approveStatus === 'true' ? '是' : item.approveStatus === 'false' ? '否' : '')
            : ''
        }
      }) || []
    },
    showContent(row) {
      this.selectRowData = row
      if (!row.fileHash) {
        this.getLoaclCode(row)
        return
      }
      const params = {
        fileHash: row.fileHash
      }
      this.diffValueObj.row = row
      this.drawerLoading = true

      // 开源软件的代码片段获取
      softWareCompent
        .showFileHash(params)
        .then((res) => {
          if (res.code === 200) {
            this.diffValueObj.value = (res && res.data) || ''
            this.getLoaclCode(row)
          }
        })
        .catch((e) => {
          this.drawerLoading = false
        })
    },
    getLoaclCode(row) {
      // 本地代码仓的片段获取
      this.drawerLoading = true
      softWareCompent
        .queryReposContent({ scanId: row.scanId, file: row.fileName })
        .then((_res) => {
          this.diffValueObj.oldValue = (_res && _res.data) || ''
          this.drawerLoading = false
        })
    },

    /** ************************************************导出****************************************************** */
    // 下拉的按钮事件响应导出类型
    expandCommand(type) {
      switch (type) {
        case 'excel':
          type = 'xls'
          break
        case 'pdf':
          type = 'pdf'
          break
        default:
          break
      }
      this.exportFileList(type)
    },
    downloadFile() {
      if (!this.chooseGitObject.fileName) {
        this.$message({
          type: 'error',
          message: '该文件暂不支持下载'
        })
        return
      }
      this.downLoading = true
      const url = 'gateway/analysis-service/open/download/file'
      util.export(
        url,
        'get',
        { fileName: this.chooseGitObject.fileName },
        this.chooseGitObject.fileName,
        this.downloadFileFunc
      )
    },
    downloadFileFunc() {
      this.downLoading = false
    },

    // 手动导出列表
    exportFileList(type) {
      this.exportLoading = true
      const params = {
        scanId: this.chooseGitObject.id,
        type: type,
        typeLevel: 'version'
      }
      softWareCompent.exportDataStatus(params).then((res) => {
        if (res.code === 200) {
          this.rollbackFunc()
        } else {
          this.$message.error(res.message)
        }
      }).catch(err=>{
        this.exportLoading = false
        this.$message.error(err.message)
      })
    },
    handleClick() { },

    // 手动导出 pdf格式
    handleClickExport() {
      this.exportLoading = true

      // 导出的pdf地址
      const url = 'gateway/analysis-service/open/scan/exportPDF'
      util.export(
        url,
        'get',
        { scanId: this.chooseGitObject.id },
        this.chooseGitObject.repository,
        this.rollbackFunc
      )
    },
    rollbackFunc() {
      this.exportLoading = false
      this.exportActiveParams.status = true
    }
  }
}
</script>
<style lang="scss">
.git-url-list {
  .left-content-tree {
    width: 100%;

    .custom-tree-node {
      flex: 1;

      div {
        height: 40px;
        width: 100%;
      }

      > div {
        display: flex;
        align-items: center;
        width: 100%;
      }

      .tree-file-img {
        display: inline-block;
        height: 15px;
        width: 15px;
        flex-shrink: 0;
        margin-right: 5px;

        &.folder {
          background: url('../../../assets/scan/风险文件.png') no-repeat;
        }

        &.file {
          height: 16px;
          background: url('../../../assets/scan/树形文件.png') no-repeat;
        }
      }

      .tree-lable {
        padding-right: 5px;
      }

      // .el-checkbox:last-of-type {
      //   margin-right: 5px;
      // }
    }
  }

  .el-tree {
    .el-tree-node {
      .el-tree-node__content {
        height: 40px !important;
        border-radius: 4px;
        line-height: 40px;

        .el-checkbox {
          margin-right: 10px;
          margin-left: 4px;

          .el-checkbox__inner {
            width: 16px;
            height: 16px;
          }
        }

        .leafNode {
          display: flex;
          align-items: center;

          img {
            margin-right: 8px;

            &.fileImg {
              height: 14px;
            }

            &.txtImg {
              height: 22px;
            }
          }

          span.nodeLabel {
            font-size: 16px;
            margin-left: 5px;
          }
        }
      }
    }
  }
}

.data-detail-content {
  // .el-main {
  //   padding-top: 6px;
  // }
  .el-table__column-filter-trigger i {
    color: #5170ff !important;
    font-size: 16px;
    font-weight: bold;
    margin-left: 5px;
  }
}

.select-field-icon {
  display: inline-block;
  line-height: 32px;
  text-align: center;
}

.repo-multiselect-title {
  font-size: 18px;
  font-family: PingFang SC;
  font-weight: bold;
  color: #191a36;
  line-height: 24px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  > i {
    cursor: pointer;
  }
}

.repo-checkbox {
  margin-top: 0 !important;
}

.check-all {
  display: flex;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid #eef0f1;

  .check-all-box {
    display: flex;

    .check-all-box-button {
      margin: 0 10px !important;
    }
  }
}

.tableList {
  .el-input__inner {
    height: 32px;
  }

  .el-icon-folder-opened,
  .el-icon-folder {
    line-height: 30px;
    margin-right: 5px;
  }

  .el-tree-node__expand-icon {
    font-size: 17px;
  }

  .root-switch-content {
    .el-icon-folder-opened,
    .tableList .el-icon-folder {
      line-height: 20px;
      margin-right: 5px;
    }

    .el-switch__core {
      height: 15px;
    }

    .el-switch__core:after {
      height: 12px;
      width: 12px;
    }
  }
}

.version-path-moudle {
  .el-input {
    position: relative;
    font-size: 14px;
    display: inline-block;
    width: calc(100% - 80px);
  }
}

.drawer {
  .el-drawer__body {
    overflow: auto;
  }

  .content-line {
    padding: 1px 20px;
    display: table-caption;
    width: 100%;
    word-wrap: break-word;
    word-break: break-all;
  }

  .highLight {
    // color: #409eff;
    background-color: yellow;
  }

  pre {
    word-wrap: break-word;
    word-break: break-all;

    ::before {
      content: attr(data-lang);
      display: block;
    }
  }
}

</style>
<style lang="scss" scoped>

#svgLeft {
  width: 328px;
  padding-right: 15px;
  padding-top: 10px;

  .search {
    display: flex;
    margin-bottom: 10px;

    .batch-button {
      margin-left: 10px;
    }
  }
}

#svgResize {
  position: relative;
  flex: 1;
  overflow: auto;
  width: 5px;
  cursor: w-resize;
  float: left;
  border-left: 1px solid #eee;
}

.tableList {
  display: flex;

  .detail-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 10px;
    border-bottom: 1px solid #eef0f1;

    .title {
      font-size: 16px;
      font-weight: bold;
      display: inline-block;
    }

    .divider {
      margin: 0 15px;
    }

    .update-time {
      float: right;
      font-size: 14px;

      .time-num {
        color: #f97c39;
      }
    }
  }

  .review-status {
    display: inline-block;
    text-align: center;
    width: 77px;
    height: 24px;
    line-height: 24px;
    border-radius: 12px;
  }

  .not-solve {
    background: #f4f3f8;
    color: #9395bb;
  }

  .not-examine {
    background: #fff2ea;
    color: #f97c39;
  }

  .examine-refuse {
    background: #fee8ea;
    color: #fa2223;
  }

  .examine-pass {
    background: #edfaf3;
    color: #41cf79;
  }
}

.table-main {
  width: 100%;
  display: flex;
  margin-left: 15px;
  flex-direction: column;
  overflow: auto;

  .dispatch-confirm {
    .data-list-title {
      font-size: 16px;
      font-family: PingFang SC;
      font-weight: bold;
      color: #191a35;
    }

    display: flex;
    justify-content: space-between;
    padding: 10px 0 15px;
    margin-bottom: 15px;
    border-bottom: 1px solid #eef0f1;

    .table-title {
      color: #bbbfc8;
    }

    .file-infors {
      color: #333;
      display: flex;
      text-align: right;
      justify-content: right;
      font-size: 14px;

      > span {
        display: flex;
        align-items: center;
        color: #4971ff;
        padding-left: 30px;

        img {
          padding-right: 6px;
        }

        .item-label {
          color: #bbbfc8;
        }
      }
    }
  }

  .table-list {
    flex: 1;
    flex-grow: 0.95;
    overflow: auto;
  }
}

.loading-content {
  height: 150px;
  width: 100%;
  line-height: 150px;
}

.vulner {
  color: #fff;
  padding: 5px;
}

.vulner-CRITICAL {
  background-color: #f45c5e;
}

.vulner-HIGH {
  background-color: #fa8e5e;
}

.vulner-MEDIUM {
  background-color: #fdca5a;
}

.vulner-LOW {
  background-color: #fd1;
}

.vulner-UNKNOWN {
  background-color: #ccc;
}

.card {
  height: 100%;
  overflow: auto;
}

.tableList {
  height: 100%;
  padding: 20px;
  background: #fff;
  display: flex;
  flex-direction: column;
}

.combination-condition {
  display: inline-block;
  width: 100%;
  margin-bottom: 15px;
}

.db-click-span {
  display: inline-block;
  cursor: pointer;
  width: 100%;
}

.icon-confrim {
  margin: 0 10px;
  color: #5ccbb1;
  font-weight: bold;
  font-size: 20px;
  cursor: pointer;
}

.icon-close {
  font-weight: bold;
  font-size: 20px;
  cursor: pointer;
}

.isClick {
  cursor: pointer;
  color: #4971ff;
  // &:hover{

  //     color: #4971ff;
  // }
}

.file-table-item {
  display: flex;
  align-items: center;

  img {
    padding-right: 5px;
  }

  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  color: #C0C0C0;
  &.link{
    color: #4971FF;
    cursor: pointer;
  }
}

.data-detail-content {
  flex: 1;
  overflow: auto;
  .export-loading {
    display: inline-block;
    margin-right: 10px;
    line-height: 30px;
    float: right;
  }

  .tips{
    position: absolute;
    top: 0;
    left: calc(50% - 200px);
    display: flex;
    align-items: center;
    line-height: 32px;
    background-color: #FEF8E9;
    border-radius: 4px;
    padding-left: 10px;
    padding-right: 10px;
    font-size: 12px;
    font-weight: 400;
    color: #FFA800;
    img{
      margin-right: 5px;
    }
  }

  .operate-btn-list {
    position: absolute;
    top: 0;
    right: 0;
    display: flex;
    align-items: center;

    .export-dropdown-btn {
      margin-left: 10px;

      .dropdown-item {
        display: flex;
        align-items: center;
      }
    }
  }

  .left-content {
    background-color: #fff;
    display: flex;
    flex-direction: column;

    .root-active-select {
      background-color: #f1f4ff !important;
    }

    .root-switch-content {
      display: inline-block;
      width: 100%;
      line-height: 40px;
      margin: 5px 0;
      border-radius: 8px;
      .root-switch-label {
        font-size: 16px;
        color: #606266;
        border-radius: 8px;
        display: flex;
        align-items: center;

        .imgIcon {
          display: inline-block;
          height: 19px;
          width: 20px;
          background: url('../../../assets/system/rootLogo.png') no-repeat;
          flex-shrink: 0;
          margin: 0 10px 0 10px;
        }
      }

      &:hover {
        background-color: #f5f7fa;
        cursor: pointer;
      }
    }

    .custom-tree-node {
      display: flex;
      align-items: center;
      height: 40px;
      line-height: 40px;
      border-radius: 4px;
      font-size: 16px;
    }

    .left-content-tree {
      flex: 1;
      width: 100%;
      padding-bottom: 10px;
      overflow: auto;
    }
  }
}

.text-ellipsis {
  display: inline-block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.comparison-content {
  height: 100%;
  width: 100%;
  min-height: 700px;
}

.records-content {
  // height: 840px;
  height: auto;
  .records-part{
    padding-bottom: 20px;
    padding-top: 20px;
    border-bottom: 2px dashed #ACB7C3;
    &:first-child{
      padding-top: 0px;
    }
    &:last-child{
      border-bottom: none;
    }
    .title{
      font-size: 14px;
      font-weight: bold;
      color: #191A35;
      margin-bottom: 16px;
      .icons{
        display: inline-block;
        span{
          display: inline-block;
          height: 10px;
          width: 10px;
          border-radius: 50%;
          &.blue{
            background-color: #BBCAFF;
            margin-left: -4px;
          }
          &.black{
            background-color: #4971FF;
          }
        }
      }
    }
    .subTitle{
      font-size: 14px;
      color: #000000;
      display: flex;
      align-items: center;
      .icon-img{
        width: 16px;
        height: 16px;
      }
    }
    .part-box{
      margin-top: 10px;
      background-color: #F5F6F8;
      border: 1px solid #EEEEEE;
      border-radius: 8px;
      color: #979FA7;
      font-size: 14px;
      padding: 12px 10px;
      min-height: 68px;
      line-height: 27px;
    }
  }
}

.loading-content {
  height: 400px;
}
</style>
