// Task Manager Pro - JavaScript

// Initialize tasks from localStorage
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let editingTaskId = null;

// DOM Elements
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const taskModal = document.getElementById('taskModal');
const taskForm = document.getElementById('taskForm');
const addTaskBtn = document.getElementById('addTaskBtn');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const priorityFilter = document.getElementById('priorityFilter');
const statusFilter = document.getElementById('statusFilter');
const clearFilters = document.getElementById('clearFilters');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    renderTasks();
    updateStats();
});

// Render tasks
function renderTasks() {
    const filteredTasks = getFilteredTasks();
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    // Sort tasks: incomplete first, then by priority and due date
    filteredTasks.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed - b.completed;
        
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        
        if (a.dueDate && b.dueDate) {
            return new Date(a.dueDate) - new Date(b.dueDate);
        }
        return a.dueDate ? -1 : 1;
    });
    
    taskList.innerHTML = filteredTasks.map(task => createTaskCard(task)).join('');
    
    // Add event listeners to task elements
    document.querySelectorAll('.task-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => toggleTaskComplete(e.target.dataset.id));
    });
    
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => editTask(btn.dataset.id));
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => deleteTask(btn.dataset.id));
    });
}

// Get filtered tasks
function getFilteredTasks() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = categoryFilter.value;
    const priority = priorityFilter.value;
    const status = statusFilter.value;
    
    return tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchTerm) ||
                             task.description.toLowerCase().includes(searchTerm);
        const matchesCategory = category === 'all' || task.category === category;
        const matchesPriority = priority === 'all' || task.priority === priority;
        const matchesStatus = status === 'all' || 
                             (status === 'completed' && task.completed) ||
                             (status === 'pending' && !task.completed);
        
        return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
    });
}

// Create task card HTML
function createTaskCard(task) {
    const categoryIcons = {
        work: 'fa-briefcase',
        personal: 'fa-user',
        shopping: 'fa-shopping-cart',
        health: 'fa-heartbeat',
        other: 'fa-folder'
    };
    
    const priorityIcons = {
        high: 'fa-exclamation-circle',
        medium: 'fa-minus-circle',
        low: 'fa-arrow-down'
    };
    
    const dueDateClass = getDueDateClass(task.dueDate, task.completed);
    
    return `
        <div class="task-card ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <div class="task-header">
                <input type="checkbox" class="task-checkbox" data-id="${task.id}" 
                       ${task.completed ? 'checked' : ''} aria-label="Mark task as complete">
                <span class="task-title">${escapeHtml(task.title)}</span>
            </div>
            ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
            <div class="task-meta">
                <span class="task-category ${task.category}">
                    <i class="fas ${categoryIcons[task.category]}"></i>
                    ${capitalizeFirst(task.category)}
                </span>
                <span class="task-priority ${task.priority}">
                    <i class="fas ${priorityIcons[task.priority]}"></i>
                    ${capitalizeFirst(task.priority)}
                </span>
                ${task.dueDate ? `
                    <span class="task-due-date ${dueDateClass}">
                        <i class="fas fa-calendar-alt"></i>
                        ${formatDate(task.dueDate)}
                    </span>
                ` : ''}
            </div>
            <div class="task-actions">
                <button class="edit-btn" data-id="${task.id}" aria-label="Edit task">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="delete-btn" data-id="${task.id}" aria-label="Delete task">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `;
}

// Get due date class
function getDueDateClass(dueDate, completed) {
    if (!dueDate || completed) return '';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'overdue';
    if (diffDays === 0) return 'today';
    return '';
}

// Format date
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Capitalize first letter
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Toggle task complete
function toggleTaskComplete(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Add new task
function addTask(taskData) {
    const newTask = {
        id: Date.now().toString(),
        title: taskData.title,
        description: taskData.description,
        category: taskData.category,
        priority: taskData.priority,
        dueDate: taskData.dueDate,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    updateStats();
}

// Edit task
function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        editingTaskId = taskId;
        document.getElementById('modalTitle').textContent = 'Edit Task';
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description;
        document.getElementById('taskCategory').value = task.category;
        document.getElementById('taskPriority').value = task.priority;
        document.getElementById('taskDueDate').value = task.dueDate;
        document.getElementById('saveTaskBtn').textContent = 'Update Task';
        openModal();
    }
}

// Update task
function updateTask(taskData) {
    const taskIndex = tasks.findIndex(t => t.id === editingTaskId);
    if (taskIndex !== -1) {
        tasks[taskIndex] = {
            ...tasks[taskIndex],
            title: taskData.title,
            description: taskData.description,
            category: taskData.category,
            priority: taskData.priority,
            dueDate: taskData.dueDate
        };
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Delete task
function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = pending;
}

// Modal functions
function openModal() {
    taskModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModalFunc() {
    taskModal.classList.remove('active');
    document.body.style.overflow = 'auto';
    resetForm();
}

function resetForm() {
    taskForm.reset();
    editingTaskId = null;
    document.getElementById('modalTitle').textContent = 'Add New Task';
    document.getElementById('saveTaskBtn').textContent = 'Save Task';
}

// Event Listeners
addTaskBtn.addEventListener('click', openModal);
closeModal.addEventListener('click', closeModalFunc);
cancelBtn.addEventListener('click', closeModalFunc);

taskModal.addEventListener('click', (e) => {
    if (e.target === taskModal) closeModalFunc();
});

taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const taskData = {
        title: document.getElementById('taskTitle').value.trim(),
        description: document.getElementById('taskDescription').value.trim(),
        category: document.getElementById('taskCategory').value,
        priority: document.getElementById('taskPriority').value,
        dueDate: document.getElementById('taskDueDate').value
    };
    
    if (!taskData.title) {
        alert('Please enter a task title');
        return;
    }
    
    if (editingTaskId) {
        updateTask(taskData);
    } else {
        addTask(taskData);
    }
    
    closeModalFunc();
});

// Filter event listeners
searchInput.addEventListener('input', renderTasks);
categoryFilter.addEventListener('change', renderTasks);
priorityFilter.addEventListener('change', renderTasks);
statusFilter.addEventListener('change', renderTasks);

clearFilters.addEventListener('click', () => {
    searchInput.value = '';
    categoryFilter.value = 'all';
    priorityFilter.value = 'all';
    statusFilter.value = 'all';
    renderTasks();
});

// Keyboard accessibility
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && taskModal.classList.contains('active')) {
        closeModalFunc();
    }
});
