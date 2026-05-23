// ========================
// ✅ Part 1: Select Elements from the DOM
// ========================
let input = document.getElementById("todo-input");
let submit = document.querySelector(".add-btn");
let todoListDiv = document.querySelector(".todo-list");
let clearAllBtn = document.querySelector(".clear-btn");
let controls = document.querySelector(".controls");
let alert = document.querySelector(".alert");
let pendingTodos = document.getElementById("pending");
let completedTodos = document.getElementById("completed");
let allTodos = document.getElementById("all");
let counter = document.getElementById("counter");



// ========================
// ✅ Part 2: Define Variables for State
// ========================
let counterLeft = 0;
let countCompleted = 0;
let todosArray = [];


// ========================
// ✅ Part 3: Load Saved Todos from Local Storage
// ========================
getTodosDataFromLocalStorage();


// ========================
// ✅ Part 4: Add or Update a Todo when Button Clicked
// ========================
submit.addEventListener("click", function () {
    let inputValue = input.value.trim();
   if ( inputValue === ""){
    displayAlert("You must enter a task","danger");
   }
   else if (isHTML(inputValue)) {
    displayAlert("HTML tags are not allowed","danger");
   }
   else {
    let isUpdate = submit.dataset.id;
    if (isUpdate){
        editTodoByID(isUpdate, inputValue);
        submit.removeAttribute("data-id");
        submit.innerText = "Add";
        displayAlert("Task updated successfully","success");
    } else {
        addTodoItem(inputValue);
        displayAlert("Task added successfully","success");
    }
    input.value = "";

   }
});

// ========================
// ✅ Part 5: Add Todo to Array and Save
// ========================
function addTodoItem(todoTitle) {
    let todoItemObj = {
        id: Date.now(),
        title: todoTitle,
        completed: false
    };

    todosArray.push(todoItemObj);
    addTodoItemToHTML(todoItemObj);
    addTodosDataToLocalStorage(todosArray);
    updateCounter();
}


// ========================
// ✅ Part 6: Render Todo Item on Page
// ========================
function addTodoItemToHTML(todoItemObj) {
    const todoItem = document.createElement("div");
    todoItem.classList.add("todo-item");
    if (todoItemObj.completed) {
        todoItem.classList.add("completed");
    }

    todoItem.setAttribute("data-id", todoItemObj.id);
    todoItem.innerHTML = `
        <input type="checkbox" ${todoItemObj.completed ? "checked" : ""}>
        <span class="todo-text">${todoItemObj.title}</span>
        <div class="btns">
            <button class="edit">Edit</button>
            <button class="delete">Delete</button>
        </div>
    `;

    todoListDiv.appendChild(todoItem);
}


// ========================
// ✅ Part 7: Toggle Completed Checkbox
// ========================
function toggleTodoStatusById(clickedCheckbox) {
    let todoItemElement = clickedCheckbox.closest(".todo-item");
    let todoId = Number(todoItemElement.dataset.id);
    toggleTodoStatusByIDandTodoItem(todoId, todoItemElement);
}

function toggleTodoStatusByIDandTodoItem(id, todoItemElement) {
    todosArray = todosArray.map(todo => {
        if (todo.id === id) {
            todo.completed = !todo.completed;
            if (todo.completed) {
                todoItemElement.classList.add("completed");
            } else {
                todoItemElement.classList.remove("completed");
            }
        }
        return todo;
    });

    addTodosDataToLocalStorage(todosArray);
    updateCounter();
}

// ========================
// ✅ Part 8: Save Todos to Local Storage
// ========================
function addTodosDataToLocalStorage(todosArray) {
    localStorage.setItem("todos", JSON.stringify(todosArray));
}



// ========================
// ✅ Part 9: Get Todos from Local Storage
// ========================
function getTodosDataFromLocalStorage() {
    let todos = localStorage.getItem("todos");

    if (todos) {
        todosArray = JSON.parse(todos);
    } else {
        todosArray = [];
    }

    renderTodoList(todosArray);
    updateCounter();
}

