import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const formatMonth = (month) => {
  if (!month) return "";

  const [year, monthNumber] = month.split("-");

  return new Date(
    Number(year),
    Number(monthNumber) - 1
  ).toLocaleDateString("en-IN", {
    month: "short",
  });
};

const formatCurrency = (value) =>
  `₹${Number(value).toLocaleString("en-IN")}`;

function RevenueChart({ data = [] }) {
  return (
    <div className="chart-wrapper">
      {data.length === 0 ? (
        <div className="chart-empty">
          No revenue data available yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={data}>
            <defs>
              <linearGradient
                id="revenueGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#2674c8"
                  stopOpacity={0.25}
                />

                <stop
                  offset="95%"
                  stopColor="#2674c8"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e9edf2"
            />

            <XAxis
              dataKey="month"
              tickFormatter={formatMonth}
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              tickFormatter={(value) => `₹${value}`}
              tickLine={false}
              axisLine={false}
            />

            <Tooltip
              formatter={(value) => [
                formatCurrency(value),
                "Revenue",
              ]}
              labelFormatter={formatMonth}
            />

            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#2674c8"
              strokeWidth={3}
              fill="url(#revenueGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default RevenueChart;