import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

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
              stroke="#e9eff6"
            />

            <XAxis
              dataKey="month"
              tickFormatter={formatMonth}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#5f7086", fontSize: 12 }}
            />

            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#5f7086", fontSize: 12 }}
            />

            <Tooltip
              labelFormatter={formatMonth}
              formatter={(value) => [value, "Appointments"]}
              contentStyle={{
                borderRadius: "10px",
                border: "1px solid #e4eaf2",
                boxShadow: "0 8px 20px rgba(11, 51, 92, 0.08)",
                fontSize: "12.5px",
              }}
            />

            <Bar
              dataKey="total"
              fill="#0e569e"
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
