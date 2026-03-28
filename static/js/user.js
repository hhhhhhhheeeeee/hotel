document.addEventListener("DOMContentLoaded", function () {
  loadUserList();

  document
    .getElementById("add-user-btn")
    .addEventListener("click", openAddUserModal);
  document
    .getElementById("close-user-modal")
    .addEventListener("click", closeUserModal);
  document
    .getElementById("cancel-user-btn")
    .addEventListener("click", closeUserModal);
  document.getElementById("save-user-btn").addEventListener("click", saveUser);
  document
    .getElementById("filter-user-btn")
    .addEventListener("click", loadUserList);
});

function loadUserList(page = 1) {
  const username = document.getElementById("search-user-username").value;
  const full_name = document.getElementById("search-user-name").value;
  const role = document.getElementById("filter-user-role").value;

  fetch(
    `/api/users?page=${page}&username=${username}&full_name=${full_name}&role=${role}`,
  )
    .then((res) => res.json())
    .then((data) => {
      const tbody = document.getElementById("users-table-body");
      tbody.innerHTML = "";

      if (!data.items || data.items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-gray-500">暂无数据</td></tr>`;
        return;
      }

      data.items.forEach((user) => {
        const tr = document.createElement("tr");
        tr.className = "border-b border-gray-200 hover:bg-gray-50";

        // 这里已经改成 user.role ✅
        let roleText =
          user.role === 1
            ? `<span class="text-red-500 font-medium">管理员</span>`
            : `<span class="text-blue-500 font-medium">普通员工</span>`;

        tr.innerHTML = `
                    <td class="px-6 py-3">${user.id}</td>
                    <td class="px-6 py-3">${user.username}</td>
                    <td class="px-6 py-3">${user.full_name}</td>
                    <td class="px-6 py-3">${user.email || "-"}</td>
                    <td class="px-6 py-3">${roleText}</td>
                    <td class="px-6 py-3 space-x-2">
                        <button class="text-primary edit-user" data-id="${user.id}">编辑</button>
                        <button class="text-red-500 delete-user" data-id="${user.id}">删除</button>
                    </td>
                `;
        tbody.appendChild(tr);
      });
      bindUserEvents();
    });
}

function bindUserEvents() {
  document.querySelectorAll(".edit-user").forEach((btn) => {
    btn.addEventListener("click", function () {
      editUser(this.getAttribute("data-id"));
    });
  });
  document.querySelectorAll(".delete-user").forEach((btn) => {
    btn.addEventListener("click", function () {
      const id = this.getAttribute("data-id");
      if (confirm("确定删除？")) deleteUser(id);
    });
  });
}

function openAddUserModal() {
  document.getElementById("user-form").reset();
  document.getElementById("user-id").value = "";
  document.getElementById("user-modal-title").innerText = "新增员工";
  document.getElementById("password-group").style.display = "block";
  showModal();
}

function editUser(id) {
  fetch(`/api/users/${id}`)
    .then((res) => res.json())
    .then((user) => {
      document.getElementById("user-id").value = user.id;
      document.getElementById("username").value = user.username;
      document.getElementById("full_name").value = user.full_name;
      document.getElementById("email").value = user.email || "";
      document.getElementById("role_type").value = user.role; // 这里用的是下拉框ID

      document.getElementById("user-modal-title").innerText = "编辑员工";
      document.getElementById("password-group").style.display = "none";
      showModal();
    });
}

function saveUser() {
  const id = document.getElementById("user-id").value;
  // 重点！！这里已经改成 role ✅
  const data = {
    username: document.getElementById("username").value,
    full_name: document.getElementById("full_name").value,
    email: document.getElementById("email").value,
    role: parseInt(document.getElementById("role_type").value),
  };

  if (!id) data.password = document.getElementById("password").value;

  fetch(id ? `/api/users/${id}` : "/api/users", {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then((res) => res.json())
    .then(() => {
      closeUserModal();
      loadUserList();
      alert("操作成功");
    });
}

function deleteUser(id) {
  fetch(`/api/users/${id}`, { method: "DELETE" }).then(() => {
    loadUserList();
    alert("删除成功");
  });
}

function showModal() {
  const modal = document.getElementById("user-modal");
  const content = document.getElementById("user-modal-content");
  modal.style.display = "flex";
  setTimeout(() => {
    content.classList.remove("scale-95", "opacity-0");
    content.classList.add("scale-100", "opacity-100");
  }, 10);
}

function closeUserModal() {
  const content = document.getElementById("user-modal-content");
  content.classList.remove("scale-100", "opacity-100");
  content.classList.add("scale-95", "opacity-0");
  setTimeout(() => {
    document.getElementById("user-modal").style.display = "none";
  }, 300);
}
