/* ===== Tiện ích dùng chung: localStorage, định dạng, hằng số ===== */
var STORAGE_KEY = "cliniccare_appointments";

var STATUS = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  CANCELLED: "Đã hủy"
};

/** Đọc danh sách lịch hẹn từ localStorage (luôn trả về mảng). */
function getAppointments() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    var list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

/** Ghi danh sách lịch hẹn vào localStorage. */
function saveAppointments(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

/** Chuyển "2026-12-25" -> "25/12/2026". */
function formatDate(iso) {
  var p = String(iso).split("-");
  return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso;
}

/** Lấy giờ bắt đầu của khung giờ, ví dụ "Sáng: 08:00 - 11:30" -> "08:00". */
function getSlotStart(slot) {
  var m = /(\d{2}:\d{2})/.exec(slot || "");
  return m ? m[1] : "00:00";
}

/** Chống chèn HTML khi render dữ liệu người dùng nhập. */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Chuỗi ngày hôm nay theo giờ địa phương, dạng yyyy-mm-dd. */
function todayISO() {
  var d = new Date();
  var mm = String(d.getMonth() + 1).padStart(2, "0");
  var dd = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mm + "-" + dd;
}

/**
 * Sinh mã lịch hẹn: CC-[4 số ngẫu nhiên]-[NgàyThángNăm]
 * Ví dụ: CC-4821-12122026. Đảm bảo không trùng với mã đã có.
 */
function generateAppointmentCode(existing) {
  var now = new Date();
  var dd = String(now.getDate()).padStart(2, "0");
  var mm = String(now.getMonth() + 1).padStart(2, "0");
  var yyyy = now.getFullYear();
  var used = (existing || []).map(function (a) { return a.code; });
  var code;
  do {
    var rand = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
    code = "CC-" + rand + "-" + dd + mm + yyyy;
  } while (used.indexOf(code) !== -1);
  return code;
}

// Cho phép test bằng Node (không ảnh hưởng khi chạy trên trình duyệt)
if (typeof module !== "undefined" && module.exports) {
  module.exports = { generateAppointmentCode: generateAppointmentCode, formatDate: formatDate, getSlotStart: getSlotStart, escapeHtml: escapeHtml };
}
