import * as XLSX from 'xlsx';
import { formatTime } from './common';
import XLSXStyle from 'xlsx-style';
import FileSaver from 'file-saver';

function s2ab(s) {
  const buf = new ArrayBuffer(s.length);
  const view = new Uint8Array(buf);
  for (let i = 0; i !== s.length; ++i) view[i] = s.charCodeAt(i) & 0xff;
  return buf;
}
export function exportExcel(
  header,
  dataSource,
  filename,
  diyTimeStamp = false,
) {
  const data = dataSource.map((item) => {
    const element = {};
    const keys = Object.keys(item);
    for (const key of keys) {
      element[key] = String(item[key]);
    }
    return element;
  });
  const workbook = XLSX.utils.book_new();
  data.unshift(header);
  const worksheet = XLSX.utils.json_to_sheet(data, { skipHeader: true });
  const timeStamp = diyTimeStamp ? '' : formatTime();
  for (const key in worksheet) {
    if (key.replace(/[^0-9]/gi, '') === '1') {
      worksheet[key].s = {
        font: { bold: true, name: '宋体', sz: 15 },
      };
    } else if (key.indexOf('!') === -1) {
      worksheet[key].s = {
        font: { name: 'Arial', sz: 15, color: { rgb: '000000' } },
      };
    }
  }
  XLSX.utils.book_append_sheet(workbook, worksheet, filename);
  workbook.Sheets[filename]['!cols'] = Object.keys(header).map((item) => ({
    wpx: 200,
  }));
  const wbout = XLSXStyle.write(workbook, {
    bookType: 'xlsx',
    bookSST: false,
    type: 'binary',
  });
  FileSaver.saveAs(
    new Blob([s2ab(wbout)], {
      type: 'application/octet-stream',
    }),
    `${filename}${timeStamp}.xlsx`,
  );
}

export function exportMergeExcel(
  header1,
  header2,
  dataSource,
  filename,
  merges,
) {
  const data = dataSource;
  const workbook = XLSX.utils.book_new();
  data.unshift(header2);
  data.unshift(header1);
  const worksheet = XLSX.utils.json_to_sheet(data, { skipHeader: true });
  const timeStamp = formatTime();
  for (const key in worksheet) {
    if (key.replace(/[^0-9]/gi, '') && key.replace(/[^0-9]/gi, '') <= 2) {
      worksheet[key].s = {
        font: {
          bold: true,
          name: '宋体',
          sz: 15,
        },
      };
    }
  }
  XLSX.utils.book_append_sheet(workbook, worksheet, filename);
  workbook.Sheets[filename]['!cols'] = Object.keys(header2).map((item) => ({
    wpx: 200,
  }));
  workbook.Sheets[filename]['!merges'] = merges;
  const wbout = XLSXStyle.write(workbook, {
    bookType: 'xlsx',
    bookSST: false,
    type: 'binary',
  });
  FileSaver.saveAs(
    new Blob([s2ab(wbout)], {
      type: 'application/octet-stream',
    }),
    `${filename}${timeStamp}.xlsx`,
  );
}
