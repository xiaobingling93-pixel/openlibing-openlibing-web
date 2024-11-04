<template>
  <div class='b-input'>
    <el-input v-model="searchValue" :placeholder="$t(placeholder)" :size='size' :style="inputStyle" @keyup.enter.native="handleClik" @blur="handleClik"></el-input>
    <div :class="['search-btn',searchBtnStyle]" @click.stop="handleClik">
     <i class="el-icon-search"></i>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    width: {
      type: String,
      default: '300px'
    },
    size: {
      type: String,
      default: 'small',
      validator (value) {
        return ['', 'medium', 'small', 'mini'].includes(value)
      }
    },
    placeholder: {
      type: String,
      default: 'platformRelease.keyword'
    }
  },
  data () {
    return {
      searchValue: '',
      inputStyle: {
        width: this.width
      }
    }
  },

  components: {},

  computed: {
    searchBtnStyle () {
      let styleList = {
        default: 'search-btn__default',
        medium: 'search-btn__medium',
        small: 'search-btn__small',
        mini: 'search-btn__mini'
      }
      return this.size ? styleList[this.size] : styleList['default']
    }
  },

  mounted () {},

  methods: {
    handleClik () {
      this.$emit('handleSearch', this.searchValue)
    }
  }
}

</script>
<style lang='less' scoped>
.b-input{
    display: flex;
    justify-content:flex-start;
    align-items: center;
    .search-btn{
        display: flex;
        justify-content: center;
        align-items: center;
        background: #4971ff;
        color: #fff;
        border-radius: 0 5px 5px 0;
        border: 1px solid #4971ff;
    }
    .el-input{
        /deep/.el-input__inner{ border-radius: 5px 0px 0px 5px;}
    }
    .search-btn__medium{
        width: 36px;
        height: 36px;
    }
    .search-btn__default{
        width: 40px;
        height: 40px;
    }
    .search-btn__small{
        width: 32px;
        height: 32px;
    }
    .search-btn__mini{
        width: 28px;
        height: 28px;
    }
}
</style>
