# Panduan Setup Google Sheets & Google Apps Script - Modul Dokumen

Ikuti langkah-langkah di bawah ini untuk menghubungkan menu **Dokumen** di aplikasi Manhub dengan Google Sheet Anda (mendukung lihat, cari, tambah, edit, dan hapus dokumen).

---

## 1. Persiapan Google Sheet

1. Buat spreadsheet baru di Google Sheets (atau gunakan spreadsheet yang sudah ada).
2. Ubah nama tab (sheet) menjadi **`dokumens`** (huruf kecil semua).
3. Buat baris pertama (Header) persis seperti tabel di bawah ini:

| judul | tahun | tag | url |
| :--- | :--- | :--- | :--- |
| Pedoman Tata Kelola Informasi Publik | 2026 | SOP, KIP, Regulasi | https://drive.google.com/file/d/contoh-id/view |

> [!IMPORTANT]
> Pastikan nama tab adalah **`dokumens`** dan header baris 1 adalah **`judul`**, **`tahun`**, **`tag`**, **`url`**. Untuk kolom **`tag`**, pisahkan beberapa tag dengan tanda koma (`,`).

---

## 2. Pemasangan Google Apps Script

1. Di Google Sheets Anda, buka menu **Extensions** > **Apps Script** (Ekstensi > Apps Script).
2. Hapus semua kode default di editor, lalu salin dan tempelkan kode berikut:

```javascript
// ==========================================
// GOOGLE APPS SCRIPT FOR DOKUMEN MODULE (v1.0)
// ==========================================

// Opsional: isi ID spreadsheet jika script dibuat standalone (bukan bound script).
// Jika dibuat dari Extensions > Apps Script di dalam sheet, biarkan kosong '' untuk otomatis memakai Spreadsheet aktif.
const SPREADSHEET_ID = '';
const SHEET_NAME = 'dokumens';

function getTargetSpreadsheet() {
  if (SPREADSHEET_ID && SPREADSHEET_ID.trim() !== '') {
    return SpreadsheetApp.openById(SPREADSHEET_ID.trim());
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

function getSheetRobust(ss, name) {
  const target = name.toLowerCase().trim();
  const sheets = ss.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    if (sheets[i].getName().toLowerCase().trim() === target) {
      return sheets[i];
    }
  }
  return null;
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'getDokumen';
    const ss = getTargetSpreadsheet();

    if (action === 'getDokumen') {
      return getDokumenData(ss);
    }

    return errorResponse('Aksi GET tidak valid: ' + action);
  } catch (err) {
    return errorResponse('Error doGet: ' + err.toString());
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) ? e.postData.contents : '{}');
    const action = body.action;
    const ss = getTargetSpreadsheet();
    const sheet = getSheetRobust(ss, SHEET_NAME);

    if (!sheet) {
      return errorResponse('Sheet "' + SHEET_NAME + '" tidak ditemukan.');
    }

    if (action === 'addDokumen') {
      const judul = (body.judul || '').toString().trim();
      const tahun = (body.tahun || '').toString().trim();
      const tag = (body.tag || '').toString().trim();
      const url = (body.url || '').toString().trim();

      if (!judul || !url) {
        return errorResponse('Judul dan URL wajib diisi.');
      }

      sheet.appendRow([judul, tahun, tag, url]);
      return successResponse({ message: 'Dokumen berhasil ditambahkan.' });
    }

    if (action === 'updateDokumen') {
      const rowIndex = Number(body.rowIndex);
      if (!rowIndex || rowIndex < 2 || rowIndex > sheet.getLastRow()) {
        return errorResponse('rowIndex tidak valid untuk pembaruan data.');
      }

      const judul = (body.judul || '').toString().trim();
      const tahun = (body.tahun || '').toString().trim();
      const tag = (body.tag || '').toString().trim();
      const url = (body.url || '').toString().trim();

      sheet.getRange(rowIndex, 1, 1, 4).setValues([[judul, tahun, tag, url]]);
      return successResponse({ message: 'Dokumen berhasil diperbarui.' });
    }

    if (action === 'deleteDokumen') {
      const rowIndex = Number(body.rowIndex);
      if (!rowIndex || rowIndex < 2 || rowIndex > sheet.getLastRow()) {
        return errorResponse('rowIndex tidak valid untuk penghapusan data.');
      }

      sheet.deleteRow(rowIndex);
      return successResponse({ message: 'Dokumen berhasil dihapus.' });
    }

    return errorResponse('Aksi POST tidak valid: ' + action);
  } catch (err) {
    return errorResponse('Error doPost: ' + err.toString());
  }
}

function getDokumenData(ss) {
  const sheet = getSheetRobust(ss, SHEET_NAME);
  if (!sheet) {
    const available = ss.getSheets().map(s => s.getName()).join(', ');
    return errorResponse('Sheet "' + SHEET_NAME + '" tidak ditemukan. Tersedia: [' + available + ']');
  }

  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) {
    return successResponse([]);
  }

  const headers = data[0].map(h => h.toString().toLowerCase().trim());
  const idxJudul = headers.indexOf('judul');
  const idxTahun = headers.indexOf('tahun');
  const idxTag = headers.indexOf('tag');
  const idxUrl = headers.indexOf('url');

  const result = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const judul = idxJudul >= 0 ? (row[idxJudul] || '').toString().trim() : '';
    const tahun = idxTahun >= 0 ? (row[idxTahun] || '').toString().trim() : '';
    const tag = idxTag >= 0 ? (row[idxTag] || '').toString().trim() : '';
    const url = idxUrl >= 0 ? (row[idxUrl] || '').toString().trim() : '';

    if (judul !== '' || url !== '') {
      result.push({
        rowIndex: i + 1,
        judul: judul,
        tahun: tahun,
        tag: tag,
        url: url,
      });
    }
  }

  return successResponse(result);
}

function successResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'success', data: data }))
    .setMimeType(ContentService.MimeType.JSON);
}

function errorResponse(message) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'error', message: message }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

---

## 3. Deploy Web App

1. Klik tombol **Deploy** > **New deployment** di kanan atas Apps Script.
2. Pilih jenis: **Web app**.
3. Isi **Description**: `Manhub Dokumen API v1`.
4. **Execute as**: `Me (email Anda)`.
5. **Who has access**: `Anyone` (Siapa saja).
6. Klik **Deploy**, lakukan otorisasi jika diminta, lalu salin **Web app URL** (`https://script.google.com/macros/s/.../exec`).

---

## 4. Menghubungkan ke Aplikasi Manhub

Tempelkan URL Web App yang Anda salin ke salah satu dari dua tempat berikut:

1. **Via file `.env` (Disarankan)**:
   ```env
   VITE_DOKUMEN_SHEET_URL=https://script.google.com/macros/s/URL_WEB_APP_ANDA/exec
   ```
2. **Atau langsung di kode** pada `src/services/googleSheets.ts` di variabel `DOKUMEN_SHEET_URL`.

> [!NOTE]
> Setiap kali Anda mengubah kode Apps Script di masa mendatang, pilih **Deploy > Manage deployments > Edit (ikon pensil) > New version > Deploy** agar perubahan aktif pada URL yang sama.
