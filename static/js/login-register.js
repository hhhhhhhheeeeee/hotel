// 获取登录表单元素
const loginForm = document.getElementById("login-form");
const loginBtn = document.getElementById("login-btn");
const toggleLoginPassword = document.getElementById("toggle-login-password");

// 密码显示/隐藏功能
function setupPasswordToggle(button, inputId) {
  if (button && document.getElementById(inputId)) {
    button.addEventListener("click", () => {
      const passwordInput = document.getElementById(inputId);
      const icon = button.querySelector("i");

      if (passwordInput.type === "password") {
        passwordInput.type = "text";
        icon.classList.remove("fa-eye-slash");
        icon.classList.add("fa-eye");
      } else {
        passwordInput.type = "password";
        icon.classList.remove("fa-eye");
        icon.classList.add("fa-eye-slash");
      }
    });
  }
}

setupPasswordToggle(toggleLoginPassword, "login-password");

// 登录功能
loginBtn.addEventListener("click", async () => {
  const username = document.getElementById("login-username").value;
  const password = document.getElementById("login-password").value;

  if (!username || !password) {
    showToast("请输入用户名和密码", "error");
    return;
  }

  try {
    showLoading(loginBtn, "登录");

    const response = await fetch("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (response.ok) {
      const data = await response.json();
      sessionStorage.setItem("auth_token", data.access_token);
      sessionStorage.setItem("user_data", JSON.stringify(data.user));
      showToast("登录成功，正在跳转...", "success");

      setTimeout(() => {
        window.location.href = "/";
      }, 300);
    } else {
      const error = await response.json();
      showToast(error.error || "登录失败，请检查用户名和密码", "error");
    }
  } catch (error) {
    console.error("登录请求失败:", error);
    showToast("网络错误，请稍后重试", "error");
  } finally {
    hideLoading(loginBtn, "登录");
  }
});

// 显示加载状态
function showLoading(button, action) {
  button.disabled = true;
  button.innerHTML = `
        <span class="inline-block animate-spin mr-2">
            <i class="fas fa-circle-notch"></i>
        </span>
        <span>处理中...</span>
    `;
}

// 隐藏加载状态
function hideLoading(button, text) {
  button.disabled = false;
  button.innerHTML = `
        <span>${text}</span>
        <i class="fas fa-arrow-right ml-2"></i>
    `;
}

// 显示提示消息
function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300 ease-in-out z-50 flex items-center ${
    type === "success"
      ? "bg-green-500 text-white"
      : type === "error"
        ? "bg-red-500 text-white"
        : "bg-blue-500 text-white"
  }`;

  toast.innerHTML = `
        <i class="fas fa-${type === "success" ? "check-circle" : type === "error" ? "exclamation-circle" : "info-circle"} mr-2"></i>
        <span>${message}</span>
    `;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("translate-y-0");
    toast.classList.remove("-translate-y-20", "opacity-0");
  }, 10);

  setTimeout(() => {
    toast.classList.add("-translate-y-20", "opacity-0");
    setTimeout(() => document.body.removeChild(toast), 300);
  }, 3000);
}
