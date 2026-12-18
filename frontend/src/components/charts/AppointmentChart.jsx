import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useTheme } from "../../hooks/useTheme";

const formatMonth = (month) => {
  if (!month) return "";

  const [year, monthNumber] = month.split("-");

  return new Date(Number(year), Number(monthNumber) - 1).toLocaleDateString(
    "en-IN",
    {
      month: "short",
    }
  );
};

function AppointmentChart({ data = [] }) {
  const { isDark } = useTheme();

  const gridStroke = isDark ? "#22324d" : "#e9eff6";
  const tickColor = isDark ? "#9eb0c7" : "#5f7086";
  const barColor = isDark ? "#3b8ee8" : "#0e569e";
  const tooltipStyle = {
    backgroundColor: isDark ? "#111b2e" : "#ffffff",
    borderRadius: "10px",
    border: `1px solid ${isDark ? "#2f4366" : "#e4eaf2"}`,
    color: isDark ? "#eaf1f8" : "#13253a",
    boxShadow: isDark
      ? "0 8px 24px rgba(0, 0, 0, 0.35)"
      : "0 8px 20px rgba(11, 51, 92, 0.08)",
    fontSize: "12.5px",
  };

  return (
    <div className="chart-wrapper">
      {data.length === 0 ? (
        <div className="chart-empty">No appointment data available yet.</div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke={gridStroke}
            />

            <XAxis
              dataKey="month"
              tickFormatter={formatMonth}
              axisLine={false}
              tickLine={false}
              tick={{ fill: tickColor, fontSize: 12 }}
            />

            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fill: tickColor, fontSize: 12 }}
            />

            <Tooltip
              labelFormatter={formatMonth}
              formatter={(value) => [value, "Appointments"]}
              contentStyle={tooltipStyle}
              cursor={{
                fill: isDark
                  ? "rgba(59, 142, 232, 0.08)"
                  : "rgba(14, 86, 158, 0.05)",
              }}
            />

            <Bar
              dataKey="total"
              fill={barColor}
              radius={[6, 6, 0, 0]}
              maxBarSize={44}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default AppointmentChart;
