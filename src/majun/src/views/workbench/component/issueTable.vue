<template>
  <div class='table'>
    <el-table :data="tableData" style="width: 100%" border :header-cell-style="{
          textAlign: 'left',
          height: '38px',
          fontSize: '13px',
          background: '#f8f8f8',
          lineHeight: '24px',
          fontWeight: '600',
          paddingLeft: '14px',
          color: '#191a36'
        }" :row-style="{
          height: '42px'
        }" :cell-style="{
          fontSize: '13px',
          height: '42px',
          color: '#000',
          paddingLeft: '14px',
          borderBottom: '1px solid #eef0f1'
        }">
        <template slot="empty">
        <Empty/>
      </template>
      <el-table-column v-for="item in heander" :key="item.id" :fixed="item.fixed" :min-width="item.width || 180"
        :show-overflow-tooltip="item.isTip">
        <template slot="header">
          <filter-dropdown @change="filter" v-if="item.filters" :name="item.props" :prop="item.props" :type="item.filterType"
            :label="$t(item.label)" :options="item.filters" style="color:#000;cursor:pointer;font-size:13px" />
          <span v-else>{{ $t(item.label) }}</span>
        </template>
        <template slot-scope="{row}">
          <div v-if="item.iconList" class="center">
            <span :style="handleStyle(item,row)"
              class="tag">{{item.switchStatus?formatStatus(row[item.props],item.switchStatus):row[item.props]}}</span>
          </div>
          <div v-else-if="item.isTime" class="center">
            <span>{{row[item.props] |formatTime}}</span>
          </div>
          <div v-else-if="item.button" class="center">
            <el-button type="text" size="small" @click="item.fnName(row)">
              {{ item.buttonName }}</el-button>
          </div>
          <div v-else class="center">
            <i class="define-icon" :style="{background:item.defineBg[row[item.props]]}" v-if="item.defineBg"></i>
            <span
              :style="item.style">{{item.switchStatus?formatStatus(row[item.props],item.switchStatus):row[item.props]}}</span>
          </div>

        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import filterDropdown from '@/majun/src/components/filterDropdown.vue'
export default {
  props: {
    heander: {
      type: Array,
      default: () => {
        return []
      }
    },
    tableData: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data () {
    return {
    }
  },

  components: { filterDropdown },

  computed: {},

  mounted () { },

  methods: {
    filter (filters) {
      this.$emit('filter', filters)
    },
    formatStatus (value, statusObj) {
      return value.toString() ? statusObj[value] : value
    },
    handleStyle (item, row) {
      let styleObj = {
        color: '',
        background: '',
        borderColor: ''
      }
      if (row.issueStateColor) {
        let color = this.colorFormate(row.issueStateColor, 0.1)
        styleObj.color = row.issueStateColor
        styleObj.background = color
        styleObj.borderColor = color
      } else {
        if (item.iconList[row[item.props]]) {
          styleObj.color = item.iconList[row[item.props]].color
          styleObj.background = item.iconList[row[item.props]].bg
          styleObj.borderColor = item.iconList[row[item.props]].bg
        } else {
          styleObj.color = item.iconList['other'].color
          styleObj.background = item.iconList['other'].bg
          styleObj.borderColor = item.iconList['other'].bg
        }
      }
      return styleObj
    },
    colorFormate (data, opacity) {
      let color = data.toLowerCase()
      if (color.includes('#')) {
        if (color.length === 4) {
          let colorNew = '#'
          for (let i = 1; i < 4; i += 1) {
            colorNew += color.slice(i, i + 1).concat(color.slice(i, i + 1))
          }
          color = colorNew
        }
        let colorChange = []
        for (let i = 1; i < 7; i += 2) {
          colorChange.push(parseInt('0x' + color.slice(i, i + 2)))
        }
        return 'rgba(' + colorChange.join(',') + ',' + opacity + ')'
      } else { return color }
    }
  }

}

</script>
<style lang='less' scoped>
.table {
  .define-icon {
    display: inline-block;
    width: 12px;
    height: 12px;
    border-radius: 50%;
  }
  .center {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    img {
      margin-right: 8px;
    }
    i {
      margin-right: 8px;
    }
  }
  .tag {
    display: inline-block;
    height: 24px;
    min-width: 52px;
    line-height: 24px;
    text-align: center;
    padding: 0px 8px;
    border-radius: 24px;
    box-sizing: border-box;
    font-size: 12px;
    border: 1px solid;
  }
}
</style>
