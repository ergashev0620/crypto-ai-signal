"use client";
import React, { useEffect, useState } from "react";
import CoinTable from "../components/CoinTable";

export default function HomePage() {
  const [coins, setCoins] = useState([]);

  useEffect(() => {
    async function fetchCoins() {
      const res = await fetch("/api/coins", { cache: "no-store" });
      const data = await res.json();
      setCoins(data);
    }
    fetchCoins();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-6">🔥 Real-Time Crypto Signals</h1>
      <CoinTable coins={coins} />
    </div>
  );
}
