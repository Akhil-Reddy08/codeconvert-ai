import React from 'react';
import ReactDOM from 'react-dom/client';
import { initMonaco } from './utils/monacoSetup.js';
import App from './App.jsx';
import './styles/index.css';

// Configure locally bundled Monaco Editor + themes before rendering
initMonaco();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
