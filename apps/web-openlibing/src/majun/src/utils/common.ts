import { windowOpenNewTab } from '@/majun/src/utils/until';

export interface TableRow {
  target: string;
  type: 'release' | 'debug' | 'test';
  id: string;
  rowspan: number;
}
//文件树类型
export interface FileItem {
  label: string;
  children: FileItem[];
}

//社区领域
interface DomainAndCmt {
  domain: string;
  projectList: string[];
}
//备用头像
interface Avatar {
  name: string;
  bgColor: { background: string };
}
//合并单元格
export function formatRowspanAndColspan(
  tableData: Array<TableRow>,
  tableKey: keyof TableRow = 'id',
): Array<TableRow> {
  for (let i = 0; i < tableData.length; i++) {
    tableData[i].rowspan = 1;
  }
  for (let i = 0; i < tableData.length; i++) {
    for (let j = i + 1; j < tableData.length; j++) {
      if (tableData[i][tableKey] === tableData[j][tableKey]) {
        tableData[i].rowspan++;
        tableData[j].rowspan--;
      }
    }
    i = i + tableData[i].rowspan - 1;
  }
  return tableData;
}

export function download(url: string, filename: string): void {
  if (!url.includes('blob:')) {
    windowOpenNewTab(url);
    return;
  }
  const alink = document.createElement('a');
  alink.style.display = 'none';
  alink.download = filename;
  alink.href = url;
  document.body.appendChild(alink);
  alink.click();
  document.body.removeChild(alink);
}
//导出方法
export function exportData(fileStream: any, filename: string) {
  try {
    let blob = new Blob([fileStream]);
    let url: string = URL.createObjectURL(blob);
    url && download(url, filename);
    URL.revokeObjectURL(url);
  } catch (error: any) {
    throw new Error(error.message);
  }
}

export function formatTime() {
  let date = new Date();
  let year = date.getFullYear();
  let month =
    date.getMonth() + 1 > 10
      ? date.getMonth() + 1
      : '0' + (date.getMonth() + 1);
  let day = date.getDate() > 10 ? date.getDate() : '0' + date.getDate();
  let hours = date.getHours();
  let minutes = date.getMinutes();
  let seconds = date.getSeconds();
  return `${year}${month}${day}${hours}${minutes}${seconds}`;
}

export function findRootFile(files: any) {
  if (toRaw(files) === 'object') {
    for (let k in files) {
      if (toRaw(files[k]) === 'object' && files[k].url) {
        files[k].isLeaf = true;
        files[k].label = k;
        files[k].name = k;
      } else {
        findRootFile(files[k]);
      }
    }
    return files;
  }
}

export function formatFiles(files: any, prefix: string): any {
  let fileReg = /\./g;
  if (toRaw(files) === 'object') {
    if (files.url) {
      return files;
    } else {
      return Object.entries(files).forEach((file) => {
        if (file) {
          if (!fileReg.test(file[0]) && toRaw(file[1]) === 'object') {
            let $file = formatFiles(file[1], prefix);
            if (toRaw($file) === 'object') {
              return $file;
            } else {
              return {
                label: file[0],
                name: file[0],
                children: [...$file],
              };
            }
          } else {
            return file[1];
          }
        }
      });
    }
  }
}

export function getFiles(fileNode: any, targetFiles: FileItem[]): FileItem[] {
  if (fileNode.isLeaf) {
    targetFiles.push(fileNode);
  } else {
    if (fileNode.children) {
      for (let i = 0; i < fileNode.children.length; i++) {
        if (fileNode.children[i].isLeaf) {
          targetFiles.push(fileNode.children[i]);
        } else {
          getFiles(fileNode.children[i], targetFiles);
        }
      }
    }
  }
  return targetFiles;
}

export function firstUpperCase(str: string): string {
  return str.replace(
    /\b(\w)(\w*)/g,
    ($0, $1, $2) => $1.toUpperCase() + $2.toLowerCase(),
  );
}

