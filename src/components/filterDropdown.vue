<template>
  <el-dropdown
    trigger="click"
    :hide-on-click="true"
    placement="bottom-start"
    @visible-change="visibleChange"
  >
    <span class="el-dropdown-link" ref="">
      {{ label }}
      <img
        class="arrowImg"
        :src="checkedOptions.length || radioOption || radioOption === 0 ? arrowBlue : arrowGrey"
        alt=""
      />
    </span>
    <template #dropdown>
      <el-dropdown-menu class="filterDropdown">
        <div class="input">
          <el-input
            v-model="searchInfo"
            prefix-icon="el-icon-search"
            clearable
            :placeholder="$t('platformRelease.keyword')"
            @input="searchInput"
          />
        </div>

        <div class="contentBox" v-infinite-scroll="load" v-loading="loading">
          <template v-if="type === 'radio'">
            <el-radio-group v-model="radioOption">
              <el-radio
                style="display: block; margin-top: 8px"
                v-for="option in showOptions"
                :label="option.value"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </el-radio>
            </el-radio-group>
          </template>
          <template v-else>
            <el-checkbox-group @change="checkedChanges" v-model="checkedOptions">
              <el-checkbox
                class="infinite-list-item"
                style="display: block"
                v-for="option in showOptions"
                :label="option.value"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </el-checkbox>
            </el-checkbox-group>
          </template>
        </div>
        <div class="bottomBtns">
          <el-checkbox
            v-if="type !== 'radio'"
            :indeterminate="isIndeterminate"
            v-model="checkAll"
            @change="selectAll"
          >
            {{ $t('cve.selectAll') }}
          </el-checkbox>
          <div class="btns">
            <el-dropdown-item>
              <el-button
                type="primary"
                :disabled="checkedOptions.length === 0 && !radioOption && radioOption !== 0"
                @click="search"
              >
                {{ $t('common.screen') }}
              </el-button>
            </el-dropdown-item>
            <el-dropdown-item>
              <el-button type="info" @click="reset">
                {{ $t('common.reset') }}
              </el-button>
            </el-dropdown-item>
          </div>
        </div>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>
