import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";

function ThemeToggle({ showLabel = true }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={toggleTheme}
      title={isDark ? "Switch to Light Mode (Day Theme)" : "Switch to Dark Mode (Night Theme)"}
      aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      <span className="theme-toggle-icon">
        {isDark ? <Sun size={15} /> : <Moon size={15} />}
      </span>
      {showLabel && (
        <span className="theme-toggle-label">
          {isDark ? "Day" : "Night"}
        </span>
      )}
    </button>
  );
}

export default ThemeToggle;
