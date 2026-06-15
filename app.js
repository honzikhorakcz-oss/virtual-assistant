let tasks = JSON.parse(localStorage.getItem('va_tasks') || '[]');
let notes = JSON.parse(localStorage.getItem('va_notes') || '[]');
let clients = JSON.parse(localStorage.getItem('va_clients') || '[]');
let chats = JSON.parse(localStorage.getItem('va_chats') || '{}');
let activeClient = null;

function save() {
  localStorage.setItem('va_tasks', JSON.stringify(tasks));
  localStorage.setItem('va_notes', JSON.stringify(notes));
  localStorage.setItem('va_clients', JSON.stringify(clients));
  localStorage.setItem('va_chats', JSON.stringify(chats));
}

function switchTab(tab, btn) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('visible'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(tab).classList.add('visible');
  btn.classList.add('active');
}

function renderTasks() {
  const list = document.getElementById('task-list');
  if (tasks.length === 0) {
    list.innerHTML = '<p class="empty-state">No tasks yet. Add one above.</p>';
    return;
  }
  list.innerHTML = tasks.map((t, i) => `
    <div class="task-item">
      <div class="task-check ${t.done ? 'done' : ''}" onclick="toggleTask(${i})">
        ${t.done ? '&#10003;' : ''}
      </div>
      <span class="task-text ${t.done ? 'done' : ''}">${t.text}</span>
      <span class="badge badge-${t.priority}">${t.priority}</span>
      <button class="delete-btn" onclick="deleteTask(${i})">&#215;</button>
    </div>
  `).join('');
}

function addTask() {
  const input = document.getElementById('new-task');
  const priority = document.getElementById('priority').value;
  if (!input.value.trim()) return;
  tasks.unshift({ text: input.value.trim(), priority, done: false });
  input.value = '';
  save();
  renderTasks();
}

document.getElementById('new-task').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

function toggleTask(i) {
  tasks[i].done = !tasks[i].done;
  save();
  renderTasks();
}

function deleteTask(i) {
  tasks.splice(i, 1);
  save();
  renderTasks();
}

function renderClientList() {
  const list = document.getElementById('client-list');
  if (clients.length === 0) {
    list.innerHTML = '<p style="font-size:13px;color:#aaa;padding:8px;">No clients yet.</p>';
    return;
  }
  list.innerHTML = clients.map((c, i) => `
    <div class="client-item ${activeClient === i ? 'active' : ''}" onclick="selectClient(${i})">${c}</div>
  `).join('');
}

function addClient() {
  const input = document.getElementById('client-name');
  if (!input.value.trim()) return;
  const name = input.value.trim();
  clients.push(name);
  if (!chats[name]) chats[name] = [];
  input.value = '';
  save();
  renderClientList();
  selectClient(clients.length - 1);
}

function selectClient(i) {
  activeClient = i;
  renderClientList();
  renderChat();
}

function renderChat() {
  const box = document.getElementById('chat-messages');
  if (activeClient === null) {
    box.innerHTML = '<p class="empty-state">Select a client to view messages.</p>';
    return;
  }
  const name = clients[activeClient];
  const msgs = chats[name] || [];
  if (msgs.length === 0) {
    box.innerHTML = `<p class="empty-state">No messages with ${name} yet.</p>`;
    return;
  }
  box.innerHTML = msgs.map(m => `
    <div class="bubble-wrap ${m.from === 'me' ? 'mine' : ''}">
      <span class="bubble-name">${m.from === 'me' ? 'You' : name}</span>
      <div class="bubble ${m.from === 'me' ? 'mine' : 'client'}">${m.text}</div>
    </div>
  `).join('');
  box.scrollTop = box.scrollHeight;
}

function sendMessage() {
  if (activeClient === null) return;
  const input = document.getElementById('msg-input');
  if (!input.value.trim()) return;
  const name = clients[activeClient];
  if (!chats[name]) chats[name] = [];
  chats[name].push({ from: 'me', text: input.value.trim() });
  input.value = '';
  save();
  renderChat();
}

function renderNotes() {
  const grid = document.getElementById('notes-list');
  if (notes.length === 0) {
    grid.innerHTML = '<p class="empty-state">No notes yet. Add one above.</p>';
    return;
  }
  grid.innerHTML = notes.map((n, i) => `
    <div class="note-card">
      <button class="note-delete" onclick="deleteNote(${i})">&#215;</button>
      <textarea onchange="updateNote(${i}, this.value)">${n}</textarea>
    </div>
  `).join('');
}

function addNote() {
  notes.unshift('');
  save();
  renderNotes();
  document.querySelector('.note-card textarea').focus();
}

function updateNote(i, val) {
  notes[i] = val;
  save();
}

function deleteNote(i) {
  notes.splice(i, 1);
  save();
  renderNotes();
}

function renderClientCards() {
  const grid = document.getElementById('clients-list');
  if (clients.length === 0) {
    grid.innerHTML = '<p class="empty-state">No clients yet. Add one above.</p>';
    return;
  }
  grid.innerHTML = clients.map((c, i) => `
    <div class="client-card">
      <div class="client-avatar">${c.charAt(0).toUpperCase()}</div>
      <input type="text" value="${c}" placeholder="Name" onchange="updateClient(${i}, 'name', this.value)" />
      <input type="text" placeholder="Email" />
      <input type="text" placeholder="Phone" />
      <input type="text" placeholder="Notes" />
      <button class="client-card-delete" onclick="deleteClientCard(${i})">Remove client</button>
    </div>
  `).join('');
}

function addClientCard() {
  const name = prompt('Client name:');
  if (!name || !name.trim()) return;
  clients.push(name.trim());
  if (!chats[name.trim()]) chats[name.trim()] = [];
  save();
  renderClientCards();
  renderClientList();
}

function updateClient(i, field, val) {
  if (field === 'name') clients[i] = val;
  save();
}

function deleteClientCard(i) {
  clients.splice(i, 1);
  save();
  renderClientCards();
  renderClientList();
}

renderTasks();
renderClientList();
renderChat();
renderNotes();
renderClientCards();
