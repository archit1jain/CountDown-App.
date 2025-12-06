const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const resetBtn = document.getElementById('reset-btn');
const daysInput = document.getElementById('days-input');
const hoursInput = document.getElementById('hours-input');
const minutesInput = document.getElementById('minutes-input');

// Fetch and render todos on load
document.addEventListener('DOMContentLoaded', () => {
    fetchTodos();
    setInterval(updateCountdowns, 1000);
});

// Add todo on button click or enter key
addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo();
});

// Reset all todos
resetBtn.addEventListener('click', resetTodos);

async function fetchTodos() {
    try {
        const response = await fetch('/api/todos');
        const todos = await response.json();
        renderTodos(todos);
        updateCountdowns(); // Initial update
    } catch (error) {
        console.error('Error fetching todos:', error);
    }
}

function renderTodos(todos) {
    todoList.innerHTML = '';
    todos.forEach(todo => {
        const li = document.createElement('li');
        li.className = 'todo-item-container';

        const subtasksHtml = todo.subtasks && todo.subtasks.length > 0
            ? `<ul class="subtask-list">
                ${todo.subtasks.map(subtask => `
                    <li class="subtask-item ${subtask.completed ? 'completed' : ''}">
                        <div class="subtask-content" onclick="toggleSubtask(event, ${todo.id}, ${subtask.id})">
                            <div class="subtask-checkbox"></div>
                            <div class="subtask-text-container">
                                <span class="subtask-text">${escapeHtml(subtask.text)}</span>
                                ${subtask.assignedTo ? `<span class="assigned-badge" title="${subtask.assignedTo.email}">@${subtask.assignedTo.name}</span>` : ''}
                                ${renderCountdown(subtask)}
                            </div>
                        </div>
                        <div class="actions">
                            ${!subtask.startedAt ? `
                                <button class="start-btn" onclick="startSubtask(event, ${todo.id}, ${subtask.id})" title="Start Timer">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                                </button>
                            ` : `
                                <button class="block-btn ${subtask.blocked ? 'active' : ''}" onclick="toggleBlockSubtask(event, ${todo.id}, ${subtask.id}, ${subtask.blocked})" title="${subtask.blocked ? 'Unblock' : 'Block'}">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="10" y1="15" x2="10" y2="9"></line><line x1="14" y1="15" x2="14" y2="9"></line></svg>
                                </button>
                            `}
                            <button class="action-btn" onclick="showAssignSubtaskForm(event, ${todo.id}, ${subtask.id})" title="Assign Member">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                            </button>
                            <button class="action-btn" onclick="showRemarkSubtaskForm(event, ${todo.id}, ${subtask.id})" title="Add Remark">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                            </button>
                            <button class="delete-btn" onclick="deleteSubtask(event, ${todo.id}, ${subtask.id})">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        </div>
                    </li>
                    ${renderRemarks(subtask.remarks)}
                    <div id="assign-subtask-form-${todo.id}-${subtask.id}" class="hidden-form" style="display: none;">
                        <input type="text" placeholder="Name" class="assign-name">
                        <input type="email" placeholder="Email" class="assign-email">
                        <button onclick="assignSubtask(event, ${todo.id}, ${subtask.id})">Assign</button>
                    </div>
                    <div id="remark-subtask-form-${todo.id}-${subtask.id}" class="hidden-form" style="display: none;">
                        <input type="text" placeholder="Add a remark..." class="remark-input">
                        <button onclick="addSubtaskRemark(event, ${todo.id}, ${subtask.id})">Add</button>
                    </div>
                `).join('')}
               </ul>`
            : '<ul class="subtask-list"></ul>';

        li.innerHTML = `
            <div class="todo-item ${todo.completed ? 'completed' : ''}">
                <div class="todo-content" onclick="toggleTodo(${todo.id})">
                    <div class="checkbox"></div>
                    <div class="todo-text-container">
                        <span class="todo-text">${escapeHtml(todo.text)}</span>
                        ${todo.assignedTo ? `<span class="assigned-badge" title="${todo.assignedTo.email}">@${todo.assignedTo.name}</span>` : ''}
                        ${renderCountdown(todo)}
                    </div>
                </div>
                <div class="actions">
                    ${!todo.startedAt ? `
                        <button class="start-btn" onclick="startTodo(event, ${todo.id})" title="Start Timer">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                        </button>
                    ` : `
                        <button class="block-btn ${todo.blocked ? 'active' : ''}" onclick="toggleBlockTodo(event, ${todo.id}, ${todo.blocked})" title="${todo.blocked ? 'Unblock' : 'Block'}">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="10" y1="15" x2="10" y2="9"></line><line x1="14" y1="15" x2="14" y2="9"></line></svg>
                        </button>
                    `}
                    <button class="action-btn" onclick="showAssignTodoForm(event, ${todo.id})" title="Assign Member">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    </button>
                    <button class="action-btn" onclick="showRemarkTodoForm(event, ${todo.id})" title="Add Remark">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                    </button>
                    <button class="delete-btn" onclick="deleteTodo(event, ${todo.id})">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                </div>
            </div>
            ${renderRemarks(todo.remarks)}
            <div id="assign-todo-form-${todo.id}" class="hidden-form" style="display: none;">
                <input type="text" placeholder="Name" class="assign-name">
                <input type="email" placeholder="Email" class="assign-email">
                <button onclick="assignTodo(event, ${todo.id})">Assign</button>
            </div>
            <div id="remark-todo-form-${todo.id}" class="hidden-form" style="display: none;">
                <input type="text" placeholder="Add a remark..." class="remark-input">
                <button onclick="addTodoRemark(event, ${todo.id})">Add</button>
            </div>
            <div class="subtasks-container">
                ${subtasksHtml}
                <div class="add-subtask-form">
                    <div class="add-subtask-row">
                        <input type="text" class="add-subtask-input" placeholder="Add a subtask..." onkeypress="if(event.key === 'Enter') addSubtask(event, ${todo.id}, this)">
                        <button class="add-subtask-btn" onclick="addSubtaskBtn(event, ${todo.id})">+</button>
                    </div>
                    <div class="subtask-duration-inputs">
                        <input type="number" placeholder="d" min="0" class="sub-days">
                        <input type="number" placeholder="h" min="0" max="23" class="sub-hours">
                        <input type="number" placeholder="m" min="0" max="59" class="sub-minutes">
                    </div>
                </div>
            </div>
        `;
        todoList.appendChild(li);
    });
}

