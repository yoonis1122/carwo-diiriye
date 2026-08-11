import * as XLSX from 'xlsx';

/**
 * Export data array to Excel (.xlsx) with auto-fitted dynamic column widths
 * @param {Array<Object>} dataList Array of row objects to export
 * @param {string} sheetName Name of Excel worksheet
 * @param {string} fileName Name of output file (without date suffix)
 */
export const exportToExcel = (dataList, sheetName = 'Report', fileName = 'Export') => {
  if (!dataList || dataList.length === 0) return;

  const worksheet = XLSX.utils.json_to_sheet(dataList);

  // Calculate dynamic column widths based on longest string in each column + padding
  const headers = Object.keys(dataList[0]);
  const colWidths = headers.map(header => {
    let maxLen = header.length;
    dataList.forEach(row => {
      const val = row[header] !== undefined && row[header] !== null ? String(row[header]) : '';
      if (val.length > maxLen) {
        maxLen = val.length;
      }
    });
    // Add safety spacing (+6) and enforce minimum width of 16 characters for clean spacing
    return { wch: Math.max(maxLen + 6, 16) };
  });

  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  
  const cleanFileName = `${fileName.replace(/[^a-zA-Z0-9_-]/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, cleanFileName);
};
