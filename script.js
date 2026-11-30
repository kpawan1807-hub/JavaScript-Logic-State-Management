
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const filterButtons = document.querySelector(".filter-group");
const clearCompletedButton = document.getElementById("clear-completed");

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("myTasks"));
    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch (error) {
    tasks = [];
}

let currentFilter = "all";

// Generate unique task ID
function generateId() {
    return window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : Date.now().toString() + Math.random().toString(16).slice(2);
}

// Save tasks to browser storage
function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}

// Update dashboard statistics
function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById("total-count").textContent = total;
    document.getElementById("completed-count").textContent = completed;
    document.getElementById("pending-count").textContent = pending;
    document.getElementById("progress-number").textContent = progress + "%";
    document.getElementById("progress-bar").style.width = progress + "%";
}

// Display tasks
function renderTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === "active") return !task.completed;
        if (currentFilter === "completed") return task.completed;
        return true;
    });

    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.className = "empty-message";

        emptyMessage.textContent =
            currentFilter === "completed"
                ? "No completed tasks yet. Finish a task to see it here!"
                : currentFilter === "active"
                ? "You're all caught up! No active tasks."
                : "No tasks yet. Add your first task above!";

        taskList.appendChild(emptyMessage);
    }

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";
        li.dataset.id = task.id;

        if (task.completed) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark task as completed");

        const text = document.createElement("span");
        text.className = "task-text";
        text.textContent = task.text;

        const status = document.createElement("span");
        status.className = "task-status";
        status.textContent = task.completed ? "Completed" : "In Progress";

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.dataset.action = "edit";
        editButton.textContent = "✎";
        editButton.setAttribute("aria-label", "Edit task");

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.dataset.action = "delete";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", "Delete task");

        actions.append(editButton, deleteButton);
        li.append(checkbox, text, status, actions);
        taskList.appendChild(li);
    });

    updateDashboard();
    saveTasks();
}

// CREATE: Add task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (!text) return;

    tasks.push({
        id: generateId(),
        text: text,
        completed: false
    });

    taskInput.value = "";
    currentFilter = "all";
    updateActiveFilter();
    renderTasks();
    taskInput.focus();
});

// UPDATE and DELETE: Event delegation
taskList.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const item = button.closest(".task-item");
    if (!item) return;

    const task = tasks.find(t => t.id === item.dataset.id);
    if (!task) return;

    if (button.dataset.action === "delete") {
        tasks = tasks.filter(t => t.id !== task.id);
        renderTasks();
    }

    if (button.dataset.action === "edit") {
        const newText = prompt("Edit your task:", task.text);

        if (newText !== null && newText.trim()) {
            task.text = newText.trim();
            renderTasks();
        }
    }
});

// UPDATE: Complete or activate task
taskList.addEventListener("change", function(event) {
    if (!event.target.matches('input[type="checkbox"]')) return;

    const item = event.target.closest(".task-item");
    if (!item) return;

    const task = tasks.find(t => t.id === item.dataset.id);

    if (task) {
        task.completed = event.target.checked;
        renderTasks();
    }
});

// FILTER TASKS
filterButtons.addEventListener("click", function(event) {
    const button = event.target.closest("[data-filter]");
    if (!button) return;

    currentFilter = button.dataset.filter;
    updateActiveFilter();
    renderTasks();
});

// Update selected filter button
function updateActiveFilter() {
    document.querySelectorAll(".filter").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );
    });
}

// CLEAR COMPLETED TASKS
clearCompletedButton.addEventListener("click", function() {
    tasks = tasks.filter(task => !task.completed);
    renderTasks();
});

// Display today's date
document.getElementById("today-date").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// Automatic copyright year
document.querySelector(".current-year").textContent =
    new Date().getFullYear();

// Initial display
renderTasks();
