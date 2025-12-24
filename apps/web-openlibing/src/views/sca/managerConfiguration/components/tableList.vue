<template>
  <div class="table-list">
    <div class="sca-table">
      <el-table
        :data="tableShowDatas"
        style="width: 100%"
        row-key="id"
        :tree-props="{ children: 'children' }"
        class="table-common"
        max-height="calc(100vh - 475px)"
        border
        @selection-change="handleSelectionChange"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column type="selection" width="45" />
        <el-table-column
          v-for="column in tableHeader"
          :key="column.id"
          :label="column.label"
          :column-key="column.id"
          :min-width="column.width"
          show-overflow-tooltip
        >
          <template #default="scope">
            <span v-if="column.id === 'operate'" class="link">
              <span
                class="linkTxt"
                @click="handleSelectionChange([scope.row], '1')"
              >
                <el-icon>
                  <Delete />
                </el-icon>
              </span>
              <span class="linkTxt">
                <span type="primary" @click="effective(scope.row)"
                  >立即生效</span
                >
              </span>
            </span>
            <span v-else>
              {{
                scope.row[column.id] || scope.row[column.id] === 0
                  ? scope.row[column.id]
                  : '--'
              }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <sca-pagination
      :hidden="total < 10"
      v-model:page="pagesConfig.pageNo"
      v-model:limit="pagesConfig.pageSize"
      :total="total"
      @pagination="fetchData"
    />
  </div>
</template>
<script>
import systemConfiguration from '@/api/scaApi/systemConfiguration';
import Empty from '@/components/Empty.vue';

export default {
  name: 'TableList',
  components: { Empty },
  props: {
    tableShowDatas: {
      type: Array,
      default: () => {
        return [];
      },
      require: true,
    },
    total: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      tableHeader: [
        { label: '代码仓名称', id: 'repository' },
        { label: '平台', id: 'platform' },
        { label: '供应商', id: 'vendor' },
        { label: '组件名称', id: 'shieldRole' },
        { label: '屏蔽问题个数', id: 'hitsNumber' },
        { label: '创建者', id: 'creator' },
        { label: '创建时间', id: 'created' },
        { label: '操作', id: 'operate' },
      ],
      pagesConfig: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
    };
  },
  computed: {},
  mounted() {
    this.init();
  },
  methods: {
    init() {
      Object.assign(this.pagesConfig, {
        total: (this.tableDatas || []).length,
        pageNo: 1,
        pageSize: 10,
      });
    },
    fetchData(pages) {
      this.$emit('pageChange', pages);
    },
    handleSelectionChange(val, status) {
      this.$emit('handleSelectionChange', val, status);
    },
    effective(row) {
      const params = {
        communityName: row.communityName,
        repository: row.repository,
        vendor: row.vendor,
        shieldRole: row.shieldRole,
      };
      systemConfiguration
        .effective({ data: params })
        .then((res) => {
          this.$message({
            type: 'success',
            message: res.message || '已生效',
          });
        })
        .catch((e) => {
          this.$message({
            type: 'error',
            message: e.message || '未生效',
          });
        });
    },
  },
};
</script>

<style lang="less" scoped>
.link {
  .linkTxt {
    color: #4971ff;
    cursor: pointer;
    margin-right: 15px;
    i {
      color: #000000;
    }
  }
  .el-icon-delete,
  .el-icon-edit {
    cursor: pointer;
    margin-right: 10px;
  }
}
</style>
