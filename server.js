const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const port = 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Data persistence
const DATA_FILE = path.join(__dirname, 'data', 'todos.json');

let todos = [];
let nextId = 1;

// Load todos from file
function loadTodos() {
    if (fs.existsSync(DATA_FILE)) {
        try {
            const data = fs.readFileSync(DATA_FILE, 'utf8');
            todos = JSON.parse(data);
            if (todos.length > 0) {
                nextId = Math.max(...todos.map(t => t.id)) + 1;
            }
        } catch (err) {
            console.error('Error reading data file:', err);
            todos = [];
        }
    }
}

// Save todos to file
function saveTodos() {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2));
    } catch (err) {
        console.error('Error writing data file:', err);
    }
}

// Initialize data
loadTodos();

// GET /api/todos - Get all todos
app.get('/api/todos', (req, res) => {
    res.json(todos);
});

// POST /api/todos - Create a new todo
app.post('/api/todos', (req, res) => {
    const { text, duration } = req.body;
    if (!text) {
        return res.status(400).json({ error: 'Text is required' });
    }

    const createdAt = Date.now();
    let expectedAt = null;

    let durationMs = 0;
    if (duration) {
        const { days = 0, hours = 0, minutes = 0 } = duration;
        durationMs = (days * 24 * 60 * 60 * 1000) + (hours * 60 * 60 * 1000) + (minutes * 60 * 1000);
    }

    const newTodo = {
        id: nextId++,
        text,
        completed: false,
        subtasks: [],
        createdAt,
        expectedAt: null, // Will be set when started
        startedAt: null,
        durationMs,
        blocked: false,
        blockedAt: null,
        totalBlockedTime: 0,
        remarks: [],
        assignedTo: null
    };
    todos.push(newTodo);
    saveTodos();
    res.status(201).json(newTodo);
});

// PUT /api/todos/:id - Update a todo (toggle completion, blocked status, or start)
app.put('/api/todos/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const todo = todos.find(t => t.id === id);
    if (!todo) {
        return res.status(404).json({ error: 'Todo not found' });
    }

    const { blocked, start } = req.body;

    // Handle Start
    if (start) {
        if (!todo.startedAt) {
            todo.startedAt = Date.now();
            if (todo.durationMs > 0) {
                todo.expectedAt = todo.startedAt + todo.durationMs;
            }
        }
    }
    // Handle Block/Unblock
    else if (blocked !== undefined) {
        if (blocked) {
            // Blocking
            if (!todo.blocked && todo.startedAt) { // Can only block if started
                todo.blocked = true;
                todo.blockedAt = Date.now();
            }
        } else {
            // Unblocking
            if (todo.blocked) {
                todo.blocked = false;
                if (todo.blockedAt) {
                    const timeBlocked = Date.now() - todo.blockedAt;
                    todo.totalBlockedTime = (todo.totalBlockedTime || 0) + timeBlocked;
                    if (todo.expectedAt) {
                        todo.expectedAt += timeBlocked;
                    }
                }
                todo.blockedAt = null;
            }
        }
    } else {
        // Toggle Completion (default behavior if blocked/start not specified)
        todo.completed = !todo.completed;
    }

    saveTodos();
    res.json(todo);
});

// POST /api/todos/:id/remarks - Add a remark to a todo
app.post('/api/todos/:id/remarks', (req, res) => {
    const id = parseInt(req.params.id);
    const todo = todos.find(t => t.id === id);
    if (!todo) {
        return res.status(404).json({ error: 'Todo not found' });
    }
    const { text } = req.body;
    if (!text) {
        return res.status(400).json({ error: 'Text is required' });
    }
    const remark = {
        id: Date.now(),
        text,
        createdAt: Date.now()
    };
    todo.remarks.push(remark);
    saveTodos();
    res.status(201).json(remark);
});

// PUT /api/todos/:id/assign - Assign a todo
app.put('/api/todos/:id/assign', (req, res) => {
    const id = parseInt(req.params.id);
    const todo = todos.find(t => t.id === id);
    if (!todo) {
        return res.status(404).json({ error: 'Todo not found' });
    }
    const { name, email } = req.body;
    if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
    }
    todo.assignedTo = { name, email };
    saveTodos();
    res.json(todo.assignedTo);
});

// DELETE /api/todos/:id - Delete a todo
app.delete('/api/todos/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = todos.findIndex(t => t.id === id);
    if (index === -1) {
        return res.status(404).json({ error: 'Todo not found' });
    }
    todos.splice(index, 1);
    saveTodos();
    res.status(204).send();
});

// DELETE /api/todos - Reset all todos
app.delete('/api/todos', (req, res) => {
    todos = [];
    nextId = 1;
    saveTodos();
    res.status(204).send();
});

