<template>
  <div
    style="height:50px;display:flex;align-items:center;padding:20px;cursor: pointer;"
  >
    <el-tag
      style="margin-right:20px"
      v-for="(tag, index) in getMenus"
      :key="tag.name"
      :closable="getMenus.length > 1"
      @click.native="changeMenu(tag)"
      @close="handleClose(tag, index)"
      :effect="routePath === tag.path ? 'dark' : 'plain'"
    >
      {{ $t(`${tag.name}`) }}
    </el-tag>
  </div>
</template>

<script>
import { mapGetters, mapState } from 'pinia'
export default {
  computed: {
    routePath () {
      switch (true) {
      case this.$route.path === '/management/addreleasenote':
        return '/management/releasenote'
      case this.$route.path.includes('/management/updatereleasenote'):
        return '/management/releasenote'
      default:
        return this.$route.path
      }
    },
    ...mapGetters(['getCurrentMenu', 'getMenus'])
  },
  methods: {
    ...mapState(['setCurrentMenu', 'delMenu', 'changeAMenu', 'clearMenus']),
    handleClose (tag, index) {
      if (tag.path !== this.$route.path) {
        this.delMenu(tag)
        return
      } else {
        if (this.getMenus.length === 1) {
          this.$router.push('/management')
        } else {
          if (index === 0) {
            this.$router.push(this.getMenus[1].path)
          } else {
            this.$router.push(this.getMenus[index - 1].path)
          }
        }
      }
      this.delMenu(tag)
    },
    changeMenu (tag) {
      this.$router.push(tag.path)
      this.changeAMenu(tag)
    }
  }
}
</script>

<style></style>
