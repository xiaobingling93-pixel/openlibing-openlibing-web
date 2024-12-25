<template>
  <div style="height:800px">
    <split-pane
      :default-percent="18"
      :min-percent="18"
      split="vertical"
      style="width: 100%"
    >
      <template slot="paneL">
        <div style="height:500px;border:1px solid">123</div>
      </template>
      <template slot="paneR">
        <div style="height:500px;border:1px solid">456</div>
      </template>
    </split-pane>
  </div>
</template>

<script>
import splitPane from 'vue-splitpane'
export default {
  components: {
    splitPane
  }
}
</script>

<style></style>
