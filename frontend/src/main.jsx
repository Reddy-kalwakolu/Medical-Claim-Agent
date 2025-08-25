import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom'; // --- THE FIX: Import BrowserRouter
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* --- THE FIX: Wrap the App in the router --- */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);