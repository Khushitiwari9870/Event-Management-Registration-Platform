export function toCsv(headers: string[], rows: string[][]) {
  const escapeCell = (value: string) => {
    const cell = value ?? "";
    if (/[",\n\r]/.test(cell)) {
      return `"${cell.replace(/"/g, '""')}"`;
    }
    return cell;
  };
  return [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\r\n");
}
