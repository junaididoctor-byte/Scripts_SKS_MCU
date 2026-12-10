function CetakSKSolehAdmin() {
  const templateId = '1lxzujVz6SLl5pKNiWBOrxqezA1x0RlZSBcHgav71gRU'; // ID template 
  const spreadsheetId = '1XpyBoO8L5ccTL-MUJeh3Dcvapeu6VDGwjtAFpeZKGuo'; // ID spreadsheet 
  const sheetName = 'PRINT_TKMI_SKS'; // Nama sheet
  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sheet = spreadsheet.getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues(); // Ambil semua data dari sheet

  const headers = data[0]; // Ambil header dari baris pertama
  const docUrls = []; // Array untuk menyimpan URL dokumen

// Format tanggal dalam data
  data.forEach(row => {
    const value = row[1]; // Asumsikan tanggal ada di kolom kedua (G)
    if (value instanceof Date) {
        row[1] = formatDate(value); // Format jika cell adalah tipe Date
    }
  });


function formatDate(date) {
  const timeZone = 'Asia/Jakarta'; // Menggunakan zona waktu Asia/Jakarta
  return Utilities.formatDate(new Date(date), timeZone, 'dd MMMM yyyy');
}
  
  // Hanya memproses baris kedua (index 1)
  const row = data[1]; // Ambil baris kedua (index 1)
  try {
    // Membuat salinan dokumen template
    const documentId = DriveApp.getFileById(templateId).makeCopy().getId();
    const doc = DocumentApp.openById(documentId);
    const body = doc.getBody();

    // Ganti placeholder dengan data dari spreadsheet
    for (let j = 0; j < headers.length; j++) {
      const placeholder = `{${headers[j]}}`; // Format placeholder
      const value = row[j];

      // Ganti placeholder dengan nilai
      body.replaceText(placeholder, value);
    }

    // Menamai file sesuai dengan kolom tertentu
    const fileName = `${row[9] || 'NamaKosong'} ${row[17] || 'NamaKosong'} ${row[4] || 'NamaKosong'}`;
    const file = DriveApp.getFileById(documentId);
    file.setName(fileName); // Set nama file

    // Simpan dan tutup dokumen
    doc.saveAndClose();

    // Simpan URL dokumen ke dalam array
    const docUrl = `https://docs.google.com/document/d/${documentId}/edit`;
    docUrls.push(docUrl);
  } catch (error) {
    Logger.log(`E: ${error.message}`); // Informasi baris yang gagal
  }

  // Tampilkan dialog dengan link dokumen setelah semua dokumen selesai dibuat
  if (docUrls.length > 0) {
    showDialog(docUrls);
  } else {
    Logger.log("Tidak ada dokumen yang dibuat.");
  }
}

// Fungsi untuk menampilkan dialog dengan link dokumen
function showDialog(docUrls) {
  const links = docUrls.map(url => `<li><a href="${url}" target="_blank">Buka Dokumen</a></li>`).join('');
  const html = `
    <html>
      <body>
        <p>Dokumen telah dibuat. Klik link di bawah ini untuk mencetak:</p>
        <ul>${links}</ul>
      </body>
    </html>
  `;
  const userInterface = HtmlService.createHtmlOutput(html)
      .setWidth(300)
      .setHeight(200);
  SpreadsheetApp.getUi().showModalDialog(userInterface, 'Link Dokumen');
}
