import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import "@fontsource-variable/hanken-grotesk";
import "@fontsource-variable/shantell-sans";
import "./index.css";
import { TooltipProvider } from './components/ui/tooltip.tsx';
import { Toaster } from './components/ui/sonner.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TooltipProvider>
      <App />
      <Toaster theme="dark" />
    </TooltipProvider>
  </StrictMode>
)