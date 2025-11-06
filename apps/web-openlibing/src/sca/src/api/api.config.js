export function env(type) {
  const env = {
    policy: 'gateway/policy-service/',
    config: 'gateway/config-service/',
    analysis: 'gateway/analysis-service/',
    dm: 'gateway/dm-service/',
  };
  const cloudSCA = type ? env[type] : 'data/';
  return cloudSCA;
}

export default env;
