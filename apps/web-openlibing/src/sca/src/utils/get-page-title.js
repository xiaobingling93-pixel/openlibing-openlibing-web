import defaultSettings from '@/sca/src/settings';

const title = defaultSettings.title || 'CloudSCA';

export default function getPageTitle(pageTitle) {
  if (pageTitle) {
    return `${pageTitle} - ${title}`;
  }
  return `${title}`;
}
