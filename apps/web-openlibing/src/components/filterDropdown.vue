<template>
  <el-dropdown
    trigger="click"
    :hide-on-click="true"
    placement="bottom-start"
    @visible-change="visibleChange"
  >
    <span class="el-dropdown-link" ref="">
      {{ label }}
      <i
        v-if="!newFilterIcon"
        class="iconfont icon-screen1641884778617"
        :style="{
          fontSize: '14px',
          color: checkedOptions.length || radioOption || radioOption === 0
            ? '#409eff'
            : '#191919'
        }"
      ></i>
      <el-icon
        v-else
        size="12"
        :color="
          checkedOptions.length || radioOption || radioOption === 0
            ? '#409eff'
            : '#191919'
        "
      >
        <FilterIcon />
      </el-icon>
    </span>
    <template #dropdown>
      <el-dropdown-menu class="filterDropdown">
        <div class="input">
          <el-input
            v-model="searchInfo"
            prefix-icon="Search"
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
            <el-checkbox-group
              @change="checkedChanges"
              v-model="checkedOptions"
            >
              <el-checkbox
                class="infinite-list-item"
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
                :disabled="
                  checkedOptions.length === 0 &&
                  !radioOption &&
                  radioOption !== 0
                "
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
import { Filter as FilterIcon } from '@element-plus/icons-vue';

export default {
  name: 'FilterDropdown',
  components: { FilterIcon },
  props: {
    options: Array,
    label: String,
    name: String,
    type: String,
    prop: String,
    queryProp: String,
    refresh: Boolean,
    newFilterIcon: Boolean,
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
      arrowGrey:
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAcAAAAGBAMAAAD9IJlFAAAAJFBMVEUAAACHi5OFiZOGipODipGGipOGipKFipKGi5KDiZCAgJWGipOFkijRAAAAC3RSTlMAgEzwJdTTm2UnDJ2BlwwAAAAlSURBVAjXY1AUFGxgqN69O4Fh6e7NExhYrDcxMDBoCwAJFgYGAIR0BujXkyFCAAAAAElFTkSuQmCC',
      arrowBlue:
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAcAAAAGBAMAAAD9IJlFAAAALVBMVEUAAABJb/9IcP9Fb/9Icf9Icf9JcP9Jcf9Icf9Jcf9Kcf9Ib/9Hcv9Ed/9Jcf/q6bXYAAAADnRSTlMAd1Ys9PPa2aKMYUcvD3nbyiAAAAAlSURBVAjXY9goKLiAoe/duwKGa++eGDAwxz1iYGDQmwAkeBgYALA2CTMi5TOcAAAAAElFTkSuQmCC',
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
        arr.map((item) => {
          return {
            label: item,
            value: item,
          };
        }),
      );
      if (this.checkAll) {
        this.checkedOptions = this.showOptions.map((item) => item.value);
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
      return this.options.filter(
        (item) => (item.label + '').indexOf(this.searchInfo) !== -1,
      );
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
      return this.options.find((item) => item.value === value);
    },
    search() {
      let result = [];
      if (this.type === 'radio') {
        result = [this.findOption(this.radioOption)];
      } else {
        result = this.checkedOptions.map((item) => {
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
          this.checkedOptions = this.showOptions.map((item) => item.value);
        } else {
          this.checkedOptions = this.showOptions.map((item) => item.value);
        }
      } else {
        this.checkedOptions = [];
      }
      const checkedCount = this.checkedOptions.length;
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.showOptions.length;
      this.checkAll = checkedCount === this.showOptions.length;
    },
    checkedChanges(value) {
      const checkedCount = this.checkedOptions.length;
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.showOptions.length;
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
      color: #191919;
      font-size: 14px;
      &::placeholder {
        color: #bebebe;
      }
    }
  }
  .el-checkbox,
  .el-radio {
    line-height: 36px;
    display: flex;
    align-items: center;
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
      color: #191919;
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
    .el-radio-group {
      display: flex;
      .el-radio {
        width: 100%;
      }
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
