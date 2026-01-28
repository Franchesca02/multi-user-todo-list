/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import './App.css';

// Initial data
const initialUsers = [
  {
    id: 1,
    name: 'Ifeyinwa Ihuoma',
    todos: [
      { id: 1, text: 'Buy groceries', completed: false },
      { id: 2, text: 'Finish report', completed: true },
    ],
  },
  {
    id: 2,
    name: 'Francisca Enyinnaya',
    todos: [
      { id: 1, text: 'Call mom', completed: false },
      { id: 2, text: 'Book flights', completed: false },
    ],
  },
];

// Helper function to save to localStorage
const saveToLocalStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

// Helper function to load from localStorage
const loadFromLocalStorage = (key, defaultValue) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return defaultValue;
  }
};

function App() {
  // Load data from localStorage on initial render
  const [users, setUsers] = useState(() => 
    loadFromLocalStorage('multiUserTodo_users', initialUsers)
  );
  
  const [activeUserId, setActiveUserId] = useState(() => 
    loadFromLocalStorage('multiUserTodo_activeUserId', 1)
  );
  
  const [newTodoText, setNewTodoText] = useState('');
  const [newUserName, setNewUserName] = useState('');

  const activeUser = users.find(user => user.id === activeUserId);

  useEffect(() => {
    saveToLocalStorage('multiUserTodo_users', users);
    saveToLocalStorage('multiUserTodo_activeUserId', activeUserId);
  }, [users, activeUserId]);

  const addTodo = () => {
    if (!newTodoText.trim()) return;

    const updatedUsers = users.map(user => {
      if (user.id === activeUserId) {
        const newTodo = {
          id: Date.now(),
          text: newTodoText,
          completed: false,
        };
        return {
          ...user,
          todos: [...user.todos, newTodo],
        };
      }
      return user;
    });

    setUsers(updatedUsers);
    setNewTodoText('');
  };

  const toggleTodo = (todoId) => {
    const updatedUsers = users.map(user => {
      if (user.id === activeUserId) {
        const updatedTodos = user.todos.map(todo =>
          todo.id === todoId ? { ...todo, completed: !todo.completed } : todo
        );
        return { ...user, todos: updatedTodos };
      }
      return user;
    });

    setUsers(updatedUsers);
  };

  const deleteTodo = (todoId) => {
    const updatedUsers = users.map(user => {
      if (user.id === activeUserId) {
        const updatedTodos = user.todos.filter(todo => todo.id !== todoId);
        return { ...user, todos: updatedTodos };
      }
      return user;
    });

    setUsers(updatedUsers);
  };

  const addUser = () => {
    if (!newUserName.trim()) return;

    const newUser = {
      id: Date.now(),
      name: newUserName,
      todos: [],
    };

    setUsers([...users, newUser]);
    setNewUserName('');
  };

  const deleteUser = (userId) => {
    if (users.length <= 1) {
      alert('You must have at least one user!');
      return;
    }

    const updatedUsers = users.filter(user => user.id !== userId);
    setUsers(updatedUsers);
    
    if (userId === activeUserId) {
      setActiveUserId(updatedUsers[0].id);
    }
  };

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      localStorage.removeItem('multiUserTodo_users');
      localStorage.removeItem('multiUserTodo_activeUserId');
      setUsers(initialUsers);
      setActiveUserId(1);
    }
  };

  const exportData = () => {
    const data = {
      users,
      activeUserId,
      exportedAt: new Date().toISOString(),
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `todo-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.users && Array.isArray(data.users)) {
          if (window.confirm('Import data? This will replace your current data.')) {
            setUsers(data.users);
            if (data.activeUserId) {
              setActiveUserId(data.activeUserId);
            }
          }
        } else {
          alert('Invalid data format. Please select a valid backup file.');
        }
      } catch (error) {
        alert('Error reading file. Please make sure it is a valid JSON file.');
      }
    };
    reader.readAsText(file);
    
    event.target.value = '';
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div>
            <h1>📋 Multi-User To-Do List</h1>
            <p>Manage todos for multiple users</p>
          </div>
          <div className="header-actions">
            <button onClick={exportData} className="header-btn export-btn">
              💾 Export
            </button>
            <label className="header-btn import-btn">
              📂 
              Import
              <input
                type="file"
                accept=".json"
                onChange={importData}
                style={{ display: 'none' }}
              />
            </label>
            <button onClick={clearAllData} className="header-btn clear-btn">
              
              🗑️ Clear All
            </button>
          </div>
        </div>
      </header>

      <div className="app-container">
    
        <div className="users-sidebar">
          <div className="users-header">
            <h2>👥 Users</h2>
            <div className="add-user-form">
              <input
                type="text"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder="Add new user..."
                onKeyPress={(e) => e.key === 'Enter' && addUser()}
              />
              <button onClick={addUser}>+ Add</button>
            </div>
          </div>

          <ul className="users-list">
            {users.map(user => (
              <li
                key={user.id}
                className={`user-item ${user.id === activeUserId ? 'active' : ''}`}
                onClick={() => setActiveUserId(user.id)}
              >
                <div className="user-info">
                  <span className="user-avatar">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="user-details">
                    <span className="user-name">{user.name}</span>
                    <span className="user-todo-count">
                      {user.todos.filter(t => !t.completed).length} pending
                    </span>
                  </div>
                </div>
                <button
                  className="delete-user-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteUser(user.id);
                  }}
                  title="Delete user"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="todo-main">
          <div className="todo-header">
            <h2>
              <span className="user-icon">👤</span>
              {activeUser?.name}'s Todos
            </h2>
            <div className="todo-stats">
              <span className="stat">
                Total: {activeUser?.todos.length}
              </span>
              <span className="stat">
                Pending: {activeUser?.todos.filter(t => !t.completed).length}
              </span>
              <span className="stat">
                Completed: {activeUser?.todos.filter(t => t.completed).length}
              </span>
            </div>
          </div>

          <div className="add-todo-form">
            <input
              type="text"
              value={newTodoText}
              onChange={(e) => setNewTodoText(e.target.value)}
              placeholder="What needs to be done?"
              onKeyPress={(e) => e.key === 'Enter' && addTodo()}
            />
            <button onClick={addTodo} disabled={!newTodoText.trim()}>
              Add Todo
            </button>
          </div>

          <div className="todo-list">
            {activeUser?.todos.length === 0 ? (
              <div className="empty-state">
                <p>No todos yet. Add one above! 📝</p>
              </div>
            ) : (
              activeUser?.todos.map(todo => (
                <div
                  key={todo.id}
                  className={`todo-item ${todo.completed ? 'completed' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo.id)}
                    className="todo-checkbox"
                  />
                  <span className="todo-text">{todo.text}</span>
                  <button
                    className="delete-todo-btn"
                    onClick={() => deleteTodo(todo.id)}
                  >
                    🗑️
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <footer className="app-footer">
        <div className="footer-content">
          <p>
            Total Users: {users.length} | Total Todos: {users.reduce((sum, user) => sum + user.todos.length, 0)}
          </p>
          <p className="storage-info">
            <small>
              ⚡ Data is automatically saved to your browser's localStorage
            </small>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;