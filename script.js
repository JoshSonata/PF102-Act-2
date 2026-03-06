let tasks = [];
let activeFilter = "all";
let nextId = 1;

function loadFromStorage() {
  const saved = localStorage.getItem("pf102_tasks");
  if (saved) {
    tasks = JSON.parse(saved);
    if (tasks.length > 0) {
      nextId = Math.max(...tasks.map(t => t.id)) + 1;
    }
  }
}

function saveToStorage() {
  localStorage.setItem("pf102_tasks", JSON.stringify(tasks));
}

function renderTasks() {
  const list      = document.getElementById("task-list");
  const emptyMsg  = document.getElementById("empty-msg");
  const counter   = document.getElementById("task-counter");

  // ── 3a. Filter the array ──────────────────────────────────
  let visible;
  if (activeFilter === "completed") {
    visible = tasks.filter(t => t.completed);
  } else if (activeFilter === "pending") {
    visible = tasks.filter(t => !t.completed);
  } else {
    visible = tasks;
  }

  list.innerHTML = "";

  visible.forEach(task => {

    const li = document.createElement("li");
    li.className  = "task-item" + (task.completed ? " completed" : "");
    li.dataset.id = task.id; 

    const check = document.createElement("span");
    check.className = "task-check";

    const text = document.createElement("span");
    text.className   = "task-text";
    text.textContent = task.text;

  
    const delBtn = document.createElement("button");
    delBtn.className       = "btn btn-delete";
    delBtn.textContent     = "Delete";
    delBtn.dataset.action  = "delete";


    li.appendChild(check);
    li.appendChild(text);
    li.appendChild(delBtn);
    list.appendChild(li);
  });


  if (visible.length === 0) {
    emptyMsg.classList.remove("hidden");
  } else {
    emptyMsg.classList.add("hidden");
  }

  const total     = tasks.length;
  const done      = tasks.filter(t => t.completed).length;
  counter.textContent = `${total} task${total !== 1 ? "s" : ""} · ${done} done`;
}


function addTask() {
  const input = document.getElementById("task-input");
  const text  = input.value.trim();

  if (!text) {
    input.focus();
    return;
  }


  const newTask = {
    id:        nextId++,
    text:      text,
    completed: false
  };
  tasks.push(newTask);


  saveToStorage();

  const loading = document.getElementById("loading");
  const list    = document.getElementById("task-list");

  loading.classList.remove("hidden");
  list.classList.add("hidden");

  setTimeout(() => {
    loading.classList.add("hidden");
    list.classList.remove("hidden");
    renderTasks();
  }, 1000);

  input.value = "";
  input.focus();
}


function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveToStorage();
  renderTasks();
}


function toggleCompleted(id) {
  const task = tasks.find(task => task.id === id);
  if (task) {
    task.completed = !task.completed;
    saveToStorage();
    renderTasks();
  }
}



function setupEventDelegation() {
  const list = document.getElementById("task-list");

  list.addEventListener("click", function(event) {
  
    if (event.target.dataset.action === "delete") {

      const li = event.target.closest(".task-item");
      if (li) {
        const id = Number(li.dataset.id);
        deleteTask(id);
      }
      return; 
    }

    const li = event.target.closest(".task-item");
    if (li) {
      const id = Number(li.dataset.id);
      toggleCompleted(id);
    }
  });
}


function setupFilters() {
  const filterNav = document.querySelector(".filter-nav");

  filterNav.addEventListener("click", function(event) {
    const btn = event.target.closest(".btn-filter");
    if (!btn) return;

    document.querySelectorAll(".btn-filter").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    activeFilter = btn.dataset.filter;
    renderTasks();
  });
}

function setupAddButton() {
  const addBtn = document.getElementById("add-btn");
  const input  = document.getElementById("task-input");

  addBtn.addEventListener("click", addTask);

  input.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
      addTask();
    }
  });
}

function init() {
  loadFromStorage();   
  setupAddButton();    
  setupEventDelegation();
  setupFilters();     
  renderTasks();       
}

document.addEventListener("DOMContentLoaded", init);

