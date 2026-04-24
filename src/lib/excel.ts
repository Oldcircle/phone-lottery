import * as XLSX from 'xlsx'
import { normalizePhone } from './phone'

/** 从 Excel/CSV 文件中提取手机号：读取所有单元格，匹配 11 位数字串 */
export async function parsePhonesFromFile(file: File): Promise<string[]> {
  const buf = await file.arrayBuffer()
  const wb = XLSX.read(buf, { type: 'array' })
  const phones = new Set<string>()
  for (const sheetName of wb.SheetNames) {
    const sheet = wb.Sheets[sheetName]
    const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(sheet, {
      header: 1,
      raw: false,
      defval: null,
    })
    for (const row of rows) {
      for (const cell of row) {
        if (cell == null) continue
        const s = normalizePhone(String(cell))
        if (/^1\d{10}$/.test(s)) phones.add(s)
      }
    }
  }
  return [...phones]
}

/** 导出号码到 Excel */
export function exportPhonesToExcel(
  phones: Array<{ phone: string; carrier?: string; note?: string; drawnAt?: string; batch?: string }>,
  filename: string,
): void {
  const data = phones.map((p) => ({
    号码: p.phone,
    运营商: p.carrier ?? '',
    批次: p.batch ?? '',
    抽中时间: p.drawnAt ?? '',
    备注: p.note ?? '',
  }))
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Phones')
  XLSX.writeFile(wb, filename)
}
