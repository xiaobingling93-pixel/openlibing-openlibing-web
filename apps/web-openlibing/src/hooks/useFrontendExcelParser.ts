import * as XLSX from 'xlsx';

/* ================= 类型定义 ================= */

export interface ExcelColumnRuleByHeader<T = any> {
  key: string;
  header: string;
  required?: boolean;
  transform?: (val: string) => T;
  validate?: (val: T) => boolean;
  message?: string;
}

export interface ParseError {
  row: number; // Excel 行号（1-based），header 错误统一为 1
  key: string;
  value: string;
  message: string;
}

export interface ParseResult<T> {
  data: (T & { row: number })[];
  errors: ParseError[];
}

/* ================= Hook 主体 ================= */

export function useFrontendExcelParser<T>(
  columns: ExcelColumnRuleByHeader<T>[],
) {
  const parseExcel = async (file: File): Promise<ParseResult<T>> => {
    const errors: ParseError[] = [];
    const data: (T & { row: number })[] = [];

    let sheet: undefined | XLSX.WorkSheet;

    try {
      const buffer = await file.arrayBuffer();

      const workbook = XLSX.read(buffer, {
        type: 'array',
        cellFormula: false,
        cellHTML: false,
        raw: true,
      });

      sheet = workbook.Sheets[workbook.SheetNames[0]];
    } catch {
      errors.push({
        row: 1,
        key: '',
        value: '',
        message: 'Excel 文件解析失败',
      });
      return { data, errors };
    }

    if (!sheet || !sheet['!ref']) {
      errors.push({
        row: 1,
        key: '',
        value: '',
        message: 'Excel 内容为空',
      });
      return { data, errors };
    }

    /* ===== 1. sheet 范围 ===== */

    const range = XLSX.utils.decode_range(sheet['!ref']);
    const headerRowIndex = 0;
    const firstDataRowIndex = 1;

    /* ===== 2. 解析 header ===== */

    const headerRow: string[] = [];

    for (let c = range.s.c; c <= range.e.c; c++) {
      const addr = XLSX.utils.encode_cell({ r: headerRowIndex, c });
      headerRow[c] = sanitizeHeader(sheet[addr]?.v);
    }

    /* ===== 3. 构建 column index map（不再 throw） ===== */

    const columnIndexMap: Record<string, number> = {};
    let headerValid = true;

    columns.forEach((col) => {
      const index = headerRow.indexOf(col.header);
      if (index === -1) {
        errors.push({
          row: 1,
          key: col.key,
          value: '',
          message: `未找到列：${col.header}`,
        });
        headerValid = false;
      } else {
        columnIndexMap[col.key] = index;
      }
    });

    // header 有问题，无法继续解析数据行
    if (!headerValid) {
      return { data, errors };
    }

    /* ===== 4. 遍历真实数据行 ===== */

    for (let r = firstDataRowIndex; r <= range.e.r; r++) {
      const record: any = {};
      let valid = true;

      /* --- 4.1 判断是否空行 --- */

      const isEmptyRow = columns.every((col) => {
        const c = columnIndexMap[col.key];
        const addr = XLSX.utils.encode_cell({ r, c });
        return sanitizeCell(sheet[addr]?.v) === '';
      });

      if (isEmptyRow) continue;

      /* --- 4.2 行级校验 --- */

      columns.forEach((col) => {
        const c = columnIndexMap[col.key];
        const addr = XLSX.utils.encode_cell({ r, c });
        const raw = sanitizeCell(sheet[addr]?.v);

        if (col.required && !raw) {
          errors.push({
            row: r + 1,
            key: col.key,
            value: raw,
            message: col.message ?? 'Required',
          });
          valid = false;
          return;
        }

        let value: any = raw;
        if (col.transform) value = col.transform(raw);

        if (col.validate && !col.validate(value)) {
          errors.push({
            row: r + 1,
            key: col.key,
            value: raw,
            message: col.message ?? 'Invalid value',
          });
          valid = false;
          return;
        }

        record[col.key] = value;
      });

      if (valid) {
        record.row = r + 1;
        data.push(record);
      }
    }

    return { data, errors };
  };

  return { parseExcel };
}

/* ================= 工具函数 ================= */

function sanitizeHeader(val: any): string {
  return String(val ?? '').trim();
}

function sanitizeCell(val: any): string {
  if (val == null) return '';

  let s = String(val);

  if (/^[=+\-@]/.test(s)) {
    s = `'${s}`;
  }

  return s
    .replaceAll(/<[^>]*>/g, '')
    .replaceAll(/javascript:/gi, '')
    .trim();
}
