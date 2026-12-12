/* ===== Giao diện 2: Tra cứu & Quản lý lịch hẹn ===== */
(function () {
  var body = document.getElementById("appointmentBody");
  var searchInput = document.getElementById("searchInput");
  var sortSelect = document.getElementById("sortSelect");
  var statusFilter = document.getElementById("statusFilter");
  var countEl = document.getElementById("resultCount");
  var arrow = document.getElementById("sortArrow");

  var BADGE = {};
  BADGE[STATUS.PENDING] = "pending";
  BADGE[STATUS.CONFIRMED] = "confirmed";
  BADGE[STATUS.CANCELLED] = "cancelled";

  /** Khóa so sánh: ngày + giờ bắt đầu của khung giờ. */
  function sortKey(a) {
    return a.date + " " + getSlotStart(a.slot);
  }

  /** Lọc (tìm kiếm + trạng thái) rồi sắp xếp theo ngày khám. */
  function getVisible() {
    var q = searchInput.value.trim().toLowerCase();
    var status = statusFilter.value;
    var dir = sortSelect.value === "desc" ? -1 : 1;

    return getAppointments()
      .filter(function (a) {
        var matchQuery = !q || a.phone.indexOf(q) !== -1 || a.code.toLowerCase().indexOf(q) !== -1;
        var matchStatus = !status || a.status === status;
        return matchQuery && matchStatus;
      })
      .sort(function (a, b) {
        var ka = sortKey(a), kb = sortKey(b);
        return ka < kb ? -dir : ka > kb ? dir : 0;
      });
  }

  function render() {
    var rows = getVisible();
    var total = getAppointments().length;
    countEl.textContent = "Hiển thị " + rows.length + " / " + total + " lịch hẹn";
    arrow.textContent = sortSelect.value === "desc" ? "▼" : "▲";

    if (rows.length === 0) {
      body.innerHTML = '<tr><td colspan="7" class="empty">' +
        (total === 0 ? "Chưa có lịch hẹn nào." : "Không tìm thấy lịch hẹn phù hợp.") + "</td></tr>";
      return;
    }

    body.innerHTML = rows.map(function (a) {
      var actions = a.status === STATUS.PENDING
        ? '<div class="row-actions">' +
            '<button class="btn-sm btn-ok" data-action="confirm" data-code="' + escapeHtml(a.code) + '">Xác nhận</button>' +
            '<button class="btn-sm btn-no" data-action="cancel" data-code="' + escapeHtml(a.code) + '">Hủy</button>' +
          "</div>"
        : "—";
      return "<tr>" +
        "<td><strong>" + escapeHtml(a.code) + "</strong></td>" +
        "<td>" + escapeHtml(a.fullName) + "</td>" +
        "<td>" + escapeHtml(a.phone) + "</td>" +
        "<td>" + escapeHtml(a.department) + "</td>" +
        "<td>" + escapeHtml(formatDate(a.date)) + "<br><small>" + escapeHtml(a.slot) + "</small></td>" +
        '<td><span class="badge ' + (BADGE[a.status] || "pending") + '">' + escapeHtml(a.status) + "</span></td>" +
        "<td>" + actions + "</td>" +
        "</tr>";
    }).join("");
  }

  /** Đổi trạng thái một lịch hẹn rồi lưu lại localStorage. */
  function changeStatus(code, newStatus) {
    var list = getAppointments();
    for (var i = 0; i < list.length; i++) {
      if (list[i].code === code && list[i].status === STATUS.PENDING) {
        list[i].status = newStatus;
        break;
      }
    }
    saveAppointments(list);
    render();
  }

  body.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-action]");
    if (!btn) return;
    var code = btn.getAttribute("data-code");
    changeStatus(code, btn.getAttribute("data-action") === "confirm" ? STATUS.CONFIRMED : STATUS.CANCELLED);
  });

  searchInput.addEventListener("input", render);
  statusFilter.addEventListener("change", render);
  sortSelect.addEventListener("change", render);
  document.getElementById("sortHeader").addEventListener("click", function () {
    sortSelect.value = sortSelect.value === "asc" ? "desc" : "asc";
    render();
  });

  // Đồng bộ khi mở nhiều tab
  window.addEventListener("storage", function (e) { if (e.key === STORAGE_KEY) render(); });

  // Dữ liệu mẫu để thử nghiệm / chụp màn hình
  document.getElementById("seedBtn").addEventListener("click", function () {
    var list = getAppointments();
    var base = new Date();
    var samples = [
      ["Nguyễn Văn An", "0912345678", "an.nguyen@example.com", "Nội", 1, "Sáng: 08:00 - 11:30", "Đau đầu, chóng mặt"],
      ["Trần Thị Bình", "0987654321", "binh.tran@example.com", "Nhi", 3, "Chiều: 13:30 - 17:00", "Con sốt nhẹ, ho"],
      ["Lê Hoàng Cường", "0905111222", "cuong.le@example.com", "Răng Hàm Mặt", 2, "Sáng: 08:00 - 11:30", "Đau răng hàm dưới"],
      ["Phạm Thu Dung", "0933444555", "dung.pham@example.com", "Ngoại", 5, "Chiều: 13:30 - 17:00", "Khám vết mổ cũ"]
    ];
    samples.forEach(function (s) {
      var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + s[4]);
      var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      list.push({
        code: generateAppointmentCode(list),
        fullName: s[0], phone: s[1], email: s[2], department: s[3],
        date: iso, slot: s[5], symptoms: s[6],
        status: STATUS.PENDING, createdAt: new Date().toISOString()
      });
    });
    saveAppointments(list);
    render();
  });

  render();
})();
