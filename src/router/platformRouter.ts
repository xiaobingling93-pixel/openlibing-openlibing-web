
const PlatformRelease = () => import('@/views/Publish/platformRelease/platformRelease.vue');
const PlatformReleaseLtsReviewDetail = () => import('@/views/Publish/platformRelease/ltsComponents/publishReviewDetail/index.vue');

const platformRouter = [
    {
        path: 'openeulerPublishReview',
        name: 'openeulerPublishReview',
        component: PlatformRelease,
        meta: {
            title: '发布评审',
            auth: 'platform_release_openeuler',
            isOpeneulerPublishPlatform: true
        },
    },
    {
      path: 'openeulerPublishReview/lts/reviewDetail',
      name: 'openeulerReleaseReviewDetail',
      component: PlatformReleaseLtsReviewDetail,
      meta: {
        title: '发布评审',
        noKeepAlive: true,
        auth: 'platform_release_lts_config',
        isOpeneulerPublishPlatform: true
      },
    },
]

export default platformRouter;
