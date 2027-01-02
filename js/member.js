var loginForm = document.getElementById("loginForm");
var registerForm = document.getElementById("registerForm");
var msg = document.getElementById("msg");

function showMemberMsg(text) {
  if (msg) {
    msg.textContent = text;
  }
}

if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    showMemberMsg("已送出登入資料（靜態展示模式）");
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();
    showMemberMsg("已送出註冊資料（靜態展示模式）");
  });
}