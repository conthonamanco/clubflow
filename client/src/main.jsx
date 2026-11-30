import { HashRouter } from 'react-router-dom';
import { createRoot } from 'react-dom/client';
import App from './App';
import { SessionProvider } from './recruitment/api';
import './styles/tokens.css';
import './styles/recruitment.css';

// Screens live after the #. A server path such as /no-such becomes that route, so it is matched like any other.
if (!['/', '/index.html'].includes(window.location.pathname)) {
  window.history.replaceState(null, '', '/#' + window.location.pathname + window.location.search);
}

createRoot(document.getElementById('root')).render(
  <HashRouter><SessionProvider><App /></SessionProvider></HashRouter>,
);
