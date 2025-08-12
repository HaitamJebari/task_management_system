class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentEditId = null;
        this.init();
    }

    init() {
        this.updateDashboard();
        this.renderTasks();
        this.setupEventListeners();
        showSection(null , 'dashboard'); // FIX: call global function, not this.showSection
    }

    setupEventListeners() {
        // Search functionality
        document.getElementById('searchTasks').addEventListener('input', (e) => {
            this.searchTasks(e.target.value);
        });

        // Form submission
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveTask();
        });

        // Modal events
        document.getElementById('taskModal').addEventListener('hidden.bs.modal', () => {
            this.resetForm();
        });
    }

    loadTasks() {
        const stored = localStorage.getItem('tasks');
        return stored ? JSON.parse(stored) : [];
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    saveTask() {
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDescription').value.trim();
        const priority = document.getElementById('taskPriority').value;
        const dueDate = document.getElementById('taskDueDate').value;
        const category = document.getElementById('taskCategory').value;
        const taskId = document.getElementById('taskId').value;

        if (!title) {
            this.showAlert('Please enter a task title', 'danger');
            return;
        }

        const task = {
            id: taskId || this.generateId(),
            title,
            description,
            priority,
            dueDate,
            category,
            completed: false,
            createdAt: taskId ? this.tasks.find(t => t.id === taskId).createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (taskId) {
            const index = this.tasks.findIndex(t => t.id === taskId);
            if (index !== -1) {
                task.completed = this.tasks[index].completed;
                this.tasks[index] = task;
            }
        } else {
            this.tasks.unshift(task);
        }

        this.saveTasks();
        this.updateDashboard();
        this.renderTasks();
        
        bootstrap.Modal.getInstance(document.getElementById('taskModal')).hide();
        this.showAlert(taskId ? 'Task updated successfully!' : 'Task created successfully!', 'success');
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        document.getElementById('taskId').value = task.id;
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description;
        document.getElementById('taskPriority').value = task.priority;
        document.getElementById('taskDueDate').value = task.dueDate;
        document.getElementById('taskCategory').value = task.category;
        document.getElementById('taskModalTitle').textContent = 'Edit Task';

        new bootstrap.Modal(document.getElementById('taskModal')).show();
    }

    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveTasks();
            this.updateDashboard();
            this.renderTasks();
            this.showAlert('Task deleted successfully!', 'success');
        }
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            task.updatedAt = new Date().toISOString();
            this.saveTasks();
            this.updateDashboard();
            this.renderTasks();

            const taskElement = document.querySelector(`[data-task-id="${id}"]`);
            if (taskElement) {
                taskElement.classList.add('task-complete-animation');
                setTimeout(() => taskElement.classList.remove('task-complete-animation'), 300);
            }
        }
    }

    updateDashboard() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const overdue = this.tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < new Date()).length;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('pendingTasks').textContent = pending;
        document.getElementById('overdueTasks').textContent = overdue;

        const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
        document.getElementById('progressBar').style.width = `${progress}%`;
        document.getElementById('progressBar').textContent = `${progress}%`;

        this.renderRecentTasks();
    }

    renderRecentTasks() {
        const recentTasks = this.tasks.slice(0, 5);
        const container = document.getElementById('recentTasks');

        if (recentTasks.length === 0) {
            container.innerHTML = '<p class="text-muted">No tasks yet. Create your first task!</p>';
            return;
        }

        container.innerHTML = recentTasks.map(task => `
            <div class="d-flex justify-content-between align-items-center py-2 border-bottom">
                <div>
                    <div class="fw-bold ${task.completed ? 'text-decoration-line-through text-muted' : ''}">${task.title}</div>
                    <small class="text-muted">${this.formatDate(task.createdAt)}</small>
                </div>
                <span class="badge priority-${task.priority}">${task.priority}</span>
            </div>
        `).join('');
    }