function renderRemarks(remarks) {
    if (!remarks || remarks.length === 0) return '';
    return `
        <ul class="remarks-list">
            ${remarks.map(remark => `
                <li class="remark-item">
                    <span class="remark-text">${escapeHtml(remark.text)}</span>
                    <span class="remark-time">${new Date(remark.createdAt).toLocaleString()}</span>
                </li>
            `).join('')}
        </ul>
    `;
}

function showAssignTodoForm(event, id) {
    event.stopPropagation();
    const form = document.getElementById(`assign-todo-form-${id}`);
    form.style.display = form.style.display === 'none' ? 'flex' : 'none';
}

function showRemarkTodoForm(event, id) {
    event.stopPropagation();
    const form = document.getElementById(`remark-todo-form-${id}`);
    form.style.display = form.style.display === 'none' ? 'flex' : 'none';
}

function showAssignSubtaskForm(event, todoId, subtaskId) {
    event.stopPropagation();
    const form = document.getElementById(`assign-subtask-form-${todoId}-${subtaskId}`);
    form.style.display = form.style.display === 'none' ? 'flex' : 'none';
}

function showRemarkSubtaskForm(event, todoId, subtaskId) {
    event.stopPropagation();
    const form = document.getElementById(`remark-subtask-form-${todoId}-${subtaskId}`);
    form.style.display = form.style.display === 'none' ? 'flex' : 'none';
}

async function assignTodo(event, id) {
    event.stopPropagation();
    const form = document.getElementById(`assign-todo-form-${id}`);
    const name = form.querySelector('.assign-name').value.trim();
    const email = form.querySelector('.assign-email').value.trim();

    if (!name || !email) return;

    try {
        const response = await fetch(`/api/todos/${id}/assign`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email })
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error assigning todo:', error);
    }
}

