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

  const change = prev ? ((latest - prev) / prev * 100).toFixed(2) : 0;

  return (
    <div style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>BGL Price Tracker</h1>

      {data.length > 0 && (
        <div>
          <h2>{latest?.toFixed(2)} CAD</h2>
          <p style={{ color: change >= 0 ? "green" : "red" }}>
            {change}% (24h)
          </p>
        </div>
      )}

      <div style={{ width: "100%", height: 400 }}>
        <ResponsiveContainer>
          <LineChart data={data}>
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="price" stroke="#22c55e" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}