function renderTodoList(items, emptyMessage = "No tasks yet. Add a task to get started.") {
    todoListDiv.innerHTML = "";
    if (items.length === 0) {
        todoListDiv.innerHTML = `
            <div class="empty-state">
                <p>${emptyMessage}</p>
            </div>
        `;
        return;
    }
    items.forEach(todoItemObj => addTodoItemToHTML(todoItemObj));
}

// ========================
// ✅ Part 10: Delete Todo
// ========================
function deleteTodoByID(todoId) {
    todosArray = todosArray.filter(todo => todo.id !== todoId);
    addTodosDataToLocalStorage(todosArray);
    getTodosDataFromLocalStorage();
}


// ========================
// ✅ Part 11: Edit Todo
// ========================
function editTodoByID(id, text) {
    todosArray = todosArray.map(todo => {
        if (todo.id == id) {
            todo.title = text;
        }
        return todo;
    });

    addTodosDataToLocalStorage(todosArray);
    getTodosDataFromLocalStorage();
}

// ========================
// ✅ Part 12: Filter Tabs (All, Pending, Completed)
// ========================
controls.addEventListener("click", (event) => {
    const target = event.target;
    const id = target.id;

    if (!target.closest(".filters") || !id) return;

    document.querySelectorAll(".filters span").forEach(btn => btn.classList.remove("active"));
    target.classList.add("active");

    if (id === "all") {
        showAllTodos();
    } else if (id === "pending") {
        showPendingTodos();
    } else if (id === "completed") {
        showCompletedTodos();
    }
});

function showAllTodos() {
    renderTodoList(todosArray, "No tasks yet. Add a task to get started.");
}

function showPendingTodos() {
    renderTodoList(todosArray.filter(todo => !todo.completed), "No pending tasks.");
}

function showCompletedTodos() {
    renderTodoList(todosArray.filter(todo => todo.completed), "No completed tasks yet.");
}


// ========================
// ✅ Part 13: Listen for Edit/Delete/Check Actions
// ========================
todoListDiv.addEventListener("click", (event) => {
    const target = event.target;
    const parent = target.closest(".todo-item");

    if (!parent) return;

    const id = Number(parent.dataset.id);

    // Handle Delete Button Click
    if (target.classList.contains("delete")) {
        deleteTodoByID(id);
        displayAlert("Task deleted", "danger");
    }
    // Handle Edit Button Click
    else if (target.classList.contains("edit")) {
        input.value = parent.querySelector(".todo-text").textContent;
        submit.innerText = "Update";
        submit.setAttribute("data-id", id);
    }
    // Handle Checkbox Click (Toggle Task Status)
    else if (target.type === "checkbox") {
        toggleTodoStatusById(target);
    }
});

clearAllBtn.addEventListener("click", () => {
    if (todosArray.length === 0) {
        displayAlert("No tasks to clear", "danger");
        return;
    }

    todosArray = [];
    addTodosDataToLocalStorage(todosArray);
    renderTodoList(todosArray);
    updateCounter();
    input.value = "";
    submit.removeAttribute("data-id");
    submit.innerText = "Add";
    displayAlert("All tasks cleared", "success");
});

// ========================
// ✅ Part 14: Display Temporary Alerts
// ========================
function displayAlert(message, type) {
    alert.textContent = message;
    alert.className = `alert alert-${type}`;
    alert.style.display = "block";
    setTimeout(() => {
        alert.style.display = "none";
    }, 2000);
}
// ========================
// ✅ Part 15: Prevent HTML Tags in Input
// ========================
function isHTML(str) {
    let doc = new DOMParser().parseFromString(str, "text/html");
    return Array.from(doc.body.childNodes).some(node => node.nodeType === 1);
}

// ========================
// ✅ Part 16: Update Task Counter
// ========================
function updateCounter() {
    let completed = todosArray.filter(todo => todo.completed).length;
    let pending = todosArray.length - completed;
    counter.textContent = `${pending} pending | ${completed} completed`;
}


// ========================
// ✅ Part 17: Allow Enter Key to Submit
// ========================
input.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        submit.click();
    }
});