export function toRaw(target: any): string {
  return Object.prototype.toString.call(target).toLowerCase().slice(8, -1);
}
export function getHost(target: string): string {
  let urlReg = new RegExp(
    /[http|https:][a-zA-Z0-9][-a-zA-Z0-9]{0,62}(\.[a-zA-Z0-9][-a-zA-Z0-9]{0,62})+\.?/g,
  );
  let url = target.match(urlReg);
  return url ? url[0] : '';
}
export function getUrlPrefix(href: string) {
  let reg = new RegExp(/(\w+):\/\/([^/:]+)(:\d*)?/);
  let matchObj = href.match(reg);
  return matchObj ? matchObj[0] : '';
}
export const SEVERITY_MAP = [
  {
    level: '0',
    label: 'terminal',
  },
  {
    level: '1',
    label: 'serious',
  },
  {
    level: '2',
    label: 'normal',
  },
  {
    level: '3',
    label: 'hint',
  },
];
export const STATUS_MAP = [
  {
    level: '0',
    label: 'unhandled',
  },
  {
    level: '1',
    label: 'handled',
  },
  {
    level: '2',
    label: 'ignored',
  },
  {
    level: '3',
    label: 'examine',
  },
  {
    level: '4',
    label: 'invalid',
  },
];
export const FAIL_REASONS = [
  { label: 'common.failReasons.npm', value: 'npm' },
  {
    label: 'common.failReasons.downloadCatch',
    value: 'download code failed:catch exception',
  },
  { label: 'common.failReasons.compileFailed', value: 'compile failed' },
  { label: 'common.failReasons.download', value: 'download code failed' },
  { label: 'common.failReasons.install', value: 'install' },
  { label: 'common.failReasons.testFailed', value: 'test failed' },
  {
    label: 'common.failReasons.triggerPipelineTimeout',
    value: 'trigger pipeline timeout',
  },
  // { label: 'common.failReasons.prebuilts', value: 'prebuilts_download' },
  { label: 'common.failReasons.others', value: 'others' },
];
export const SUCCESS = 'success'; //成功
export const PASS = 'pass'; //成功
export const FAILED = 'failed'; //失败
export const INTERRUPT = 'interception'; //失败
export const RUNNING = 'running'; //正在执行
export const WAITING = 'wait'; //等待执行
export const WARNING = 'warning'; //警告
export const REJECT = 'reject'; //无需执行

export const lgComparisontable = {
  js: 'JavaScript',
  javascript: 'JavaScript',
  go: 'Go',
  cpp: 'cpp',
  css: 'CSS',
  php: 'PHP',
  html: 'HTML',
  java: 'Java',
  csharp: 'csharp',
  python: 'Python',
  typescript: 'TypeScript',
  'C++': 'cpp',
  JAVA: 'Java',
  Ruby: 'RUBY',
  RUBY: 'RUBY',
};

export const languageList = [
  { lg: 'C/C++', value: 'cpp', selected: false },
  { lg: 'Java', value: 'Java', selected: false },
  { lg: 'JavaScript', value: 'JavaScript', selected: false },
  { lg: 'Python', value: 'Python', selected: false },
  { lg: 'PHP', value: 'PHP', selected: false },
  { lg: 'CSS', value: 'CSS', selected: false },
  { lg: 'HTML', value: 'HTML', selected: false },
  { lg: 'Go', value: 'Go', selected: false },
  { lg: 'TypeScript', value: 'TypeScript', selected: false },
  { lg: 'C#', value: 'csharp', selected: false },
  { lg: 'RUBY', value: 'RUBY', selected: false },
  { lg: 'Rust', value: 'Rust', selected: false },
];

export function formatLanguage(language: string) {
  const lowerLanguage = language.toLowerCase();
  let val = '';
  if (lowerLanguage === 'c#' || lowerLanguage === 'csharp') {
    val = 'C#';
  } else if (lowerLanguage === 'c++' || lowerLanguage === 'cpp') {
    val = 'C/C++';
  } else if (lowerLanguage === 'js') {
    val = 'JavaScript';
  } else {
    const tmp = languageList.find(
      (item) => item.value.toLowerCase() === lowerLanguage,
    );
    if (tmp) {
      val = tmp.lg;
    } else {
      val = language;
    }
  }
  return val;
}

export function generatedAvatar(text: string): Avatar {
  const colorArray = [
    '#297478',
    '#88bf87',
    '#f5ba10',
    '#f58417',
    '#27615f',
    '#6abed6',
    '#9cc5bb',
    '#193059',
    '#5d2538',
    '#454d26',
  ];
  let imageName = text ? text[0] : '';
  const reg = /[a-zA-Z]/g;
  if (reg.test(imageName)) {
    imageName = imageName.toUpperCase();
  }
  let len: any = imageName.charCodeAt(0).toString();
  const bgColor = { background: colorArray[len[len.length - 1]] };
  return {
    name: imageName,
    bgColor,
  };
}
