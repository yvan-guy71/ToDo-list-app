// Sélection des éléments du DOM
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const tasksList = document.getElementById('tasks-list');
const tasksCount = document.getElementById('tasks-count');
const clearCompleted = document.getElementById('clear-completed');
const filterButtons = document.querySelectorAll('.filter-btn');

// État de l'application
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// Fonctions utilitaires
const saveTasks = () => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
};

const updateTasksCount = () => {
    const remainingTasks = tasks.filter(task => !task.completed).length;
    tasksCount.textContent = `${remainingTasks} tâche${remainingTasks !== 1 ? 's' : ''} restante${remainingTasks !== 1 ? 's' : ''}`;
};

const createTaskElement = (task) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.dataset.id = task.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;

    const taskText = document.createElement('span');
    taskText.className = 'task-text';
    taskText.textContent = task.text;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-task';
    deleteBtn.innerHTML = '×';

    li.appendChild(checkbox);
    li.appendChild(taskText);
    li.appendChild(deleteBtn);

    return li;
};

const renderTasks = () => {
    tasksList.innerHTML = '';
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    filteredTasks.forEach(task => {
        tasksList.appendChild(createTaskElement(task));
    });

    updateTasksCount();
};

// Gestionnaires d'événements
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (text) {
        const newTask = {
            id: Date.now().toString(),
            text,
            completed: false
        };
        tasks.push(newTask);
        saveTasks();
        renderTasks();
        taskInput.value = '';

        // Animation d'ajout
        const taskElement = tasksList.lastElementChild;
        taskElement.style.opacity = '0';
        setTimeout(() => {
            taskElement.style.transition = 'opacity 0.3s ease';
            taskElement.style.opacity = '1';
        }, 10);
    }
});

tasksList.addEventListener('click', (e) => {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;

    const taskId = taskItem.dataset.id;
    const task = tasks.find(t => t.id === taskId);

    if (e.target.classList.contains('task-checkbox')) {
        task.completed = e.target.checked;
        taskItem.classList.toggle('completed');
        saveTasks();
        updateTasksCount();
    } else if (e.target.classList.contains('delete-task')) {
        taskItem.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
        taskItem.style.transform = 'translateX(-100%)';
        taskItem.style.opacity = '0';

        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== taskId);
            saveTasks();
            renderTasks();
        }, 300);
    }
});

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        currentFilter = button.dataset.filter;
        renderTasks();
    });
});

clearCompleted.addEventListener('click', () => {
    const completedTasks = document.querySelectorAll('.task-item.completed');
    completedTasks.forEach(taskItem => {
        taskItem.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
        taskItem.style.transform = 'translateX(-100%)';
        taskItem.style.opacity = '0';
    });

    setTimeout(() => {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    }, 300);
});

// Initialisation
renderTasks();