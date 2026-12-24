// This file runs in the browser on the todos page.
// It talks to our Express API (/todos) using fetch().

let todos = [];        // all todos loaded from the server
let filter = "all";    // "all", "active" or "done"
let categories = [];   // e.g. ["Personal", "Work", ...] loaded from the server
let categoryFilter = "all"; // "all" or one category name

const list = document.getElementById("todo-list");
const empty = document.getElementById("empty");
const summary = document.getElementById("summary");
const addForm = document.getElementById("add-form");
const addInput = document.getElementById("add-input");
const addCategory = document.getElementById("add-category");
const categoryFilters = document.getElementById("category-filters");

// ---------- Small helper for calling the API ----------
async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  // Not logged in anymore (for example the server restarted)? Go to login page.
  if (res.status === 401) {
    location.href = "/login";
    return;
  }
  if (!res.ok && res.status !== 204) {
    const data = await res.json().catch(() => ({}));
    alert(data.error || "Something went wrong");
    throw new Error(data.error);
  }
  return res.status === 204 ? null : res.json();
}

// ---------- Draw the list on the page ----------
function render() {
  list.innerHTML = "";

  const visible = todos.filter((t) => {
    // Check the category first, then the status
    if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
    if (filter === "active") return !t.completed;
    if (filter === "done") return t.completed;
    return true;
  });

  for (const todo of visible) {
    list.appendChild(createTodoItem(todo));
  }

  empty.hidden = visible.length > 0;

  const left = todos.filter((t) => !t.completed).length;
  summary.textContent =
    todos.length === 0
      ? "You have no todos."
      : `${left} left to do · ${todos.length - left} done`;
}

// Build one <li> for a todo.
// We use textContent (not innerHTML) for the title so user text can't inject HTML.
function createTodoItem(todo) {
  const li = document.createElement("li");
  li.className = "todo" + (todo.completed ? " done" : "");

  // Checkbox: mark done / not done
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "check";
  checkbox.checked = todo.completed;
  checkbox.addEventListener("change", () => updateTodo(todo._id, { completed: checkbox.checked }));

  // Title text
  const title = document.createElement("span");
  title.className = "title";
  title.textContent = todo.title;
  title.addEventListener("dblclick", () => startEditing(li, todo));

  // Category label (its color comes from style.css, using data-category)
  const badge = document.createElement("span");
  badge.className = "badge";
  badge.dataset.category = todo.category;
  badge.textContent = todo.category;

  // Edit button
  const editBtn = document.createElement("button");
  editBtn.className = "icon-btn";
  editBtn.title = "Edit";
  editBtn.textContent = "✎";
  editBtn.addEventListener("click", () => startEditing(li, todo));

  // Delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.className = "icon-btn danger";
  deleteBtn.title = "Delete";
  deleteBtn.textContent = "✕";
  deleteBtn.addEventListener("click", () => deleteTodo(todo._id));

  li.append(checkbox, title, badge, editBtn, deleteBtn);
  return li;
}

// Fill a <select> with one <option> per category
function fillCategorySelect(select, selected) {
  select.innerHTML = "";
  for (const name of categories) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    option.selected = name === selected;
    select.appendChild(option);
  }
}

// Create the "All / Personal / Work / ..." category filter buttons
function renderCategoryFilters() {
  categoryFilters.innerHTML = "";
  for (const name of ["all", ...categories]) {
    const button = document.createElement("button");
    button.className = "filter" + (name === categoryFilter ? " active" : "");
    button.textContent = name === "all" ? "All categories" : name;
    if (name !== "all") button.dataset.category = name; // for the colored dot
    button.addEventListener("click", () => {
      categoryFilter = name;
      renderCategoryFilters();
      render();
    });
    categoryFilters.appendChild(button);
  }
}

// Turn a todo row into a small edit form
function startEditing(li, todo) {
  const form = document.createElement("form");
  form.className = "edit-form";

  const input = document.createElement("input");
  input.type = "text";
  input.value = todo.title;
  input.maxLength = 200;
  input.required = true;

  const select = document.createElement("select");
  select.setAttribute("aria-label", "Category");
  fillCategorySelect(select, todo.category);

  const save = document.createElement("button");
  save.type = "submit";
  save.className = "btn btn-primary btn-sm";
  save.textContent = "Save";

  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.className = "btn btn-ghost btn-sm";
  cancel.textContent = "Cancel";
  cancel.addEventListener("click", render);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const newTitle = input.value.trim();
    if (newTitle) updateTodo(todo._id, { title: newTitle, category: select.value });
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") render();
  });

  form.append(input, select, save, cancel);
  li.replaceChildren(form);
  input.focus();
  input.select();
}

// ---------- Actions: these call the API, then redraw ----------
async function loadTodos() {
  todos = await api("GET", "/todos");
  render();
}

async function loadCategories() {
  categories = await api("GET", "/todos/categories");
  fillCategorySelect(addCategory, categories[0]);
  renderCategoryFilters();
}

async function addTodo(title, category) {
  const todo = await api("POST", "/todos", { title, category });
  todos.push(todo);
  render();
}

async function updateTodo(id, changes) {
  const updated = await api("PUT", `/todos/${id}`, changes);
  todos = todos.map((t) => (t._id === id ? updated : t));
  render();
}

async function deleteTodo(id) {
  if (!confirm("Delete this todo?")) return;
  await api("DELETE", `/todos/${id}`);
  todos = todos.filter((t) => t._id !== id);
  render();
}

async function loadUser() {
  const user = await api("GET", "/me");
  if (!user) return;
  document.getElementById("user-name").textContent = user.name;
  if (user.picture) {
    const img = document.getElementById("user-picture");
    img.src = user.picture;
    img.hidden = false;
  }
}

// ---------- Event listeners ----------
addForm.addEventListener("submit", async (e) => {
  e.preventDefault(); // stop the browser from reloading the page
  const title = addInput.value.trim();
  if (!title) return;
  await addTodo(title, addCategory.value);
  addInput.value = "";
  addInput.focus();
});

// Status filter buttons (All / Active / Done)
document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    filter = button.dataset.filter;
    render();
  });
});

// ---------- Start ----------
loadUser();
loadCategories();
loadTodos();
