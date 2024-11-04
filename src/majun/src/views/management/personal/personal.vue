<template>
  <el-card style="padding:0 20px;height:100%;overflow-y: scroll;">
    <div style="margin:30px 0 0 40px">
      <el-form :model="form" :rules="rules" ref="emailForm">
        <el-form-item label="用户名：" label-width="70px">
          <span>
            {{ userInfo.name }}
          </span>
        </el-form-item>
        <el-form-item label="id：" label-width="70px" prop="email">
          <span>{{ userInfo.id }}</span>
        </el-form-item>
        <el-form-item label="邮箱：" label-width="70px" prop="email">
          <span>{{ userInfo.email }}</span>
        </el-form-item>
        <el-form-item label="login：" label-width="70px" prop="login">
          <span>{{ userInfo.login }}</span>
        </el-form-item>
      </el-form>
    </div>
  </el-card>
</template>

<script>
import { getUserPermission } from '../../../api/home'
export default {
  data () {
    return {
      userInfo: {
        name: '',
        id: '',
        email: '',
        login: ''
      }
    }
  },
  mounted () {
    getUserPermission().then(res => {
      this.userInfo.name = res.result.userName
      this.userInfo.email = res.result.email
      this.userInfo.id = res.result.userId
      this.userInfo.login = res.result.userLogin
    })
  }
}
</script>

<style></style>
