<template>
  <el-select
    v-model="value"
    multiple
    filterable
    remote
    reserve-keyword
    :remote-method="searchSigOptions"
    v-el-select-loadmore="sigOptionLoadMore"
    collapse-tags
    style="width: 300px"
    @change="handleChange"
    @visible-change="visibleChange"
  >
    <el-option
      v-for="(item, index) in sigOptions"
      :key="index"
      :label="item"
      :value="item"
    >
    </el-option>
    <el-option
      v-if="sigSelectLoading"
      disabled
      :label="$t('common.loading')"
      value="加载中..."
      style="text-align: center; color: #000; cursor: default"
    ></el-option>
  </el-select>
</template>
<script>
import { vulnerabilityView } from '../constant.ts';
import { apiClientInstant } from '@/api/api.ts';

export default {
  name: 'cveSigsPulldownComponent',
  data() {
    return {
      value: [],
      sigOptions: [],
      sigPagination: {
        currentPage: 1,
        pageSize: 20,
        total: 0,
      },
      sigSelectLoading: false,
      community: '',
      filterTxt: '',
    };
  },
  directives: {
    'el-select-loadmore': {
      bind(el, binding) {
        const SELECTWRAP_DOM = el.querySelector(
          '.el-select-dropdown .el-select-dropdown__wrap',
        );
        SELECTWRAP_DOM.addEventListener('scroll', function () {
          const condition =
            this.scrollHeight - this.scrollTop <= this.clientHeight;
          if (condition) {
            binding.value();
          }
        });
      },
    },
  },
  methods: {
    init(value) {
      this.community = value;
      this.searchSigOptions('');
    },
    visibleChange(flag) {
      if (flag && this.filterTxt !== '') {
        this.searchSigOptions('');
      }
    },
    searchSigOptions(val) {
      this.sigOptions = [];
      this.filterTxt = val;
      this.sigPagination.total = 0;
      this.sigPagination.currentPage = 1;
      this.getSigOptions();
    },

    sigOptionLoadMore() {
      const { currentPage, pageSize } = this.sigPagination;
      if (currentPage * pageSize < this.sigPagination.total) {
        this.sigPagination.currentPage++;
        this.getSigOptions('');
      }
    },
    getSigOptions() {
      this.sigSelectLoading = true;
      const { currentPage, pageSize } = this.sigPagination;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/sig/repair/pulldown`,
          {
            data: {
              organization: this.community,
              screeningData: this.filterTxt,
              pageNum: currentPage,
              pageSize,
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          const { code, result, message } = res;
          if (code === 200) {
            this.sigOptions = this.sigOptions.concat(result.data);
            this.sigPagination.total = result.count;
          } else {
            this.sigOptions = [];
            this.sigPagination.total = 0;
            this.$message.error(message);
          }
          this.sigSelectLoading = false;
        })
        .catch(() => {
          this.repairRateTableData = [];
          this.sigPagination.total = 0;
          this.sigSelectLoading = false;
        });
    },
    handleChange() {
      this.$emit('change', this.value);
    },
  },
};
</script>
