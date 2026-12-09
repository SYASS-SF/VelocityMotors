import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';
import './commerce.css';
import './assistant.css';
import './account.css';
import './about.css';
import './product-detail.css';
import './scrollbars.css';
import './admin-orders.css';
import './admin-dashboard.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
