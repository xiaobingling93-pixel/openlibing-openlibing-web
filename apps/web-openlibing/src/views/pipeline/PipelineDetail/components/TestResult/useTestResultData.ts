import { reactive, ref } from 'vue';

import dayjs from 'dayjs';

import { getPipelineTestReportAxios } from '#/api/api';

export const useTestResultData = () => {
  const tableData = ref([]);
  const tableRef = ref(null);
  const tableLoading = ref(false);
  const tableColumns = ref([
    {
      label: '用例名称',
      prop: 'name',
    },
    {
      label: '用例编号',
      prop: 'number',
    },
    {
      label: '执行结果',
      prop: 'executionResult',
    },
    {
      label: '耗时',
      prop: 'executionTime',
    },
    {
      label: '用例结果',
      prop: 'result',
      width: '150',
    },
    {
      label: '测试环境日志',
      prop: 'env',
      width: '150',
    },
  ]);
  const pagination = reactive({
    pageNum: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    total: 0,
  });

  const lastParams = ref(null);

  const getDuration = (beginTime, endTime) => {
    if (!beginTime || !endTime) return '--';

    const start = dayjs(beginTime);
    const end = dayjs(endTime);

    if (!start.isValid() || !end.isValid()) return '--';

    const diffMs = end.diff(start);

    if (diffMs < 0) return '--';

    const diffSec = Math.floor(diffMs / 1000);

    const h = Math.floor(diffSec / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    const s = diffSec % 60;

    const pad = (n) =>
      (n > 0 ? `${n}h` : '') + (m ? ` ${m}min` : '') + (s ? ` ${s}s` : '');
    return h ? pad(h) : (m ? `${m}min${s ? ` ${s}s` : ''}` : `${s}s`);
  };

  const formatExecutionResult = (state) => {
    const stateMap = {
      passed: '通过',
      failed: '失败',
    };
    return stateMap[state] ?? state ?? '--';
  };

  const loadTestReport = ({
    projectId,
    pipelineId,
    pipelineRunId,
    stepRunIds,
    disabledLoading,
  }) => {
    lastParams.value = {
      projectId,
      pipelineId,
      pipelineRunId,
      stepRunIds,
      disabledLoading,
    };

    tableLoading.value = true;
    return getPipelineTestReportAxios(
      {
        params: {
          projectId,
          pipelineId,
          pipelineRunId,
          stepRunIds,
          pageSize: pagination.pageSize,
          pageNumber: pagination.pageNum,
        },
      },
      {
        disabledLoading: !!disabledLoading,
      },
    )
      .then((res) => {
        if (res.code === 200) {
          const list = res.data?.list ?? [];
          tableData.value = list.map((v) => {
            const executionResult = formatExecutionResult(v.state);
            const executionTime = getDuration(v.beginTime, v.endTime);
            return {
              ...v,
              executionResult,
              executionTime,
            };
          });
          pagination.total = res.data?.totalCount ?? 0;
        }
      })
      .finally(() => {
        tableLoading.value = false;
      });
  };

  const reload = () => {
    if (!lastParams.value) return;
    loadTestReport(lastParams.value);
  };

  const handleSizeChange = (val) => {
    pagination.pageSize = val;
    pagination.pageNum = 1;
    reload();
  };

  const handleCurrentChange = (val) => {
    pagination.pageNum = val;
    reload();
  };

  return {
    tableData,
    tableRef,
    tableLoading,
    tableColumns,
    pagination,
    loadTestReport,
    handleSizeChange,
    handleCurrentChange,
  };
};
