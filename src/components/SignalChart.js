"use client";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function SignalChart({ data }) {
  if (!data || data.length === 0)
    return <p className="text-center text-gray-400">Grafik yuklanmoqda...</p>;

  return (
    <div className="bg-gray-800 p-4 rounded-xl mt-6">
      <h2 className="text-xl font-semibold mb-3 text-center">Narx o‘zgarish grafigi</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <XAxis dataKey="time" stroke="#ccc" />
          <YAxis domain={["auto", "auto"]} stroke="#ccc" />
          <Tooltip />
          <Line type="monotone" dataKey="price" stroke="#00e676" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
