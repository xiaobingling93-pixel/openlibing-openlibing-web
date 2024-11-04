<template>
  <div class="advanced-options">
    <el-form label-position="top">
      <el-form-item :label="$t('ruleConfigure.CustomImage')">
        <el-input
          style="width:50%;padding-right:30px"
          size="small"
          v-model="image"
          :disabled = "operation === 'read'"
        ></el-input>
        <el-button @click="edit" size="medium" v-if="operation==='read'" type="primary">{{ $t('cve.edit') }} </el-button>
        <el-button @click="save" size="medium" v-else type="success">{{ $t('CVETable.save') }} </el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>

import { getCustomImage, setCustomImage } from '@/majun/src/api/Inspection'
export default {
  data () {
    return {
      image: '',
      key: '',
      operation: 'read',
      imageList: []
    }
  },
  computed: {
    taskParmas () {
      if (this.isPoison) {
        return this.repoDetal
      } else {
        return { ...this.$route.params, ...this.$route.query }
      }
    }
  },
  methods: {
    edit () {
      this.operation = 'edit'
    },
    save () {
      setCustomImage({taskId: this.taskParmas.compileTaskId, value: this.image, key: 'customImage'}).then(res => {
        this.operation = 'read'
        this.$message({
          type: 'success',
          message: this.$t('ruleConfigure.ModifiedSuccessfully')
        })
      })
    },
    getCustomImage () {
      getCustomImage({taskId: this.taskParmas.compileTaskId}).then(res => {
        this.image = res.result.info.find(item => item.key === 'customImage').value
      })
    }
  },
  mounted () {
    this.getCustomImage()
  }
}
</script>

<style lang="less" scoped>
.advanced-options {
  padding: 15px;
}
</style>
