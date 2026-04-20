"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer
} from "recharts";

interface PriceData {
  price: number;
  date: string;
}

export default function Home() {
  const [data, setData] = useState<PriceData[]>([]);

  useEffect(() => {
    async function fetchData() {
      const { data, error } = await supabase
        .from("prices")
        .select("*")
        .order("created_at", { ascending: true });

      if (!error) {
        const formatted = data.map(d => ({
          price: d.price,
          date: new Date(d.created_at).toLocaleDateString("en-CA", {
            month: "short",
            day: "numeric"
          })
        }));

        setData(formatted);
      }
    }

    fetchData();
  }, []);

  const latest = data[data.length - 1]?.price;
  const prev = data[data.length - 2]?.price;

  const change = prev ? ((latest - prev) / prev * 100) : 0;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="w-full max-w-4xl">
        <h1 className="text-4xl font-bold mb-4">BGL Price Tracker</h1>
        {data.length > 0 && (
          <div className="mb-4">
            <h2 className="text-3xl font-bold">{latest?.toFixed(2)} CAD</h2>
            <p className={`text-lg ${change >= 0 ? "text-green-500" : "text-red-500"}`}>
              {change.toFixed(2)}% (24h)
            </p>
          </div>
        )}
        {data.length > 0 ? (
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div style={{ width: "100%", height: 400 }}>
              <ResponsiveContainer>
                <LineChart data={data}>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="price" stroke="#8884d8" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="bg-white p-4 rounded-lg shadow-md flex items-center justify-center" style={{ height: 440 }}>
            <p>Loading chart...</p>
          </div>
        )}
      </div>
    </main>
  );
}