async function addTodoRemark(event, id) {
    event.stopPropagation();
    const form = document.getElementById(`remark-todo-form-${id}`);
    const text = form.querySelector('.remark-input').value.trim();

    if (!text) return;

    try {
        const response = await fetch(`/api/todos/${id}/remarks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error adding remark to todo:', error);
    }
}

async function assignSubtask(event, todoId, subtaskId) {
    event.stopPropagation();
    const form = document.getElementById(`assign-subtask-form-${todoId}-${subtaskId}`);
    const name = form.querySelector('.assign-name').value.trim();
    const email = form.querySelector('.assign-email').value.trim();

    if (!name || !email) return;

    try {
        const response = await fetch(`/api/todos/${todoId}/subtasks/${subtaskId}/assign`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email })
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error assigning subtask:', error);
    }
}

async function addSubtaskRemark(event, todoId, subtaskId) {
    event.stopPropagation();
    const form = document.getElementById(`remark-subtask-form-${todoId}-${subtaskId}`);
    const text = form.querySelector('.remark-input').value.trim();

    if (!text) return;

    try {
        const response = await fetch(`/api/todos/${todoId}/subtasks/${subtaskId}/remarks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error adding remark to subtask:', error);
    }
}

function renderCountdown(item) {
    if (!item.createdAt) return '';

    const dataAttrs = `
        data-created-at="${item.createdAt}"
        data-started-at="${item.startedAt || ''}"
        data-expected="${item.expectedAt || ''}"
        data-blocked-at="${item.blockedAt || ''}"
        data-total-blocked="${item.totalBlockedTime || 0}"
        data-completed="${item.completed}"
        data-blocked="${item.blocked}"
        data-duration-ms="${item.durationMs || 0}"
    `;

    return `<div class="countdown-stats" ${dataAttrs}></div>`;
}

function updateCountdowns() {
    const now = Date.now();
    const statsEls = document.querySelectorAll('.countdown-stats');

    statsEls.forEach(el => {
        const createdAt = parseInt(el.dataset.createdAt);
        const startedAt = parseInt(el.dataset.startedAt) || null;
        const expectedAt = parseInt(el.dataset.expected) || null;
        const blockedAt = parseInt(el.dataset.blockedAt) || null;
        const totalBlocked = parseInt(el.dataset.totalBlocked) || 0;
        const isCompleted = el.dataset.completed === 'true';
        const isBlocked = el.dataset.blocked === 'true';
        const durationMs = parseInt(el.dataset.durationMs) || 0;

        if (!startedAt) {
            if (durationMs > 0) {
                el.innerHTML = `<span class="stat-pending">Pending: ${formatDuration(durationMs)}</span>`;
            } else {
                el.innerHTML = '<span class="stat-pending">Pending Start</span>';
            }
            return;
        }

        let currentBlocked = 0;
        if (isBlocked && blockedAt) {
            currentBlocked = now - blockedAt;
        }

        const effectiveTotalBlocked = totalBlocked + currentBlocked;

        // Time Spent (Active) = (Now - StartedAt) - TotalBlocked
        let timeSpent = (now - startedAt) - effectiveTotalBlocked;
        if (timeSpent < 0) timeSpent = 0;

        let statsHtml = '';

        if (isCompleted) {
            statsHtml = '<span class="stat-done">Done</span>';
        } else {
            statsHtml += `<span class="stat-spent">Spent: ${formatDuration(timeSpent)}</span>`;

            if (effectiveTotalBlocked > 0) {
                statsHtml += ` <span class="stat-divider">|</span> <span class="stat-blocked">Blocked: ${formatDuration(effectiveTotalBlocked)}</span>`;
            }

            if (expectedAt) {
                const remaining = expectedAt - now;
                if (remaining <= 0) {
                    statsHtml += ` <span class="stat-divider">|</span> <span class="stat-expired">Expired</span>`;
                } else {
                    statsHtml += ` <span class="stat-divider">|</span> <span class="stat-remaining">Left: ${formatDuration(remaining)}</span>`;
                }
            }
        }

        el.innerHTML = statsHtml;
    });
}

function formatDuration(ms) {
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));
    const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);

    let timeString = '';
    if (days > 0) timeString += `${days}d `;
    if (hours > 0 || days > 0) timeString += `${hours}h `;
    if (minutes > 0 || hours > 0 || days > 0) timeString += `${minutes}m `;
    timeString += `${seconds}s`;

    return timeString.trim() || '0s';
}

