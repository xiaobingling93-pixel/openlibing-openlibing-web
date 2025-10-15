import { sendUemRecord } from '@/api/api';
import router from '@/router/router';

export default data => {
  sendUemRecord({
    data: {
      operationUrl: router.currentRoute.value.fullPath,
      operationModule: 'default',
      ...data,
    },
  });
};
