import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import TodoListPage from './pages/TodoListPage';
import TodoDetailPage from './pages/TodoDetailPage';
import './index.css';

function App() {
  const [stats, setStats] = useState({ total: 0, active: 0 });
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar stats={stats} />
        <Routes>
          <Route path="/" element={<TodoListPage setStats={setStats} />} />
          <Route path="/todo" element={<TodoDetailPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
