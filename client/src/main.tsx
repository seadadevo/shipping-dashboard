import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from "react-router-dom";
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from './components/ui/theme-provider.tsx';

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<BrowserRouter>
			<ThemeProvider defaultTheme="light">
      			<App />
    		</ThemeProvider>
		</BrowserRouter>
	</StrictMode>
);

// Signal the boot screen in index.html that the app is alive.
(window as unknown as { __flMounted?: boolean }).__flMounted = true;
try {
	window.sessionStorage.removeItem("fl-recovered");
} catch {
	/* storage can be blocked; the boot screen is optional */
}
document.getElementById("fl-boot")?.remove();
