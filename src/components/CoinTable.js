"use client";
import Link from "next/link";

export default function CoinTable({ coins }) {
  if (!coins || coins.length === 0)
    return <p className="text-center text-gray-400">Coinlar yuklanmoqda...</p>;

  return (
    <table className="w-full text-left border-collapse">
      <thead>
        <tr className="border-b border-gray-700">
          <th className="p-3">Coin</th>
          <th className="p-3">Price (USDT)</th>
          <th className="p-3">Change (24h)</th>
          <th className="p-3">Volume</th>
        </tr>
      </thead>
      <tbody>
        {coins.map((coin) => (
          <tr
            key={coin.symbol}
            className="border-b border-gray-800 hover:bg-gray-800 transition"
          >
            <td className="p-3">
              <Link href={`/coin/${coin.symbol}`} className="text-blue-400 hover:underline">
                {coin.symbol}
              </Link>
            </td>
            <td className="p-3">{coin.price}</td>
            <td className={`p-3 ${coin.change >= 0 ? "text-green-400" : "text-red-400"}`}>
              {coin.change}%
            </td>
            <td className="p-3">{coin.volume.toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
