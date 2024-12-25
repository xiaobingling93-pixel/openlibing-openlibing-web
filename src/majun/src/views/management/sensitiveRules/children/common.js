import {
  getSensitiveType,
  getSensitiveConfig
} from '@/majun/src/api/ruleSet'
import { ElMessage } from 'element-plus'

export async function getSensitiveTypes () {
  const { code, result, message } = await getSensitiveType()
  if (code === 200 && result) {
    return result
  } else {
    ElMessage.error(message)
  }
}

export async function getSensitiveConfigs () {
  const { code, result, message } = await getSensitiveConfig()
  if (code === 200 && result) {
    return result
  } else {
    ElMessage.error(message)
  }
}
