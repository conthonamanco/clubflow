import { HashRouter } from 'react-router-dom';
import { createRoot } from 'react-dom/client';
import App from './App';
import { SessionProvider } from './recruitment/api';
import './styles/tokens.css';
import './styles/recruitment.css';

createRoot(document.getElementById('root')).render(
  <HashRouter><SessionProvider><App /></SessionProvider></HashRouter>,
);
