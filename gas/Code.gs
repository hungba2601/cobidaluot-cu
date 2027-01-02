/**
 * Google Apps Script Backend for Website Bán Hàng & Quản Trị Cơ Bida / Phụ Kiện Bida
 * Deploy as Web App: Execute as "Me", Who has access: "Anyone"
 */

const SHEET_PRODUCTS = 'SAN_PHAM';
const SHEET_SETTINGS = 'CAI_DAT';
const DEFAULT_DRIVE_FOLDER_NAME = 'WEB_BIDA_IMAGES';

/**
 * Chạy hàm này 1 lần đầu tiên trong Apps Script Editor để khởi tạo cấu trúc 2 sheet
 * SAN_PHAM (50 ô cơ CO-01..CO-50, 30 ô phụ kiện PK-01..PK-30) và CAI_DAT.
 */
function initSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Khởi tạo Sheet SAN_PHAM
  let productSheet = ss.getSheetByName(SHEET_PRODUCTS);
  if (!productSheet) {
    productSheet = ss.insertSheet(SHEET_PRODUCTS);
  }

  if (productSheet.getLastRow() <= 1) {
    productSheet.clear();
    const headers = [
      'id',
      'category',
      'slot_number',
      'name',
      'price',
      'status',
      'short_desc',
      'description',
      'images',
      'video_url',
      'updated_at',
    ];
    productSheet.appendRow(headers);

    const rows = [];
    const now = new Date().toISOString();

    // 50 ô Cơ bida: CO-01 -> CO-50
    for (let i = 1; i <= 50; i++) {
      const id = 'CO-' + String(i).padStart(2, '0');
      rows.push([id, 'co-bida', i, '', 0, 'empty', '', '', '[]', '', now]);
    }

    // 30 ô Phụ kiện: PK-01 -> PK-30
    for (let i = 1; i <= 30; i++) {
      const id = 'PK-' + String(i).padStart(2, '0');
      rows.push([id, 'phu-kien', i, '', 0, 'empty', '', '', '[]', '', now]);
    }

    // 20 ô Dịch vụ & sửa chữa: DV-01 -> DV-20
    for (let i = 1; i <= 20; i++) {
      const id = 'DV-' + String(i).padStart(2, '0');
      rows.push([id, 'dich-vu', i, '', 0, 'empty', '', '', '[]', '', now]);
    }

    productSheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
    productSheet.setFrozenRows(1);
  }

  // 2. Khởi tạo Sheet CAI_DAT
  let settingSheet = ss.getSheetByName(SHEET_SETTINGS);
  if (!settingSheet) {
    settingSheet = ss.insertSheet(SHEET_SETTINGS);
  }

  if (settingSheet.getLastRow() <= 1) {
    settingSheet.clear();
    settingSheet.appendRow(['key', 'value']);
    const defaultSettings = [
      ['store_name', 'Bida Pro Store'],
      ['zalo_phone', '0901234567'],
      ['address', '123 Đường Số 1, Quận 1, TP. Hồ Chí Minh'],
      ['social_links', JSON.stringify({ facebook: 'https://facebook.com', tiktok: 'https://tiktok.com' })],
    ];
    settingSheet.getRange(2, 1, defaultSettings.length, 2).setValues(defaultSettings);
    settingSheet.setFrozenRows(1);
  }

  // 3. Khởi tạo ScriptProperties mặc định nếu chưa có
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ADMIN_PASSWORD')) {
    props.setProperty('ADMIN_PASSWORD', 'admin123');
  }
  if (!props.getProperty('TOKEN_SECRET')) {
    props.setProperty('TOKEN_SECRET', Utilities.getUuid());
  }

  return 'Khởi tạo hoàn tất!';
}

/**
 * Tạo JSON response chuẩn cho Web App
 */
function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * Tạo token phiên đăng nhập từ mật khẩu và secret
 */
function generateSessionToken() {
  const props = PropertiesService.getScriptProperties();
  const secret = props.getProperty('TOKEN_SECRET') || 'bida-secret';
  const password = props.getProperty('ADMIN_PASSWORD') || 'admin123';
  const raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    password + '::' + secret
  );
  return raw.map((b) => ('0' + ((b < 0 ? b + 256 : b)).toString(16)).slice(-2)).join('');
}

/**
 * Kiểm tra quyền Admin qua password hoặc session token
 */
