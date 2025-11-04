import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
// Sanitize image src attributes early to avoid malformed data: URLs causing network errors
import { initImageSanitizer } from './utils/imageSanitizer';

initImageSanitizer();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
