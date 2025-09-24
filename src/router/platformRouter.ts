
const PlatformRelease = () => import('@/views/Publish/platformRelease/platformRelease.vue');
const PlatformReleaseUpdate = () => import('@/views/Publish/platformRelease/updateVersion.vue');
const PlatformReleaseLTS = () => import('@/views/Publish/platformRelease/ltsVersion.vue');
const PlatformReleaseLtsReviewDetail = () => import('@/views/Publish/platformRelease/ltsComponents/publishReviewDetail/index.vue');
const PlatformReleaseLtsReviewOverview = () => import('@/views/Publish/platformRelease/ltsComponents/publishReviewDetail/reviewOverview/index.vue');
const PlatformReleaseLtsTransferTesting = () => import('@/views/Publish/platformRelease/ltsComponents/publishReviewDetail/transferTesting/index.vue');

const platformRouter = [
    {
        path: 'platformRelease',
        name: 'platformRelease',
        component: PlatformRelease,
        redirect: '/apps/platformRelease/update',
        meta: {
            title: '发布评审',
            auth: 'platform_release_openeuler',
            isOpeneulerPublishPlatform: true
        },
        children: [
          {
            path: 'update',
            name: 'platformReleaseUpdate',
            component: PlatformReleaseUpdate,
            meta: {
                auth: 'platform_release_update',
                isOpeneulerPublishPlatform: true
            },
          },
          {
            path: 'lts',
            name: 'platformReleaseLts',
            component: PlatformReleaseLTS,
            meta: {
              auth: 'platform_release_lts',
              isOpeneulerPublishPlatform: true
            },
          },
        ]
    },
    {
      path: 'platformRelease/lts/reviewDetail',
      name: 'reviewDetail',
      component: PlatformReleaseLtsReviewDetail,
      redirect: '/apps/platformRelease/lts/reviewDetail/reviewOverview',
      meta: {
        title: 'LTS发布评审详情',
        auth: '	platform_release_lts_config',
        isOpeneulerPublishPlatform: true
      },
      children: [
        {
          path: 'reviewOverview',
          name: 'reviewOverview',
          component: PlatformReleaseLtsReviewOverview,
          meta: {
            auth: 'platform_release_lts_config',
            isOpeneulerPublishPlatform: true
          },
        },
        {
          path: 'transferTesting',
          name: 'transferTesting',
          component: PlatformReleaseLtsTransferTesting,
          meta: {
            auth: 'platform_release_lts_config',
            isOpeneulerPublishPlatform: true
          },
        },
      ]
    },
]

export default platformRouter;
