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
export function exportTable(
  header,
  dataSource,
  fileName,
  diyTimeStamp = false,
) {
  const workbook = XLSX.utils.book_new();
  dataSource.unshift(header);
  const worksheet = XLSX.utils.json_to_sheet(dataSource, { skipHeader: true });
  const timeStamp = diyTimeStamp ? '' : formatTime();
  XLSX.utils.book_append_sheet(workbook, worksheet, fileName);
  workbook.Sheets[fileName]['!cols'] = Object.keys(header).map((item) => ({
    wpx: 210,
  }));

  const wbout1 = XLSXStyle.write(workbook, {
    bookSST: false,
    bookType: 'xlsx',
    type: 'binary',
  });
  FileSaver.saveAs(
    new Blob([s2ab(wbout1)], {
      type: 'application/octet-stream',
    }),
    `${fileName}${timeStamp}.xlsx`,
  );
}
