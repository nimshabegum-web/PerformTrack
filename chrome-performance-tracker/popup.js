// To discover available models for your API key, use the ListModels endpoint:
// fetch('https://generativelanguage.googleapis.com/v1/models?key=YOUR_GEMINI_API_KEY')
// .then(r => r.json()).then(console.log)
// This will show you which models and methods are supported for your account.
const tasksDiv = document.getElementById('tasks');
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTask');
const analyzeBtn = document.getElementById('analyze');
const suggestionDiv = document.getElementById('suggestion');


function renderTasks(tasks) {
  tasksDiv.innerHTML = '';
  tasks.forEach((task, idx) => {
    const div = document.createElement('div');
    div.className = 'task';
    div.textContent = `${idx + 1}. ${task} `;
    // Add delete button
    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.style.marginLeft = '8px';
    delBtn.onclick = () => {
      const tasks = getTasks();
      tasks.splice(idx, 1);
      saveTasks(tasks);
      renderTasks(tasks);
    };
    div.appendChild(delBtn);
    tasksDiv.appendChild(div);
  });
}

function getTasks() {
  return JSON.parse(localStorage.getItem('tasks') || '[]');
}

function saveTasks(tasks) {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

addTaskBtn.onclick = () => {
  const val = taskInput.value.trim();
  if (val) {
    const tasks = getTasks();
    tasks.push(val);
    saveTasks(tasks);
    renderTasks(tasks);
    taskInput.value = '';
  }
};

analyzeBtn.onclick = async () => {
  const tasks = getTasks();
  if (tasks.length === 0) {
    suggestionDiv.textContent = 'Add some tasks to analyze.';
    return;
  }
  suggestionDiv.textContent = 'Analyzing...';
    try {
  const response = await fetch('https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=AIzaSyBxtWYSy9RXpCc3RAMfUM2acSmA6LwoaWM', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Analyze my productivity based on these tasks: ${tasks.join(', ')}` }] }]
        })
      });
      const data = await response.json();
      // Try to show the suggestion, else show the full response
      if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        suggestionDiv.textContent = data.candidates[0].content.parts[0].text;
      } else {
        suggestionDiv.textContent = 'No suggestion. Full response: ' + JSON.stringify(data);
      }
    } catch (err) {
      suggestionDiv.textContent = 'Error: ' + err.message;
    }
};

window.onload = () => {
  renderTasks(getTasks());
};
