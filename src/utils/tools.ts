/**
    解析restful接口参数
 */
export const parseRestfulUrl = (url: string, restfulParams: any): string => {
    let tmpUrl = url;

    Object.keys(restfulParams).forEach(
        key => (tmpUrl = tmpUrl.replace(`{${key}}`, restfulParams[key])),
    );

    return tmpUrl;
};

export const validateHwEmail = (rule: any, value: string, callback: any) => {
  const reg = /^[a-zA-Z0-9._%+-]+@(huawei\.com|h-partners\.com|huawei-partners\.com)$/
  if(!value) {
    callback(new Error('请输入华为邮箱'))
  } else if(!reg.test(value.trim())) {
    callback(new Error('华为邮箱，后缀为@huawei.com或@h-partners.com或@huawei-partners.com'))
  } else {
    callback()
  }
}