renderTasks(filter = 'all') {
    let tasksToRender = this.tasks;

    if (filter === 'completed') {
        tasksToRender = this.tasks.filter(t => t.completed);
    }
    if (filter === 'pending') {
        tasksToRender = this.tasks.filter(t => !t.completed);
    }

    const containers = {
        all: 'tasksList',
        completed: 'completedTasksList',
        pending: 'pendingTasksList'
    };

    const container = document.getElementById(containers[filter]);
    if (!container) return;

    if (tasksToRender.length === 0) {
        const messages = {
            all: 'No tasks found.',
            completed: 'No completed tasks yet.',
            pending: 'No pending tasks.'
        };
        container.innerHTML = `<p class="text-muted">${messages[filter]}</p>`;
        return;
    }

    container.innerHTML = tasksToRender.map(task => this.renderTaskItem(task)).join('');
    this.attachTaskEvents();
}



    renderTaskItem(task) {
        const isOverdue = !task.completed && task.dueDate && new Date(task.dueDate) < new Date();
        const dueDateFormatted = task.dueDate ? this.formatDate(task.dueDate) : 'No due date';

        return `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-title">${task.title}</div>
                ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
                <div class="task-meta">
                    <div class="task-badges">
                        <span class="badge priority-${task.priority}">${task.priority}</span>
                        <span class="badge category-${task.category}">${task.category}</span>
                        ${isOverdue ? '<span class="badge bg-danger">Overdue</span>' : ''}
                        ${task.dueDate ? `<span class="badge bg-info">${dueDateFormatted}</span>` : ''}
                    </div>
                    <div class="task-actions">
                        <button class="btn btn-sm ${task.completed ? 'btn-warning toggle-task' : 'btn-success toggle-task'}" data-id="${task.id}">
                            <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                        </button>
                        <button class="btn btn-sm btn-primary edit-task" data-id="${task.id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger delete-task" data-id="${task.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    attachTaskEvents() {
        document.querySelectorAll('.toggle-task').forEach(btn => {
            btn.addEventListener('click', () => this.toggleTask(btn.dataset.id));
        });
        document.querySelectorAll('.edit-task').forEach(btn => {
            btn.addEventListener('click', () => this.editTask(btn.dataset.id));
        });
        document.querySelectorAll('.delete-task').forEach(btn => {
            btn.addEventListener('click', () => this.deleteTask(btn.dataset.id));
        });
    }

    searchTasks(query) {
        if (!query.trim()) {
            this.renderTasks();
            return;
        }

        const filtered = this.tasks.filter(task =>
            task.title.toLowerCase().includes(query.toLowerCase()) ||
            task.description.toLowerCase().includes(query.toLowerCase()) ||
            task.category.toLowerCase().includes(query.toLowerCase())
        );

        const container = document.getElementById('tasksList');
        if (filtered.length === 0) {
            container.innerHTML = '<p class="text-muted">No tasks match your search.</p>';
            return;
        }

        container.innerHTML = filtered.map(task => this.renderTaskItem(task)).join('');
        this.attachTaskEvents();
    }

    resetForm() {
        document.getElementById('taskForm').reset();
        document.getElementById('taskId').value = '';
        document.getElementById('taskModalTitle').textContent = 'Add New Task';
        document.getElementById('taskPriority').value = 'medium';
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    showAlert(message, type = 'info') {
        const existingAlert = document.querySelector('.alert');
        if (existingAlert) existingAlert.remove();

        const alert = document.createElement('div');
        alert.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
        alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        alert.innerHTML = `${message}<button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;

        document.body.appendChild(alert);
        setTimeout(() => alert.remove(), 3000);
    }
}

// Navigation
function showSection(event, sectionId) {
    if (event) event.preventDefault();

    document.querySelectorAll('.content-section').forEach(section => section.style.display = 'none');
    document.getElementById(sectionId).style.display = 'block';

    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    if (event && event.target) {
        event.target.classList.add('active');
    }

    if (sectionId === 'tasks') taskManager.renderTasks('all');
    if (sectionId === 'completed') taskManager.renderTasks('completed');
    if (sectionId === 'pending') taskManager.renderTasks('pending');
}


let taskManager;
document.addEventListener('DOMContentLoaded', () => {
    taskManager = new TaskManager();
    if (taskManager.tasks.length === 0) {
        taskManager.tasks = [
            { id: 'sample1', title: 'Complete project documentation', description: 'Write docs', priority: 'high', dueDate: '2025-08-15', category: 'work', completed: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
            { id: 'sample2', title: 'Buy groceries', description: 'Milk, bread', priority: 'medium', dueDate: '2025-08-12', category: 'shopping', completed: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
        ];
        taskManager.saveTasks();
        taskManager.updateDashboard();
        taskManager.renderTasks();
    }
});
