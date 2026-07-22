const STORAGE_KEY = "todoList";

const CATEGORY_META = {
  개인: { icon: "🏠", className: "cat-personal" },
  공부: { icon: "📚", className: "cat-study" },
  업무: { icon: "💼", className: "cat-work" },
  취미: { icon: "🎮", className: "cat-hobby" },
};

let todos = loadTodos();
let currentCategory = "전체";
let editingId = null;
let lastAddedId = null;

const todoForm = document.getElementById("todoForm");
const todoTitleInput = document.getElementById("todoTitle");
const todoCategorySelect = document.getElementById("todoCategory");
const todoUrgentCheckbox = document.getElementById("todoUrgent");
const todoDueDateInput = document.getElementById("todoDueDate");
const todoListEl = document.getElementById("todoList");
const emptyMessageEl = document.getElementById("emptyMessage");
const categoryTabsEl = document.getElementById("categoryTabs");
const progressBarFillEl = document.getElementById("progressBarFill");
const progressTextEl = document.getElementById("progressText");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function addTodo({ title, category, isUrgent, dueDate }) {
  const todo = {
    id: generateId(),
    title,
    category,
    isUrgent,
    isCompleted: false,
    dueDate: dueDate || null,
    createdAt: new Date().toISOString(),
  };
  todos.push(todo);
  lastAddedId = todo.id;
  saveTodos();
  render();
}

function updateTodo(id, { title, category, isUrgent, dueDate }) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.title = title;
    todo.category = category;
    todo.isUrgent = isUrgent;
    todo.dueDate = dueDate || null;
    saveTodos();
    render();
  }
}

function toggleComplete(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.isCompleted = !todo.isCompleted;
    saveTodos();
    render();
  }
}

function deleteTodo(id) {
  const li = todoListEl.querySelector(`[data-id="${id}"]`);

  if (!li) {
    removeTodo(id);
    return;
  }

  li.classList.add("removing");
  li.addEventListener("transitionend", () => removeTodo(id), { once: true });
}

function removeTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  if (editingId === id) {
    stopEditing();
  }
  saveTodos();
  render();
}

function startEditing(id) {
  const todo = todos.find((t) => t.id === id);
  if (!todo) return;

  editingId = id;
  todoTitleInput.value = todo.title;
  todoCategorySelect.value = todo.category;
  todoUrgentCheckbox.checked = todo.isUrgent;
  todoDueDateInput.value = todo.dueDate || "";

  todoTitleInput.classList.add("editing");
  submitBtn.textContent = "저장";
  cancelEditBtn.classList.remove("hidden");
  todoTitleInput.focus();
}

function stopEditing() {
  editingId = null;
  todoForm.reset();
  todoTitleInput.classList.remove("editing");
  submitBtn.textContent = "추가";
  cancelEditBtn.classList.add("hidden");
}

function sortUrgentFirst(list) {
  return [...list].sort((a, b) => Number(b.isUrgent) - Number(a.isUrgent));
}

function getDueStatus(dueDateStr) {
  if (!dueDateStr) return null;

  const due = new Date(dueDateStr + "T00:00:00");
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((due - startOfToday) / (24 * 60 * 60 * 1000));

  if (diffDays < 0) return "overdue";
  if (diffDays === 0) return "today";
  if (diffDays === 1) return "tomorrow";
  return null;
}

function buildProgressBarText(percent, length = 12) {
  const filled = Math.round((percent / 100) * length);
  return "█".repeat(filled) + "░".repeat(length - filled);
}

function getFilteredTodos() {
  if (currentCategory === "마감일") {
    return todos
      .filter((t) => t.dueDate)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }
  if (currentCategory === "전체") {
    return sortUrgentFirst(todos);
  }
  return sortUrgentFirst(todos.filter((t) => t.category === currentCategory));
}

function render() {
  const filtered = getFilteredTodos();
  renderTodoList(filtered);
  renderProgress(filtered);
}

function renderTodoList(filtered) {
  todoListEl.innerHTML = "";

  emptyMessageEl.classList.toggle("hidden", filtered.length > 0);

  filtered.forEach((todo) => {
    const li = document.createElement("li");
    li.dataset.id = todo.id;
    li.className =
      "todo-item" +
      (todo.isCompleted ? " completed" : "") +
      (todo.isUrgent ? " urgent-item" : "") +
      (todo.id === lastAddedId ? " entering" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.isCompleted;
    checkbox.addEventListener("change", () => toggleComplete(todo.id));

    const title = document.createElement("span");
    title.className = "todo-title";
    title.textContent = (todo.isUrgent ? "🔴 " : "") + todo.title;

    const meta = document.createElement("div");
    meta.className = "todo-meta";

    const categoryMeta = CATEGORY_META[todo.category];
    const categoryBadge = document.createElement("span");
    categoryBadge.className = "badge" + (categoryMeta ? ` ${categoryMeta.className}` : "");
    categoryBadge.textContent = categoryMeta
      ? `${categoryMeta.icon} ${todo.category}`
      : todo.category;
    meta.appendChild(categoryBadge);

    if (todo.isUrgent) {
      const urgentBadge = document.createElement("span");
      urgentBadge.className = "badge urgent";
      urgentBadge.textContent = "긴급";
      meta.appendChild(urgentBadge);
    }

    if (todo.dueDate) {
      const dueStatus = getDueStatus(todo.dueDate);
      const dueDateEl = document.createElement("span");
      dueDateEl.className = "due-date" + (dueStatus ? ` due-${dueStatus}` : "");
      dueDateEl.textContent = (dueStatus === "today" ? "⚠️ " : "") + todo.dueDate;
      meta.appendChild(dueDateEl);
      if (dueStatus) {
        li.classList.add(`due-${dueStatus}`);
      }
    }

    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "수정";
    editBtn.addEventListener("click", () => startEditing(todo.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "×";
    deleteBtn.setAttribute("aria-label", "삭제");
    deleteBtn.addEventListener("click", () => deleteTodo(todo.id));

    const actions = document.createElement("div");
    actions.className = "item-actions";
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(title);
    li.appendChild(meta);
    li.appendChild(actions);

    todoListEl.appendChild(li);
  });

  lastAddedId = null;
}

function getProgressColorClass(percent) {
  if (percent <= 30) return "progress-low";
  if (percent <= 70) return "progress-medium";
  return "progress-high";
}

function renderProgress(filtered) {
  const total = filtered.length;
  const completed = filtered.filter((t) => t.isCompleted).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  const barText = buildProgressBarText(percent);

  progressBarFillEl.style.width = percent + "%";
  progressBarFillEl.className =
    "progress-bar-fill " + getProgressColorClass(percent);
  progressTextEl.textContent = `${barText} ${completed}/${total} 완료 (${percent}%)`;
}

todoForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = todoTitleInput.value.trim();
  if (!title) return;

  const data = {
    title,
    category: todoCategorySelect.value,
    isUrgent: todoUrgentCheckbox.checked,
    dueDate: todoDueDateInput.value,
  };

  if (editingId) {
    updateTodo(editingId, data);
    stopEditing();
  } else {
    addTodo(data);
    todoForm.reset();
  }
});

cancelEditBtn.addEventListener("click", () => {
  stopEditing();
});

categoryTabsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;

  currentCategory = btn.dataset.category;

  categoryTabsEl
    .querySelectorAll(".tab-btn")
    .forEach((b) => b.classList.toggle("active", b === btn));

  render();
});

render();
