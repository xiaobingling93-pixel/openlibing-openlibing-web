<template>
  <div class="image" style="display:flex">
    <template>
      <div
        class="img"
        v-for="(item, index) in imgs"
        @click="deleteImg(index)"
        :key="item.alt"
      >
        <img class="img" :src="item.src" :key="item.alt" />
        <i class="el-icon-delete"></i>
      </div>
    </template>
    <el-upload
      class="upload-img"
      ref="upload"
      name="imageFile"
      :action="action"
      :on-success="uploadSuccess"
      multiple="3"
      :accept="accept"
      :show-file-list="false"
      :on-exceed="handleExceed"
      :on-progress="uploading"
      :file-list="fileList"
      :before-upload="beforeAvatarUpload"
      :disabled="lock"
    >
      <div class="add">+</div>
    </el-upload>
  </div>
</template>

<script>
import * as imageConversion from 'image-conversion'
import { getImage } from '../../../api/home'

export default {
  props: {
    index: { type: Number },
    images: { type: null },
    type: { type: String }
  },
  data () {
    return {
      src: '',
      lock: false,
      imgSrc: '',
      imgShow: false,
      imgs: [],
      action: '/api/ci-backend/ci-portal/excel/v1/summary/upload/images',
      // 如果在html中携带accept则默认选择规定类型的文件，否则可以在钩子函数中判断上传的文件类型
      accept: '.jpg,.png',
      // .doc,.docx,.ppt,.xls,.xlsx,.wps,.dps,.pdf,.txt,
      fileList: []
    }
  },
  created () {
    Array.isArray(this.images) &&
      this.images.forEach(async item => {
        this.imgs.push({
          src: 'data:image/png;base64,' + (await this.getImage(item)),
          alt: item
        })
      })
  },
  methods: {
    async getImage (url) {
      const { result } = await getImage(url)
      return result ? result.image : ''
    },
    deleteImg (num) {
      this.imgs.splice(num, 1)
      const index = this.index
      const imgs = this.imgs
      const type = this.type
      this.$ebus.$emit('GET_IMGS', { index, imgs, type })
    },
    beforeAvatarUpload (file) {
      const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
      if (!isJpgOrPng) {
        this.$message.error('上传头像图片只能是 JPG 或 PNG 格式!')
        return false
      }
      return new Promise(resolve => {
        // 压缩到100KB,这里的100就是要压缩的大小,可自定义
        imageConversion.compressAccurately(file, 400).then(res => {
          resolve(res)
        })
      })
    },
    uploading () {},
    handleExceed () {},
    uploadSuccess (res) {
      // 图片上传成功后即调用的函数
      this.imgs.push({
        src: 'data:image/png;base64,' + res.result.image,
        alt: res.result.imageUrl
      })
      const index = this.index
      const imgs = this.imgs.map(item => item.alt)
      const type = this.type
      this.$ebus.$emit('GET_IMGS', { index, imgs, type })
    }
  }
}
</script>

<style lang="less" scoped>
.image {
  .img {
    height: 80px;
    width: 80px;
    position: relative;
    cursor: pointer;
    margin: 2px;
    img {
      height: 100%;
      width: 100%;
      border-radius: 4px;
    }
    i {
      font-size: 20px;
      position: absolute;
      top: calc(50% - 10px);
      left: calc(50% - 10px);
      display: none;
    }
    &:hover i {
      display: inline-block;
      z-index: 10;
    }
  }
  .img:hover {
    opacity: 0.8;
  }
}
.add {
  font-size: 20px;
  margin: 4px 0 0 4px;
  line-height: 78px;
  width: 78px;
  border: 1px solid gray;
  border-radius: 4px;
}
</style>