async function addTodo() {
    const text = todoInput.value.trim();
    if (!text) return;

    const days = parseInt(daysInput.value) || 0;
    const hours = parseInt(hoursInput.value) || 0;
    const minutes = parseInt(minutesInput.value) || 0;

    const duration = (days > 0 || hours > 0 || minutes > 0)
        ? { days, hours, minutes }
        : null;

    try {
        const response = await fetch('/api/todos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, duration })
        });

        if (response.ok) {
            todoInput.value = '';
            daysInput.value = '';
            hoursInput.value = '';
            minutesInput.value = '';
            fetchTodos();
        }
    } catch (error) {
        console.error('Error adding todo:', error);
    }
}

async function startTodo(event, id) {
    event.stopPropagation();
    try {
        const response = await fetch(`/api/todos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ start: true })
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error starting todo:', error);
    }
}

async function toggleTodo(id) {
    try {
        const response = await fetch(`/api/todos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}) // Empty body for toggle completion
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error toggling todo:', error);
    }
}

async function toggleBlockTodo(event, id, currentBlockedStatus) {
    event.stopPropagation();
    try {
        const response = await fetch(`/api/todos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ blocked: !currentBlockedStatus })
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error toggling block todo:', error);
    }
}

async function deleteTodo(event, id) {
    event.stopPropagation();
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
        const response = await fetch(`/api/todos/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error deleting todo:', error);
    }
}

async function resetTodos() {
    if (!confirm('Are you sure you want to delete ALL tasks? This cannot be undone.')) return;

    try {
        const response = await fetch('/api/todos', {
            method: 'DELETE'
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error resetting todos:', error);
    }
}

async function addSubtask(event, todoId, inputElement) {
    const text = inputElement.value.trim();
    if (!text) return;

    const form = inputElement.closest('.add-subtask-form');
    const daysInput = form.querySelector('.sub-days');
    const hoursInput = form.querySelector('.sub-hours');
    const minutesInput = form.querySelector('.sub-minutes');

    const days = parseInt(daysInput.value) || 0;
    const hours = parseInt(hoursInput.value) || 0;
    const minutes = parseInt(minutesInput.value) || 0;

    const duration = (days > 0 || hours > 0 || minutes > 0)
        ? { days, hours, minutes }
        : null;

    try {
        const response = await fetch(`/api/todos/${todoId}/subtasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, duration })
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error adding subtask:', error);
    }
}

function addSubtaskBtn(event, todoId) {
    const row = event.target.closest('.add-subtask-row');
    const input = row.querySelector('.add-subtask-input');
    addSubtask(event, todoId, input);
}

async function startSubtask(event, todoId, subtaskId) {
    event.stopPropagation();
    try {
        const response = await fetch(`/api/todos/${todoId}/subtasks/${subtaskId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ start: true })
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error starting subtask:', error);
    }
}

async function toggleSubtask(event, todoId, subtaskId) {
    event.stopPropagation();
    try {
        const response = await fetch(`/api/todos/${todoId}/subtasks/${subtaskId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}) // Empty body for toggle completion
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error toggling subtask:', error);
    }
}

async function toggleBlockSubtask(event, todoId, subtaskId, currentBlockedStatus) {
    event.stopPropagation();
    try {
        const response = await fetch(`/api/todos/${todoId}/subtasks/${subtaskId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ blocked: !currentBlockedStatus })
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error toggling block subtask:', error);
    }
}

async function deleteSubtask(event, todoId, subtaskId) {
    event.stopPropagation();
    if (!confirm('Delete this subtask?')) return;

    try {
        const response = await fetch(`/api/todos/${todoId}/subtasks/${subtaskId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (error) {
        console.error('Error deleting subtask:', error);
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Expose functions to global scope
window.toggleTodo = toggleTodo;
window.startTodo = startTodo;
window.toggleBlockTodo = toggleBlockTodo;
window.deleteTodo = deleteTodo;
window.addSubtask = addSubtask;
window.addSubtaskBtn = addSubtaskBtn;
window.toggleSubtask = toggleSubtask;
window.startSubtask = startSubtask;
window.toggleBlockSubtask = toggleBlockSubtask;
window.deleteSubtask = deleteSubtask;
