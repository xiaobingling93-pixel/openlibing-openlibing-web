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
  row: number; // Excel 行号（1-based）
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
    const buffer = await file.arrayBuffer();

    const workbook = XLSX.read(buffer, {
      type: 'array',
      cellFormula: false,
      cellHTML: false,
      raw: true,
    });

    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    if (!sheet || !sheet['!ref']) {
      throw new Error('Excel 内容为空');
    }

    /* ===== 1. sheet 范围 ===== */

    const range = XLSX.utils.decode_range(sheet['!ref']);

    const headerRowIndex = 0;
    const firstDataRowIndex = 1;

    /* ===== 2. header → column index ===== */

    const headerRow: string[] = [];

    for (let c = range.s.c; c <= range.e.c; c++) {
      const addr = XLSX.utils.encode_cell({ r: headerRowIndex, c });
      headerRow[c] = sanitizeHeader(sheet[addr]?.v);
    }

    const columnIndexMap = buildColumnIndexMap(headerRow, columns);

    /* ===== 3. 遍历真实数据行 ===== */

    const data: (T & { row: number })[] = [];
    const errors: ParseError[] = [];

    for (let r = firstDataRowIndex; r <= range.e.r; r++) {
      const record: any = {};
      let valid = true;

      /* --- 3.1 先判断是否“无数据行” --- */

      const isEmptyRow = columns.every((col) => {
        const c = columnIndexMap[col.key];
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = sheet[addr];
        return sanitizeCell(cell?.v) === '';
      });

      if (isEmptyRow) {
        continue; // ⭐ 无数据行：直接跳过
      }

      /* --- 3.2 再进入校验逻辑 --- */

      columns.forEach((col) => {
        const c = columnIndexMap[col.key];
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = sheet[addr];
        const raw = sanitizeCell(cell?.v);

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
        record.row = r + 1; // Excel 真实行号
        data.push(record);
      }
    }

    return { data, errors };
  };

  return { parseExcel };
}

/* ================= 工具函数 ================= */

function buildColumnIndexMap(
  headerRow: string[],
  columns: ExcelColumnRuleByHeader[],
) {
  const map: Record<string, number> = {};

  columns.forEach((col) => {
    const index = headerRow.indexOf(col.header);
    if (index === -1) {
      throw new Error(`未找到列：${col.header}`);
    }
    map[col.key] = index;
  });

  return map;
}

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
