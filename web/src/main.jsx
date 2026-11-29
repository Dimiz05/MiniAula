import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import RouterConfig from './routes/RouterConfig.jsx';
import { AuthProvider } from './hooks/useAuth.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <RouterConfig />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