<script>
export default {
  name: 'FilterDropdown',
  props: {
    options: Array,
    label: String,
    name: String,
    type: String,
    prop: String,
    queryProp: String,
    refresh: Boolean,
  },
  data() {
    return {
      checkedOptions: [],
      showAllOptions: [],
      searchInfo: '',
      showOptions: [],
      clickCheckd: [],
      checkAll: false,
      isIndeterminate: true,
      step: 500,
      pageSize: 20,
      pageNum: 1,
      count: 0,
      total: 0,
      loading: false,
      radioOption: '',
      arrowGrey: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAcAAAAGCAYAAAAPDoR2AAAAAXNSR0IArs4c6QAAAHxJREFUGFdjbO2Y7MnEzGDGgAb+M/x/xtjaNWk2IwNjCrokA8P/K4wNDVN52Lj+nWBgYNBGUvDx7/+/5owggeauiarMDEynGRgY+BkYGP4x/GcIrirP3QCWBIGW7km+TP8ZN/z/z9BeXZ5bAxKDS8JMqC3Lv8PAwPAfxAcA07YlR7ZZ10AAAAAASUVORK5CYII=',
      arrowBlue: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAcAAAAGCAYAAAAPDoR2AAAAAXNSR0IArs4c6QAAAIBJREFUGFddijEOwWAARt9XsQmnsElqtYv2BBKDK5CKxC2IK5hID9AjGKwmq83eoQm+5m/C0Ld9731K104EY1oo4qU080mwbEfgoenOg27FDTH8HQzlGyYKYrbyKOpwFfQA82VRHHVpYiDJPJc5S+yLg7bB/WNz2DjuP7nnuT5h18HKIJW1ZPojAAAAAElFTkSuQmCC',
    };
  },
  methods: {
    setOptions(dataList) {
      const { data, count } = dataList;
      this.total = count;
      let arr = data;
      if (data && data.length === 1 && Array.isArray(data[0])) {
        arr = data[0];
      }
      this.showOptions = this.showOptions.concat(
        arr.map(item => {
          return {
            label: item,
            value: item,
          };
        }),
      );
      if (this.checkAll) {
        this.checkedOptions = this.showOptions.map(item => item.value);
      }
      this.loading = false;
    },
    init() {
      if (this.options && this.options.length) {
        this.showOptions = this.filterOptions();
      } else {
        if (!this.showOptions.length) {
          this.loading = true;
          this.count = 0;
          this.$emit('getOptions', {
            searchInfo: this.searchInfo,
            pageSize: this.pageSize,
            pageNum: this.pageNum,
            queryField: this.queryProp || this.prop,
          });
        }
      }
    },
    load() {
      if (this.pageNum * this.pageSize < this.total) {
        this.loading = true;
        this.pageNum++;
        this.$emit('getOptions', {
          searchInfo: this.searchInfo,
          pageSize: this.pageSize,
          pageNum: this.pageNum,
          queryField: this.queryProp || this.prop,
        });
      }
    },
    subOptions(sourceOptions) {
      const source = JSON.parse(JSON.stringify(sourceOptions));
      return source.splice(this.count * this.step, this.step);
    },
    visibleChange(status) {
      if (status) {
        if (this.refresh) {
          this.searchInfo = '';
          this.showOptions = [];
          this.pageNum = 1;
          this.init();
        } else {
          this.init();
        }
      }
    },
    filterOptions() {
      return this.options.filter(item => (item.label + '').indexOf(this.searchInfo) !== -1);
    },
    setEmpty() {
      this.count = 1;
      this.showOptions = [];
      this.checkedOptions = [];
      this.pageNum = 1;
    },
    searchInput(value) {
      this.setEmpty();
      if (this.options && this.options.length) {
        this.showOptions = this.filterOptions();
      } else {
        this.$emit('getOptions', {
          searchInfo: this.searchInfo,
          pageSize: this.pageSize,
          pageNum: this.pageNum,
          queryField: this.queryProp || this.prop,
        });
      }
    },
    findOption(value) {
      return this.options.find(item => item.value === value);
    },
    search() {
      let result = [];
      if (this.type === 'radio') {
        result = [this.findOption(this.radioOption)];
      } else {
        result = this.checkedOptions.map(item => {
          return {
            label: item,
            value: item,
          };
        });
      }
      this.$emit('change', { name: this.name, data: result, label: this.prop });
    },
    selectAll(checked) {
      if (checked) {
        if (this.searchInfo) {
          this.checkedOptions = this.showOptions.map(item => item.value);
        } else {
          this.checkedOptions = this.showOptions.map(item => item.value);
        }
      } else {
        this.checkedOptions = [];
      }
      const checkedCount = this.checkedOptions.length;
      this.isIndeterminate = checkedCount > 0 && checkedCount < this.showOptions.length;
      this.checkAll = checkedCount === this.showOptions.length;
    },
    checkedChanges(value) {
      const checkedCount = this.checkedOptions.length;
      this.isIndeterminate = checkedCount > 0 && checkedCount < this.showOptions.length;
      this.checkAll = checkedCount === this.showOptions.length;
    },
    reset() {
      this.searchInfo = '';
      this.showOptions = [];
      this.checkedOptions = [];
      this.pageNum = 1;
      this.radioOption = '';
      this.init();
      this.$emit('change', { name: this.name, data: [], label: this.prop });
    },
  },
};
</script>
<style lang="less" scoped>
.divider {
  height: 1px;
  background: #ccc;
  margin: 5px 0;
}
.el-dropdown-menu__item:focus,
.el-dropdown-menu__item:not(.is-disabled):hover {
  background: none !important;
}
</style>
<style lang="less">
.el-dropdown-menu.filterDropdown {
  width: 300px;
  height: auto;
  background: #ffffff;
  box-shadow: 0px 5px 16px 0px rgba(140, 140, 140, 0.25);
  border-radius: 16px;
  padding-top: 25px;
  .input {
    padding: 0 14px;
  }
  .el-input {
    .el-input__inner {
      height: 36px;
      background: #ffffff;
      border: 1px solid #e5e5e5;
      border-radius: 4px;
      color: #000;
      font-size: 14px;
      &::placeholder {
        color: #bebebe;
      }
    }
  }
  .el-checkbox,
  .el-radio {
    line-height: 36px;
    .el-checkbox__input {
      .el-checkbox__inner {
        width: 20px;
        height: 20px;
        &::after {
          height: 7px;
          top: 4px;
          left: 7px;
        }
        &::before {
          height: 3px;
          top: 8px;
        }
      }
    }
    .el-checkbox__label,
    .el-radio__label {
      color: #000;
      padding-left: 12px;
    }
  }
  .contentBox {
    padding: 0 14px;
    max-height: 250px;
    overflow-y: auto;
    min-height: 150px;
    .el-checkbox-group {
      // max-height: 250px;
      // overflow: auto;
      margin: 15px 0;
    }
  }
  .bottomBtns {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #eef0f1;
    padding: 14px;
    .btns {
      display: flex;
      .el-dropdown-menu__item {
        padding: 0;
      }
      .el-button {
        padding: 8px 14px;
        font-size: 14px;
        margin-left: 10px;
        border-radius: 4px;
        &.el-button--info {
          background-color: #ffffff;
          color: #606266;
          border: 1px solid #e5e5e5;
        }
      }
    }
  }
}
</style>