function isAuthorized(data) {
  const props = PropertiesService.getScriptProperties();
  const adminPassword = props.getProperty('ADMIN_PASSWORD') || 'admin123';
  if (data.password && data.password === adminPassword) {
    return true;
  }
  if (data.token && data.token === generateSessionToken()) {
    return true;
  }
  return false;
}

/**
 * Lấy hoặc tự tạo thư mục Google Drive lưu ảnh sản phẩm
 */
function getUploadFolder() {
  const props = PropertiesService.getScriptProperties();
  const folderId = props.getProperty('DRIVE_FOLDER_ID');
  if (folderId) {
    try {
      return DriveApp.getFolderById(folderId);
    } catch (err) {
      // Fallback nếu folderId không hợp lệ
    }
  }

  const folders = DriveApp.getFoldersByName(DEFAULT_DRIVE_FOLDER_NAME);
  if (folders.hasNext()) {
    const folder = folders.next();
    props.setProperty('DRIVE_FOLDER_ID', folder.getId());
    return folder;
  }

  const newFolder = DriveApp.createFolder(DEFAULT_DRIVE_FOLDER_NAME);
  newFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  props.setProperty('DRIVE_FOLDER_ID', newFolder.getId());
  return newFolder;
}

/**
 * GET: Trả về toàn bộ danh sách sản phẩm (80 ô) và cài đặt cửa hàng
 */
