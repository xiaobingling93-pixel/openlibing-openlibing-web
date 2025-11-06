<template>
  <div class="cookie-container">
    <h1>
      <img src="@/assets/images/next.png" alt="" />
      <span> Cookie政策</span>
      <img src="@/assets/images/pre.png" alt="" />
    </h1>
    <el-divider></el-divider>
    <div class="content" v-html="compiledMarkdown"></div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import MarkdownIt from 'markdown-it';
import markdownContent from '@/assets/md/cookie.md?raw';
import { useAppStore } from '@/stores/app';

const compiledMarkdown = ref('');
const app = useAppStore();

const md = new MarkdownIt();
md.set({
  html: true,
});
compiledMarkdown.value = md.render(markdownContent);

onMounted(() => {
  document.getElementById('cookie-set').addEventListener('click', () => {
    app.setShowCookiePolicy(true);
  });
});
</script>
<style lang="less" scoped>
.cookie-container {
  width: 100%;
  margin: 0 auto;
  color: #000;
  font-size: 14px;
  line-height: 24px;

  h1 {
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    line-height: 24px;
    margin: 28px 0 42px 0;

    img {
      margin: 0 10px;
    }
  }

  .content {
    margin-top: 32px;
    padding-bottom: 20px;
    line-height: 28px;

    /deep/h2 {
      margin: 20px 0;
    }
  }
}

:deep .m-cookie-set {
  color: #5e7ce0;
  cursor: pointer;
}

:deep li {
  list-style: initial;
  margin-left: 25px;
}
</style>
