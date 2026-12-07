const taskInput=document.getElementById("task-input");
const prioritySelect=document.getElementById("priority-select");
const addBtn=document.getElementById("add-btn");
const searchInput=document.getElementById("search-input");
const priorityFilter=document.getElementById("priority-filter");
const darkModeBtn=document.getElementById("dark-mode-btn");
const liveCounter=document.getElementById("live-counter");
const board=document.getElementById("board");
const listTodo=document.getElementById("list-todo");
const listInProgress=document.getElementById("list-inprogress");
const listDone=document.getElementById("list-done");
const columns=[listTodo,listInProgress,listDone];

function getTimeText() {
  const now = new Date();
  let hours = now.getHours();
  let mins = now.getMinutes();
  const period = hours >= 12 ? "PM" : "AM";

  hours = hours % 12 || 12;
  if (mins < 10) mins = "0" + mins;

  return "Added at " + hours + ":" + mins + " " + period;
}
function addTask() {
  const title = taskInput.value.trim();
  if (title === "") return;

  const priority = prioritySelect.value;
  const card = document.createElement("div");
  card.className = "task-card";
  card.dataset.priority = priority;

  card.innerHTML =
    '<div class="card-top">' +
      '<span class="task-title">' + title + '</span>' +
      '<span class="badge badge-' + priority + '">' + priority + '</span>' +
    '</div>' +
    '<div class="task-time">' + getTimeText() + '</div>' +
    '<div class="card-actions">' +
      '<button class="btn-move btn-left">Move Left</button>' +
      '<button class="btn-move btn-right">Move Right</button>' +
      '<button class="btn-edit">Edit</button>' +
      '<button class="btn-delete">Delete</button>' +
    '</div>';

  listTodo.appendChild(card);
  taskInput.value = "";

  updateCountsAndButtons();
  filterTasks();
}
function updateCountsAndButtons() {
  let total = 0;
  let done = 0;

  columns.forEach(function (col, index) {
    const cards = col.querySelectorAll(".task-card");
    const count = cards.length;
    total += count;
    if (col.id === "list-done") done = count;

    col.parentElement.querySelector(".count-badge").textContent = count;
    col.querySelector(".empty-msg").style.display = count === 0 ? "block" : "none";

    cards.forEach(function (card) {
      card.querySelector(".btn-left").disabled = index === 0;
      card.querySelector(".btn-right").disabled = index === columns.length - 1;
    });
  });

  liveCounter.textContent = "Total: " + total + " | Done: " + done;
}
function filterTasks() {
  const search = searchInput.value.toLowerCase();
  const selected = priorityFilter.value;

  document.querySelectorAll(".task-card").forEach(function (card) {
    const title = card.querySelector(".task-title").textContent.toLowerCase();
    const priority = card.dataset.priority;

    const showBySearch = title.includes(search);
    const showByPriority = selected === "All" || priority === selected;

    card.style.display = showBySearch && showByPriority ? "block" : "none";
  });
}
function startEdit(card) {
  if (card.querySelector(".edit-input")) return;

  const titleEl = card.querySelector(".task-title");
  const oldTitle = titleEl.textContent;
  card.dataset.oldTitle = oldTitle;

  const actions = card.querySelector(".card-actions");
  actions.style.display = "flex";

  titleEl.outerHTML = '<input type="text" class="edit-input" value="' + oldTitle + '">';
  card.querySelector(".edit-input").focus();

  card.querySelector(".btn-edit").outerHTML =
    '<button class="btn-save">Save</button>' +
    '<button class="btn-cancel">Cancel</button>';
}
function finishEdit(card, newText) {
  const input = card.querySelector(".edit-input");
  if (!input) return;

  input.outerHTML = '<span class="task-title">' + newText + '</span>';
  card.querySelector(".btn-save").outerHTML = '<button class="btn-edit">Edit</button>';
  card.querySelector(".btn-cancel").remove();
}
addBtn.addEventListener("click", addTask);

darkModeBtn.addEventListener("click", function () {
  document.body.classList.toggle("dark-mode");
  darkModeBtn.textContent = document.body.classList.contains("dark-mode")
    ? "Light Mode"
    : "Dark Mode";
});
taskInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") addTask();
});

board.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && e.target.classList.contains("edit-input")) {
    const card = e.target.closest(".task-card");
    finishEdit(card, card.dataset.oldTitle);
  }
});
searchInput.addEventListener("input", filterTasks);
priorityFilter.addEventListener("change", filterTasks);
board.addEventListener("click", function (e) {
  const card = e.target.closest(".task-card");
  if (!card) return;

  const colIndex = columns.indexOf(card.parentElement);

  if (e.target.classList.contains("btn-left") && colIndex > 0) {
    columns[colIndex - 1].appendChild(card);
    updateCountsAndButtons();
  } else if (e.target.classList.contains("btn-right") && colIndex < columns.length - 1) {
    columns[colIndex + 1].appendChild(card);
    updateCountsAndButtons();
  } else if (e.target.classList.contains("btn-edit")) {
    startEdit(card);
  } else if (e.target.classList.contains("btn-save")) {
    const text = card.querySelector(".edit-input").value.trim() || card.dataset.oldTitle;
    finishEdit(card, text);
    filterTasks();
  } else if (e.target.classList.contains("btn-cancel")) {
    finishEdit(card, card.dataset.oldTitle);
  } else if (e.target.classList.contains("btn-delete")) {
    card.remove();
    updateCountsAndButtons();
  }
});
board.addEventListener("dblclick", function (e) {
  if (e.target.classList.contains("task-title")) {
    startEdit(e.target.closest(".task-card"));
  }
});
board.addEventListener("mouseover", function (e) {
  const card = e.target.closest(".task-card");
  if (card) card.querySelector(".card-actions").style.display = "flex";
});
board.addEventListener("mouseout", function (e) {
  const card = e.target.closest(".task-card");
  if (card && !card.contains(e.relatedTarget) && !card.querySelector(".edit-input")) {
    card.querySelector(".card-actions").style.display = "none";
  }
});

