# CountDown App - Advanced Todo & Countdown App

A powerful, feature-rich task management application built with Node.js and Vanilla JavaScript. This project combines a sophisticated Todo List with time-tracking capabilities and a dedicated, standalone Countdown Timer application.

## 🚀 Features

### ✅ Todo List Application
*   **Task & Subtask Management**: Create tasks and break them down into manageable subtasks.
*   **Time Tracking**:
    *   Set expected durations (Days, Hours, Minutes).
    *   **Manual Start**: Tasks start in a "Pending" state and must be manually started.
    *   **Real-time Stats**: Track "Spent", "Blocked", and "Left" time dynamically.
*   **Workflow Control**:
    *   **Pause/Block**: Block tasks when you're stuck, tracking the duration of interruptions.
    *   **Completion**: Mark tasks as done to stop the timer.
*   **Collaboration & Notes**:
    *   **Remarks**: Add timestamped notes or remarks to any task or subtask.
    *   **Assignments**: Assign tasks to specific team members (Name & Email).
*   **Data Persistence**: All task data is saved locally to `data/todos.json`, ensuring your work is safe even after a server restart.
*   **Global Actions**: "Delete All" button to reset the workspace.

### ⏳ Countdown App
*   **Multiple Timers**: Run multiple independent countdown timers simultaneously.
*   **Granular Control**: Set time in Days, Hours, Minutes, and Seconds.
*   **Interactive UI**:
    *   **Drag & Drop**: Reorder timers by dragging them.
    *   **Quick Add**: "+" buttons to instantly add time to running timers.
    *   **Pause/Resume**: Control each timer individually.
*   **Persistence**: Timers are saved to the browser's `localStorage`, so they survive page reloads.

### 🎨 UI/UX Design
*   **Premium Dark Mode**: Sleek, modern interface with deep blue/slate color palette.
*   **Visual Effects**: Radial gradient backgrounds, smooth transitions, and hover effects.
*   **Responsive**: Optimized layouts for various screen sizes using CSS Grid and Flexbox.

## 🛠️ Tech Stack
*   **Backend**: Node.js, Express.js
*   **Frontend**: HTML5, CSS3 (Custom Properties, Flexbox, Grid), Vanilla JavaScript
*   **Storage**:
    *   **Server-side**: JSON file storage (`data/todos.json`) for Todos.
    *   **Client-side**: `localStorage` for Countdowns.

## 📦 Installation

1.  **Clone the repository** (or download the source code).
2.  **Navigate to the project directory**:
3.  **Install dependencies**:
    ```bash
    npm install
    ```
    *This will install all necessary node modules listed in `package.json`.*

## ▶️ Usage

1.  **Start the server**:
    ```bash
    npm start
    ```
2.  **Open the application**:
    *   Go to [http://localhost:3000](http://localhost:3000) in your browser.
3.  **Navigate**:
    *   Use the "Countdown App" link in the header to switch to the timer view.

## 📂 Project Structure

*   `server.js`: Main Express server handling API endpoints and data persistence.
*   `public/`: Static assets.
    *   `index.html`: Main Todo App interface.
    *   `app.js`: Frontend logic for the Todo App.
    *   `countdown.html`: Countdown App interface.
    *   `countdown.js`: Frontend logic for the Countdown App.
    *   `style.css`: Shared global styles and specific component styles.
*   `data/`: Directory for storing persistent JSON data.

---
*Built by Archit Jain*
