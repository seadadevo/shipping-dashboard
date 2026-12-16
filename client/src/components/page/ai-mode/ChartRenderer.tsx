import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { useState, useRef, useEffect } from "react";
import { Loader2, Send, Mic, StopCircle, Plus, X } from "lucide-react";

export const ChartRenderer = ({ jsonString }: { jsonString: string }) => {
  try {
    const chartData = JSON.parse(jsonString);
    const { type, title, xLabel, yLabel, data } = chartData;

    return (
      <div className="my-4 w-full max-w-2xl rounded-xl border bg-card p-4 shadow-sm animate-fade-in-up">
        <h3 className="mb-4 text-center font-semibold text-foreground text-lg">
          {title}
        </h3>
        <div className="h-[300px] w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            {type === "line" ? (
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis
                  dataKey="name"
                  label={{
                    value: xLabel,
                    position: "insideBottom",
                    offset: -5,
                  }}
                  stroke="#888888"
                />
                <YAxis
                  label={{ value: yLabel, angle: -90, position: "insideLeft" }}
                  stroke="#888888"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1f2937",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#8884d8"
                  strokeWidth={3}
                  activeDot={{ r: 8 }}
                  animationDuration={1500}
                />
              </LineChart>
            ) : (
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis
                  dataKey="name"
                  label={{
                    value: xLabel,
                    position: "insideBottom",
                    offset: -5,
                  }}
                  stroke="#888888"
                />
                <YAxis
                  label={{ value: yLabel, angle: -90, position: "insideLeft" }}
                  stroke="#888888"
                />
                <Tooltip
                  cursor={{ fill: "transparent" }}
                  contentStyle={{
                    backgroundColor: "#1f2937",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="value"
                  fill="#82ca9d"
                  radius={[4, 4, 0, 0]}
                  animationDuration={1500}
                >
                  {/* Subtle Gradient effect could go here */}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    );
  } catch {
    return <div className="text-red-500 text-sm">Error rendering chart.</div>;
  }
};

// Helper function wrapper for external usage if needed
