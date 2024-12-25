
interface listItem{
   id:number,
   name:string,
   icon?:string,
   iconfont?:string,
   permissionsMark?:string
   command?:string 
}
// 能力中心下拉
const list:Array<listItem>=[
    {   id:2,
        name:'common.inspectionCenter',
        icon:require('../../assets/images/jczx.png'),
        permissionsMark:'check_center',
        command:'inspection'
    }
]
// 用户下拉列表
const profileList:Array<listItem>=[
    // {   id:1,
    //     name:'feedBack.service',
    //     // icon:require('../../assets/images/myorder.png'),
    //     iconfont: 'iconfont icon-fuwudan',
    //     permissionsMark:'background_config',
    //     command:'service'
    // },
    {   id:2,
        name:'common.logout',
        // icon:require('../../assets/images/exit.png'),
        iconfont: 'iconfont icon-tuichu1',
        permissionsMark:'',
        command:'loginOut'
    }
]
export default{
   list,
   profileList
}