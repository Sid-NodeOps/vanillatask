// Todo App State
class TodoApp {
  constructor() {
    this.todos = this.loadTodos();
    this.currentFilter = 'all';
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.render();
  }

  setupEventListeners() {
    // Add button
    document.getElementById('addBtn').addEventListener('click', () => this.addTodo());
    
    // Input enter key
    document.getElementById('todoInput').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.addTodo();
    });

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const filter = e.target.dataset.filter;
        this.setFilter(filter);
      });
    });

    // Clear completed button
    document.getElementById('clearBtn').addEventListener('click', () => this.clearCompleted());
  }

  addTodo() {
    const input = document.getElementById('todoInput');
    const text = input.value.trim();

    if (!text) return;

    const todo = {
      id: Date.now(),
      text,
      completed: false,
      createdAt: new Date().toISOString()
    };

    this.todos.unshift(todo);
    this.saveTodos();
    this.render();
    input.value = '';
    input.focus();
  }

  toggleTodo(id) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.saveTodos();
      this.render();
    }
  }

  deleteTodo(id) {
    this.todos = this.todos.filter(t => t.id !== id);
    this.saveTodos();
    this.render();
  }

  clearCompleted() {
    if (this.todos.some(t => t.completed)) {
      this.todos = this.todos.filter(t => !t.completed);
      this.saveTodos();
      this.render();
    }
  }

  setFilter(filter) {
    this.currentFilter = filter;
    this.updateFilterButtons();
    this.render();
  }

  updateFilterButtons() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.remove('active', 'bg-blue-100', 'text-blue-700');
      if (btn.dataset.filter === this.currentFilter) {
        btn.classList.add('active', 'bg-blue-100', 'text-blue-700');
      } else {
        btn.classList.add('text-slate-600', 'hover:bg-slate-100');
      }
    });
  }

  getFilteredTodos() {
    switch (this.currentFilter) {
      case 'active':
        return this.todos.filter(t => !t.completed);
      case 'completed':
        return this.todos.filter(t => t.completed);
      default:
        return this.todos;
    }
  }

  saveTodos() {
    localStorage.setItem('todos', JSON.stringify(this.todos));
  }

  loadTodos() {
    const stored = localStorage.getItem('todos');
    return stored ? JSON.parse(stored) : [];
  }

  render() {
    this.renderTodos();
    this.updateStats();
    this.updateClearSection();
  }

  renderTodos() {
    const listContainer = document.getElementById('todoList');
    const filteredTodos = this.getFilteredTodos();

    if (filteredTodos.length === 0) {
      listContainer.innerHTML = `
        <div class="p-6 text-center text-slate-500">
          <p>${this.getEmptyMessage()}</p>
        </div>
      `;
      return;
    }

    listContainer.innerHTML = filteredTodos.map(todo => `
      <div class="p-4 flex items-center gap-3 hover:bg-slate-50 transition-colors group">
        <input
          type="checkbox"
          ${todo.completed ? 'checked' : ''}
          data-id="${todo.id}"
          class="todo-checkbox w-5 h-5 text-blue-500 rounded cursor-pointer"
        >
        <span class="flex-1 text-slate-900 ${todo.completed ? 'line-through text-slate-400' : ''}">
          ${this.escapeHtml(todo.text)}
        </span>
        <button
          data-id="${todo.id}"
          class="todo-delete opacity-0 group-hover:opacity-100 transition-opacity p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
          aria-label="Delete task"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
          </svg>
        </button>
      </div>
    `).join('');

    // Attach event listeners
    document.querySelectorAll('.todo-checkbox').forEach(checkbox => {
      checkbox.addEventListener('change', (e) => {
        this.toggleTodo(parseInt(e.target.dataset.id));
      });
    });

    document.querySelectorAll('.todo-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.deleteTodo(parseInt(e.target.closest('button').dataset.id));
      });
    });
  }

  updateStats() {
    const totalCount = this.todos.length;
    const activeCount = this.todos.filter(t => !t.completed).length;
    const completedCount = this.todos.filter(t => t.completed).length;

    document.getElementById('totalCount').textContent = totalCount;
    document.getElementById('activeCount').textContent = activeCount;
    document.getElementById('completedCount').textContent = completedCount;
  }

  updateClearSection() {
    const clearSection = document.getElementById('clearSection');
    const hasCompleted = this.todos.some(t => t.completed);

    if (hasCompleted) {
      clearSection.classList.remove('hidden');
    } else {
      clearSection.classList.add('hidden');
    }
  }

  getEmptyMessage() {
    switch (this.currentFilter) {
      case 'active':
        return 'No active tasks. You\'re all caught up!';
      case 'completed':
        return 'No completed tasks yet.';
      default:
        return 'No tasks yet. Add one to get started!';
    }
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new TodoApp();
});