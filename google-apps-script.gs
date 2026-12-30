/**
 * Google Apps Script — Backend miễn phí 100% cho Thiệp Cưới Online
 * Nhận & lưu tự động:
 *   - Tab "LoiChuc": Lưu bút chúc phúc (hiển thị công khai trên thiệp cho mọi người cùng xem)
 *   - Tab "RSVP": Danh sách khách xác nhận tham dự (Chú rể & Cô dâu xem trực tiếp trên Google Sheets)
 *
 * HƯỚNG DẪN CÀI ĐẶT (2 PHÚT):
 * 1. Tạo 1 file Google Sheet mới (VD: "Thiep Cuoi Thinh Huong").
 * 2. Vào menu: Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Xóa code mặc định, dán toàn bộ file này vào -> bấm Lưu (Ctrl+S).
 * 4. Bấm "Triển khai" (Deploy) -> "Tùy chọn triển khai mới" (New deployment):
 *      - Loại: Ứng dụng web (Web app)
 *      - Thực thi dưới tên: Tôi (Me)
 *      - Người có quyền truy cập: Bất kỳ ai (Anyone)
 * 5. Bấm Triển khai -> Cấp quyền -> Copy đường link Web App (dạng https://script.google.com/macros/s/.../exec).
 * 6. Dán link đó vào mục `backendUrl` trong file `config.js` và deploy lại.
 */

// (Tùy chọn) Điền email cô dâu/chú rể nếu muốn nhận thông báo Gmail mỗi khi có người RSVP
var NOTIFY_EMAIL = "";

function getOrCreateSheet(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  }
  return sheet;
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || "getWishes";
  var output = { ok: true, wishes: [] };

  if (action === "getWishes") {
    var sheet = getOrCreateSheet("LoiChuc", ["Thời gian", "Họ tên", "Lời chúc"]);
    var rows = sheet.getDataRange().getValues();
    var wishes = [];
    for (var i = rows.length - 1; i >= 1; i--) {
      var r = rows[i];
      if (!r[1] && !r[2]) continue;
      wishes.push({
        date: String(r[0] || ""),
        name: String(r[1] || ""),
        message: String(r[2] || ""),
      });
    }
    output.wishes = wishes.slice(0, 100);
  }

  return ContentService.createTextOutput(JSON.stringify(output)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    var data = JSON.parse(raw);
    var nowStr = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm");

    if (data.type === "wish") {
      var wishSheet = getOrCreateSheet("LoiChuc", ["Thời gian", "Họ tên", "Lời chúc"]);
      wishSheet.appendRow([nowStr, data.name || "", data.message || ""]);
    } else if (data.type === "rsvp") {
      var rsvpSheet = getOrCreateSheet("RSVP", [
        "Thời gian",
        "Trạng thái",
        "Họ tên",
        "Khách của",
        "Số điện thoại",
        "Số người",
        "Ghi chú",
      ]);
      var statusLabel = data.attend === "yes" ? "Tham dự" : "Không thể tham dự";
      rsvpSheet.appendRow([
        nowStr,
        statusLabel,
        data.name || "",
        data.side || "",
        data.phone || "",
        data.guests || "1",
        data.note || "",
      ]);

      if (NOTIFY_EMAIL) {
        MailApp.sendEmail(
          NOTIFY_EMAIL,
          "[Thiệp Cưới] Xác nhận mới từ " + (data.name || "Khách mời"),
          "Họ tên: " + (data.name || "") +
            "\nTrạng thái: " + statusLabel +
            "\nKhách của: " + (data.side || "") +
            "\nSĐT: " + (data.phone || "") +
            "\nSố người: " + (data.guests || "1") +
            "\nGhi chú: " + (data.note || "")
        );
      }
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
      ContentService.MimeType.JSON
    );
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
