import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { prepareCache } from './config/firebase';

const root = ReactDOM.createRoot(document.getElementById('root'));
prepareCache().then(() =>
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
);