function doGet() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const productSheet = ss.getSheetByName(SHEET_PRODUCTS);
    const settingSheet = ss.getSheetByName(SHEET_SETTINGS);

    const products = [];
    if (productSheet && productSheet.getLastRow() > 1) {
      const data = productSheet.getDataRange().getValues();
      const headers = data[0];
      for (let i = 1; i < data.length; i++) {
        const row = data[i];
        if (!row[0]) continue;
        const item = {};
        for (let j = 0; j < headers.length; j++) {
          item[headers[j]] = row[j];
        }

        // Chuẩn hóa kiểu dữ liệu
        item.slot_number = Number(item.slot_number) || 0;
        if (typeof item.price === 'number') {
          item.price = Number.isFinite(item.price) ? item.price : 0;
        } else {
          const rawPrice = String(item.price || '').trim();
          item.price = /^\d+$/.test(rawPrice) ? Number(rawPrice) : rawPrice;
        }
        try {
          item.images = typeof item.images === 'string' && item.images.trim()
            ? JSON.parse(item.images)
            : [];
        } catch (e) {
          item.images = [];
        }
        products.push(item);
      }
    }

    const settings = {
      store_name: 'Bida Pro Store',
      zalo_phone: '0901234567',
      address: '',
      social_links: { facebook: '', tiktok: '' },
    };

    if (settingSheet && settingSheet.getLastRow() > 1) {
      const sData = settingSheet.getDataRange().getValues();
      for (let i = 1; i < sData.length; i++) {
        const key = String(sData[i][0] || '').trim();
        const val = sData[i][1];
        if (!key) continue;
        if (key === 'social_links') {
          try {
            settings.social_links = typeof val === 'string' && val.trim() ? JSON.parse(val) : {};
          } catch (e) {
            settings.social_links = {};
          }
        } else {
          settings[key] = String(val || '');
        }
      }
    }

    return jsonResponse({
      ok: true,
      products,
      settings,
      fetched_at: new Date().toISOString(),
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}

/**
 * POST: Xử lý login, update_product, clear_product, upload_image, update_settings
 */
function doPost(e) {
  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(rawBody);
    const action = data.action;

    if (action === 'login') {
      const props = PropertiesService.getScriptProperties();
      const adminPassword = props.getProperty('ADMIN_PASSWORD') || 'admin123';
      if (data.password && data.password === adminPassword) {
        return jsonResponse({ ok: true, token: generateSessionToken() });
      }
      return jsonResponse({ ok: false, error: 'Mật khẩu không chính xác.' });
    }

    // Mọi thao tác ghi đều yêu cầu xác thực Admin
    if (!isAuthorized(data)) {
      return jsonResponse({ ok: false, error: 'Phiên đăng nhập hết hạn hoặc không hợp lệ.' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (action === 'upload_image') {
      const base64Data = data.base64Data;
      const mimeType = data.mimeType || 'image/jpeg';
      const fileName = data.fileName || 'product-' + Date.now() + '.jpg';

      if (!base64Data) {
        return jsonResponse({ ok: false, error: 'Thiếu dữ liệu ảnh.' });
      }

      const cleanBase64 = base64Data.indexOf(',') !== -1 ? base64Data.split(',')[1] : base64Data;
      const blob = Utilities.newBlob(Utilities.base64Decode(cleanBase64), mimeType, fileName);
      const folder = getUploadFolder();
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

      const fileId = file.getId();
      const directUrl = 'https://lh3.googleusercontent.com/d/' + fileId;

      return jsonResponse({
        ok: true,
        fileId,
        url: directUrl,
      });
    }

    if (action === 'update_product' || action === 'clear_product') {
      const productSheet = ss.getSheetByName(SHEET_PRODUCTS);
      if (!productSheet) {
        return jsonResponse({ ok: false, error: 'Không tìm thấy sheet SAN_PHAM.' });
      }

      const targetId = String(data.id || '').trim();
      if (!targetId) {
        return jsonResponse({ ok: false, error: 'Thiếu mã sản phẩm (id).' });
      }

      const values = productSheet.getDataRange().getValues();
      let rowIndex = -1;
      for (let i = 1; i < values.length; i++) {
        if (String(values[i][0]).trim() === targetId) {
          rowIndex = i + 1; // 1-indexed
          break;
        }
      }

      if (rowIndex === -1) {
        // Tự động thêm dòng mới nếu là ô DV-01..DV-20 chưa có trong sheet cũ
        if (targetId.indexOf('DV-') === 0) {
          const slotNum = Number(targetId.replace('DV-', '')) || 1;
          productSheet.appendRow([targetId, 'dich-vu', slotNum, '', 0, 'empty', '', '', '[]', '', new Date().toISOString()]);
          rowIndex = productSheet.getLastRow();
        } else {
          return jsonResponse({ ok: false, error: 'Không tìm thấy ô sản phẩm: ' + targetId });
        }
      }

      const now = new Date().toISOString();

      if (action === 'clear_product') {
        productSheet.getRange(rowIndex, 4, 1, 8).setValues([
          ['', 0, 'empty', '', '', '[]', '', now],
        ]);
        return jsonResponse({ ok: true, id: targetId, updated_at: now });
      }

      // update_product
      const p = data.product || data;
      const imagesJson = Array.isArray(p.images)
        ? JSON.stringify(p.images)
        : typeof p.images === 'string'
        ? p.images
        : '[]';

      const statusVal = p.status || 'in_stock';
      let priceVal = 0;
      if (typeof p.price === 'number') {
        priceVal = Number.isFinite(p.price) ? p.price : 0;
      } else {
        const rawPrice = String(p.price || '').trim();
        priceVal = /^\d+$/.test(rawPrice) ? Number(rawPrice) : rawPrice;
      }

      productSheet.getRange(rowIndex, 4, 1, 8).setValues([
        [
          String(p.name || ''),
          priceVal,
          statusVal,
          String(p.short_desc || ''),
          String(p.description || ''),
          imagesJson,
          String(p.video_url || ''),
          now,
        ],
      ]);

      return jsonResponse({ ok: true, id: targetId, updated_at: now });
    }

    if (action === 'update_settings') {
      const settingSheet = ss.getSheetByName(SHEET_SETTINGS);
      if (!settingSheet) {
        return jsonResponse({ ok: false, error: 'Không tìm thấy sheet CAI_DAT.' });
      }

      const s = data.settings || {};
      const entries = {
        store_name: String(s.store_name || ''),
        zalo_phone: String(s.zalo_phone || ''),
        address: String(s.address || ''),
        social_links:
          typeof s.social_links === 'string'
            ? s.social_links
            : JSON.stringify(s.social_links || {}),
      };

      const rows = settingSheet.getDataRange().getValues();
      const existingKeys = {};
      for (let i = 1; i < rows.length; i++) {
        existingKeys[String(rows[i][0]).trim()] = i + 1;
      }

      Object.keys(entries).forEach((key) => {
        if (existingKeys[key]) {
          settingSheet.getRange(existingKeys[key], 2).setValue(entries[key]);
        } else {
          settingSheet.appendRow([key, entries[key]]);
        }
      });

      return jsonResponse({ ok: true });
    }

    return jsonResponse({ ok: false, error: 'Action không được hỗ trợ: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}
