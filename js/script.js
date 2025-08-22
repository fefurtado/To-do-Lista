// Seleção de elementos
const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoList = document.querySelector("#todo-list");
const editForm = document.querySelector("#edit-form");
const editInput = document.querySelector("#edit-input");
const cancelEditBtn = document.querySelector("#cancel-edit-btn");
const searchInput = document.querySelector("#search-input");
const eraseBtn = document.querySelector("#erase-button");
const filterBtn = document.querySelector("#filter-select");

let oldInputValue = null; // { id, text }

// ===== Utils =====
const makeId = () => {
  // tenta usar UUID; se não tiver, usa timestamp + rand
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
};

// ===== Criação do card =====
const saveTodo = (text, done = false, save = true, id = makeId()) => {
  const todo = document.createElement("div");
  todo.classList.add("todo");
  todo.dataset.id = id;

  const todoTitle = document.createElement("h3");
  todoTitle.innerText = text;
  todo.appendChild(todoTitle);

  const doneBtn = document.createElement("button");
  doneBtn.classList.add("finish-todo");
  doneBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
  todo.appendChild(doneBtn);

  const editBtn = document.createElement("button");
  editBtn.classList.add("edit-todo");
  editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
  todo.appendChild(editBtn);

  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("remove-todo");
  deleteBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
  todo.appendChild(deleteBtn);

  if (done) todo.classList.add("done");

  if (save) saveTodoLocalStorage({ id, text, done });

  todoList.appendChild(todo);
  todoInput.value = "";
  todoInput.focus();
};

// ===== Alternar formulários =====
const toggleForms = () => {
  editForm.classList.toggle("hide");
  todoForm.classList.toggle("hide");
  todoList.classList.toggle("hide");
};

// ===== Atualização de texto =====
const updateTodo = (newText) => {
  if (!oldInputValue) return;

  // Atualiza DOM
  const el = document.querySelector(`.todo[data-id="${oldInputValue.id}"]`);
  if (el) el.querySelector("h3").innerText = newText;

  // Atualiza LS
  updateTodoLocalStorage(oldInputValue.id, newText);
};

// ===== Busca =====
const getSearchTodos = (search) => {
  const todos = document.querySelectorAll(".todo");
  const normalizedSearch = search.toLowerCase();

  todos.forEach((todo) => {
    const title = todo.querySelector("h3").innerText.toLowerCase();
    todo.style.display = title.includes(normalizedSearch) ? "flex" : "none";
  });
};

// ===== Filtro =====
const filterTodos = (filterValue) => {
  const todos = document.querySelectorAll(".todo");

  switch (filterValue) {
    case "all":
      todos.forEach((todo) => (todo.style.display = "flex"));
      break;

    case "done":
      todos.forEach((todo) =>
        todo.classList.contains("done")
          ? (todo.style.display = "flex")
          : (todo.style.display = "none")
      );
      break;

    case "todo":
      todos.forEach((todo) =>
        !todo.classList.contains("done")
          ? (todo.style.display = "flex")
          : (todo.style.display = "none")
      );
      break;
  }
};

// ===== Eventos =====
todoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const inputValue = todoInput.value.trim();
  if (inputValue) saveTodo(inputValue);
});

document.addEventListener("click", (e) => {
  const button = e.target.closest("button");   // garante clique no <i> também
  const parentEl = e.target.closest(".todo");
  if (!button || !parentEl) return;

  const todoId = parentEl.dataset.id;
  const todoTitle = parentEl.querySelector("h3").innerText;

  if (button.classList.contains("finish-todo")) {
    parentEl.classList.toggle("done");
    updateTodoStatusLocalStorage(todoId);
  }

  if (button.classList.contains("remove-todo")) {
    parentEl.remove();
    removeTodoLocalStorage(todoId);
  }

  if (button.classList.contains("edit-todo")) {
    toggleForms();
    editInput.value = todoTitle;
    oldInputValue = { id: todoId, text: todoTitle };
  }
});

cancelEditBtn.addEventListener("click", (e) => {
  e.preventDefault();
  toggleForms();
  oldInputValue = null;
});

editForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const editInputValue = editInput.value.trim();
  if (editInputValue) updateTodo(editInputValue);
  toggleForms();
  oldInputValue = null;
});

searchInput.addEventListener("keyup", (e) => {
  getSearchTodos(e.target.value);
});

eraseBtn.addEventListener("click", (e) => {
  e.preventDefault();
  searchInput.value = "";
  searchInput.dispatchEvent(new Event("keyup"));
});

filterBtn.addEventListener("change", (e) => {
  filterTodos(e.target.value);
});

// ===== LocalStorage =====
const getTodosLocalStorage = () =>
  JSON.parse(localStorage.getItem("todos") || "[]");

const setTodosLocalStorage = (todos) =>
  localStorage.setItem("todos", JSON.stringify(todos));

const loadTodos = () => {
  const todos = getTodosLocalStorage();
  todos.forEach((todo) => saveTodo(todo.text, !!todo.done, false, todo.id));
};

const saveTodoLocalStorage = (todo) => {
  const todos = getTodosLocalStorage();
  todos.push(todo);
  setTodosLocalStorage(todos);
};

const removeTodoLocalStorage = (id) => {
  const todos = getTodosLocalStorage().filter((t) => t.id !== id);
  setTodosLocalStorage(todos);
};

const updateTodoStatusLocalStorage = (id) => {
  const todos = getTodosLocalStorage();
  todos.forEach((t) => {
    if (t.id === id) t.done = !t.done;
  });
  setTodosLocalStorage(todos);
};

const updateTodoLocalStorage = (id, newText) => {
  const todos = getTodosLocalStorage();
  todos.forEach((t) => {
    if (t.id === id) t.text = newText;
  });
  setTodosLocalStorage(todos);
};

// Carregar ao iniciar
loadTodos();
