import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { useTheme } from "./hooks/useTheme";
import AppRoutes from "./routes/AppRoutes";

function AppShell() {
  const { theme } = useTheme();

  return (
    <>
      <AppRoutes />
      <Toaster theme={theme} position="top-right" richColors />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
