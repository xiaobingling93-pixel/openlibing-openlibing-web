import { defineStore } from 'pinia';

export interface LineParams {
  ruleName?: string;
  total?: number;
  type?: string;
  toolName?: string;
}

function createCodeCheckStore(storeId: string) {
  return defineStore(storeId, {
    state: () => ({
      codeCheckDetail: null,
      lineParams: null as LineParams | null,
      issueCount: {
        codeNum: 0, // 代码问题
        sensitiveNum: 0, // 敏感词问题
        fossNum: 0, // 开源扫描
      },
      tableHeaderList: [] as Array<{ mark: string; data: Array<any> }>,
    }),

    actions: {
      setCodeCheckDetail(payload: any) {
        this.codeCheckDetail = payload;
      },
      setLineParams(data: LineParams): void {
        this.lineParams = data;
      },
      setIssueCount(payload: any) {
        this.issueCount = payload;
      },
      addTableHeaderList(payload: { mark: string; data: Array<any> }) {
        const idx = this.tableHeaderList.findIndex(
          (item) => item.mark === payload.mark,
        );
        if (idx < 0) {
          this.tableHeaderList.push(payload);
        } else {
          this.tableHeaderList.splice(idx, 1, payload);
        }
      },
    },

    getters: {
      getTableHeaderList: (state) => {
        return (mark: string) => {
          const findResult = state.tableHeaderList.find(
            (item) => item.mark === mark,
          );
          return findResult ? findResult.data : [];
        };
      },
    },
  });
}

export const useCodecheckStore = createCodeCheckStore('ckStoreGating');
export const useVersionCheckStore = createCodeCheckStore('ckStoreVersion');
