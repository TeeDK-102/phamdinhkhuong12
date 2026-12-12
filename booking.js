/* ===== Giao diện 1: Đặt lịch khám ===== */
(function () {
  var PHONE_REGEX = /^0\d{9}$/;                       // 10 chữ số, bắt đầu bằng 0
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var form = document.getElementById("bookingForm");
  var dateInput = document.getElementById("date");
  var modal = document.getElementById("successModal");

  // Không cho chọn ngày trong quá khứ
  dateInput.min = todayISO();

  function setError(name, message) {
    var field = form.querySelector('[data-field="' + name + '"]');
    field.classList.toggle("invalid", !!message);
    field.querySelector(".error").textContent = message || "";
  }

  function validate(data) {
    var ok = true;
    function fail(name, msg) { setError(name, msg); ok = false; }

    // Họ tên
    if (!data.fullName) fail("fullName", "Vui lòng nhập họ tên.");
    else if (data.fullName.length < 2) fail("fullName", "Họ tên quá ngắn.");
    else setError("fullName", "");

    // Số điện thoại
    if (!data.phone) fail("phone", "Vui lòng nhập số điện thoại.");
    else if (!PHONE_REGEX.test(data.phone)) fail("phone", "SĐT phải gồm 10 chữ số và bắt đầu bằng số 0.");
    else setError("phone", "");

    // Email
    if (!data.email) fail("email", "Vui lòng nhập email.");
    else if (!EMAIL_REGEX.test(data.email)) fail("email", "Email không hợp lệ.");
    else setError("email", "");

    // Khoa
    if (!data.department) fail("department", "Vui lòng chọn khoa khám.");
    else setError("department", "");

    // Ngày khám
    if (!data.date) fail("date", "Vui lòng chọn ngày khám.");
    else if (data.date < todayISO()) fail("date", "Không được chọn ngày trong quá khứ.");
    else setError("date", "");

    // Khung giờ (nếu khám hôm nay thì khung giờ đã qua sẽ không hợp lệ)
    if (!data.slot) fail("slot", "Vui lòng chọn khung giờ khám.");
    else if (data.date === todayISO() && slotEnded(data.slot)) fail("slot", "Khung giờ này đã qua, vui lòng chọn khung giờ khác.");
    else setError("slot", "");

    // Triệu chứng
    if (!data.symptoms) fail("symptoms", "Vui lòng mô tả triệu chứng.");
    else setError("symptoms", "");

    return ok;
  }

  /** Khung giờ đã kết thúc chưa (dựa vào giờ kết thúc, ví dụ "11:30"). */
  function slotEnded(slot) {
    var m = /-\s*(\d{2}):(\d{2})/.exec(slot);
    if (!m) return false;
    var now = new Date();
    var end = new Date();
    end.setHours(parseInt(m[1], 10), parseInt(m[2], 10), 0, 0);
    return now >= end;
  }

  function readForm() {
    return {
      fullName: form.fullName.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      department: form.department.value,
      date: form.date.value,
      slot: form.slot.value,
      symptoms: form.symptoms.value.trim()
    };
  }

  function showModal(appointment) {
    document.getElementById("modalCode").textContent = appointment.code;
    document.getElementById("modalInfo").textContent =
      "Khoa " + appointment.department + " • " + formatDate(appointment.date) + " • " + appointment.slot;
    modal.classList.add("show");
    document.getElementById("closeModal").focus();
  }

  function hideModal() {
    modal.classList.remove("show");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = readForm();
    if (!validate(data)) return;

    var list = getAppointments();
    var appointment = {
      code: generateAppointmentCode(list),
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      department: data.department,
      date: data.date,
      slot: data.slot,
      symptoms: data.symptoms,
      status: STATUS.PENDING,
      createdAt: new Date().toISOString()
    };
    list.push(appointment);
    saveAppointments(list);

    form.reset();
    ["fullName", "phone", "email", "department", "date", "slot", "symptoms"].forEach(function (n) { setError(n, ""); });
    showModal(appointment);
  });

  // Xóa thông báo lỗi khi người dùng sửa lại ô nhập
  form.addEventListener("input", function (e) {
    if (e.target.name) setError(e.target.name, "");
  });
  form.addEventListener("reset", function () {
    ["fullName", "phone", "email", "department", "date", "slot", "symptoms"].forEach(function (n) { setError(n, ""); });
  });

  // Chỉ cho nhập số vào ô điện thoại
  form.phone.addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "");
  });

  // Đóng modal: nút Đóng, bấm nền mờ, phím Esc
  document.getElementById("closeModal").addEventListener("click", hideModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) hideModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hideModal(); });
})();
