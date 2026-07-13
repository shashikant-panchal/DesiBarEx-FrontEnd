import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

export async function downloadExcel(rows, repFrom, repTo, triggerAlert) {
  const showAlert = (title, message) => {
    if (triggerAlert) {
      triggerAlert(title, message, [{ text: 'Okay' }]);
    } else {
      Alert.alert(title, message);
    }
  };

  if (!rows || !rows.length) {
    showAlert('Info', 'No data in this range to export.');
    return;
  }

  const header = ['Date', 'Brand', 'Size (ml)', 'O.B', 'Recp.', 'Total', 'Sale', 'C.B', 'Rate (₹)', 'Amount (₹)'];
  const detail = rows.map(r => [
    r.date,
    r.brand,
    r.size,
    r.ob,
    r.recp,
    r.total,
    r.sale,
    r.cb,
    r.rate,
    r.amount
  ]);

  const brandMap = {};
  rows.forEach(r => {
    if (!brandMap[r.brand]) brandMap[r.brand] = { bottles: 0, amount: 0 };
    brandMap[r.brand].bottles += r.sale;
    brandMap[r.brand].amount += r.amount;
  });

  const summary = [['Brand', 'Bottles Sold', 'Sale Value (₹)']];
  Object.keys(brandMap).sort().forEach(b => {
    summary.push([b, brandMap[b].bottles, brandMap[b].amount]);
  });
  summary.push([
    'TOTAL',
    rows.reduce((s, r) => s + r.sale, 0),
    rows.reduce((s, r) => s + r.amount, 0)
  ]);

  try {
    const wb = XLSX.utils.book_new();
    const ws1 = XLSX.utils.aoa_to_sheet([header, ...detail]);
    ws1['!cols'] = [
      { wch: 12 },
      { wch: 20 },
      { wch: 9 },
      { wch: 7 },
      { wch: 7 },
      { wch: 7 },
      { wch: 7 },
      { wch: 7 },
      { wch: 10 },
      { wch: 12 }
    ];
    XLSX.utils.book_append_sheet(wb, ws1, 'Entries');

    const ws2 = XLSX.utils.aoa_to_sheet(summary);
    ws2['!cols'] = [{ wch: 20 }, { wch: 14 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, ws2, 'Brand Summary');

    const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    const filename = `DesiBarEx_Report_${repFrom}_to_${repTo}.xlsx`;
    const uri = FileSystem.documentDirectory + filename;

    await FileSystem.writeAsStringAsync(uri, wbout, {
      encoding: FileSystem.EncodingType.Base64
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        dialogTitle: 'Export Excel Report',
        UTI: 'com.microsoft.excel.xlsx'
      });
    } else {
      showAlert('Error', 'Sharing is not available on this device.');
    }
  } catch (err) {
    console.error('Error generating Excel:', err);
    showAlert('Error', 'Could not generate the Excel file. Please try again.');
  }
}