// POST /api/todos/:id/subtasks - Add a subtask
app.post('/api/todos/:id/subtasks', (req, res) => {
    const id = parseInt(req.params.id);
    const todo = todos.find(t => t.id === id);
    if (!todo) {
        return res.status(404).json({ error: 'Todo not found' });
    }
    const { text, duration } = req.body;
    if (!text) {
        return res.status(400).json({ error: 'Text is required' });
    }

    const createdAt = Date.now();
    let durationMs = 0;
    if (duration) {
        const { days = 0, hours = 0, minutes = 0 } = duration;
        durationMs = (days * 24 * 60 * 60 * 1000) + (hours * 60 * 60 * 1000) + (minutes * 60 * 1000);
    }

    const newSubtask = {
        id: Date.now(), // Simple ID generation for subtasks
        text,
        completed: false,
        blocked: false,
        createdAt,
        expectedAt: null, // Will be set when started
        startedAt: null,
        durationMs,
        blockedAt: null,
        totalBlockedTime: 0,
        remarks: [],
        assignedTo: null
    };
    todo.subtasks.push(newSubtask);
    saveTodos();
    res.status(201).json(newSubtask);
});

// PUT /api/todos/:id/subtasks/:subtaskId - Toggle subtask completion, blocked status, or start
app.put('/api/todos/:id/subtasks/:subtaskId', (req, res) => {
    const id = parseInt(req.params.id);
    const subtaskId = parseInt(req.params.subtaskId);
    const todo = todos.find(t => t.id === id);
    if (!todo) {
        return res.status(404).json({ error: 'Todo not found' });
    }
    const subtask = todo.subtasks.find(st => st.id === subtaskId);
    if (!subtask) {
        return res.status(404).json({ error: 'Subtask not found' });
    }

    const { blocked, start } = req.body;

    // Handle Start
    if (start) {
        if (!subtask.startedAt) {
            subtask.startedAt = Date.now();
            if (subtask.durationMs > 0) {
                subtask.expectedAt = subtask.startedAt + subtask.durationMs;
            }
        }
    }
    // Handle Block/Unblock
    else if (blocked !== undefined) {
        if (blocked) {
            // Blocking
            if (!subtask.blocked && subtask.startedAt) {
                subtask.blocked = true;
                subtask.blockedAt = Date.now();
            }
        } else {
            // Unblocking
            if (subtask.blocked) {
                subtask.blocked = false;
                if (subtask.blockedAt) {
                    const timeBlocked = Date.now() - subtask.blockedAt;
                    subtask.totalBlockedTime = (subtask.totalBlockedTime || 0) + timeBlocked;
                    if (subtask.expectedAt) {
                        subtask.expectedAt += timeBlocked;
                    }
                }
                subtask.blockedAt = null;
            }
        }
    } else {
        // Toggle Completion
        subtask.completed = !subtask.completed;
    }

    saveTodos();
    res.json(subtask);
});

// POST /api/todos/:id/subtasks/:subtaskId/remarks - Add a remark to a subtask
app.post('/api/todos/:id/subtasks/:subtaskId/remarks', (req, res) => {
    const id = parseInt(req.params.id);
    const subtaskId = parseInt(req.params.subtaskId);
    const todo = todos.find(t => t.id === id);
    if (!todo) {
        return res.status(404).json({ error: 'Todo not found' });
    }
    const subtask = todo.subtasks.find(st => st.id === subtaskId);
    if (!subtask) {
        return res.status(404).json({ error: 'Subtask not found' });
    }
    const { text } = req.body;
    if (!text) {
        return res.status(400).json({ error: 'Text is required' });
    }
    const remark = {
        id: Date.now(),
        text,
        createdAt: Date.now()
    };
    subtask.remarks.push(remark);
    saveTodos();
    res.status(201).json(remark);
});

// PUT /api/todos/:id/subtasks/:subtaskId/assign - Assign a subtask
app.put('/api/todos/:id/subtasks/:subtaskId/assign', (req, res) => {
    const id = parseInt(req.params.id);
    const subtaskId = parseInt(req.params.subtaskId);
    const todo = todos.find(t => t.id === id);
    if (!todo) {
        return res.status(404).json({ error: 'Todo not found' });
    }
    const subtask = todo.subtasks.find(st => st.id === subtaskId);
    if (!subtask) {
        return res.status(404).json({ error: 'Subtask not found' });
    }
    const { name, email } = req.body;
    if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
    }
    subtask.assignedTo = { name, email };
    saveTodos();
    res.json(subtask.assignedTo);
});


// DELETE /api/todos/:id/subtasks/:subtaskId - Delete a subtask
app.delete('/api/todos/:id/subtasks/:subtaskId', (req, res) => {
    const id = parseInt(req.params.id);
    const subtaskId = parseInt(req.params.subtaskId);
    const todo = todos.find(t => t.id === id);
    if (!todo) {
        return res.status(404).json({ error: 'Todo not found' });
    }
    const index = todo.subtasks.findIndex(st => st.id === subtaskId);
    if (index === -1) {
        return res.status(404).json({ error: 'Subtask not found' });
    }
    todo.subtasks.splice(index, 1);
    saveTodos();
    res.status(204).send();
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
