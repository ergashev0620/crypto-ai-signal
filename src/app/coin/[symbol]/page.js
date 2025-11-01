"use client";
import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import SignalChart from "../../../components/SignalChart";

export default function CoinPage() {
  const { symbol } = useParams();
  const [data, setData] = useState(null);     // APIdan olingan asosiy data (signal, buyProb...)
  const [ticker, setTicker] = useState(null); // real-time price / change yangilanishlari uchun
  const wsRef = useRef(null);

  // 1) Dastlab API dan coin ma'lumotini oling (signal, volume, initial price)
  useEffect(() => {
    let mounted = true;
    async function fetchCoin() {
      try {
        const res = await fetch(`/api/coin/${symbol}`, { cache: "no-store" });
        const json = await res.json();
        if (mounted) {
          setData(json);
          // boshlang'ich ticker ma'lumotini ham to'ldirish
          setTicker({
            price: json.price ?? null,
            change: json.change ?? null,
            volume: json.volume ?? null,
          });
        }
      } catch (err) {
        console.error("API fetch error:", err);
      }
    }
    fetchCoin();
    return () => { mounted = false; };
  }, [symbol]);

  // 2) WebSocket bilan real-vaqt narxlarni olish (tavsiya)
  useEffect(() => {
    // WebSocket URL: miniTicker yoki ticker stream ishlatamiz
    // masalan: btcusdt@miniTicker  (yengil) yoki btcusdt@ticker (to'liq)
    const streamName = `${symbol.toLowerCase()}@miniTicker`;
    const wsUrl = `wss://stream.binance.com:9443/ws/${streamName}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WS connected:", wsUrl);
    };

    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        // miniTicker formatida odatda: c (close), o (open), v (volume), and so on.
        // Biz oxirgi narx va 24h change uchun API ga tayanamiz, lekin close va volni qabul qilamiz.
        const price = msg.c ? parseFloat(msg.c) : null;
        const volume = msg.v ? parseFloat(msg.v) : null;
        // update ticker state
        setTicker((prev) => ({
          price: price ?? prev?.price ?? null,
          change: prev?.change ?? null, // change 24h miniTicker da yo'q bo'lsa APIga tayanamiz
          volume: volume ?? prev?.volume ?? null,
        }));
      } catch (e) {
        console.error("WS msg parse err:", e);
      }
    };

    ws.onerror = (e) => {
      console.error("WS error:", e);
    };

    ws.onclose = () => {
      console.log("WS closed:", wsUrl);
    };

    return () => {
      ws.close();
    };
  }, [symbol]);

  // 3) (Ixtiyoriy) agar websocket bo'lmasa — fallback: polling har 1s (REST)
  useEffect(() => {
    let pollInterval = null;
    // agar ticker hali null bo'lsa yoki websocket mavjud emas deb hisoblasak, polling o'rnatish mumkin
    // lekin agar ws ishlayotgan bo'lsa buning hojati yo'q. Bu yerda biz pollingni yoqmaymiz
    // agar xohlasang pastdagi kodni uncomment qilib ishlatish mumkin:

    // pollInterval = setInterval(async () => {
    //   try {
    //     const res = await fetch(`/api/coin/${symbol}`, { cache: "no-store" });
    //     const json = await res.json();
    //     setTicker({
    //       price: json.price ?? ticker?.price ?? null,
    //       change: json.change ?? ticker?.change ?? null,
    //       volume: json.volume ?? ticker?.volume ?? null,
    //     });
    //   } catch (err) { console.error(err); }
    // }, 1000);

    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [symbol]);

  // Chart uchun so'nggi 20 kandle (birinchi yuklash)
  const [chart, setChart] = useState([]);
  useEffect(() => {
    async function fetchChart() {
      try {
        const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=1m&limit=20`);
        const d = await res.json();
        const formatted = d.map((row) => ({
          time: new Date(row[0]).toLocaleTimeString(),
          price: parseFloat(row[4]),
        }));
        setChart(formatted);
      } catch (e) {
        console.error("Chart fetch err:", e);
      }
    }
    fetchChart();
    // chartni ham websocket orqali yangilash mumkin, lekin oddiy tutorial uchun 30s poll etish mumkin
    const ci = setInterval(fetchChart, 30_000);
    return () => clearInterval(ci);
  }, [symbol]);

  if (!data && !ticker) return <p className="text-center mt-10 text-white">Yuklanmoqda...</p>;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-6">{symbol} AI Signal</h1>

      <div className="p-6 bg-gray-800 rounded-xl shadow-lg max-w-md mx-auto">
        <p className="text-xl mb-2">Narx: {ticker?.price ?? '—'} USDT</p>
        <p className={`text-lg mb-2 ${ (ticker?.change ?? data?.change ?? 0) >= 0 ? "text-green-400" : "text-red-400"}`}>
          O‘zgarish: { (ticker?.change ?? data?.change ?? 0) }%
        </p>
        <p>Hajm: { typeof (ticker?.volume ?? data?.volume) === "number" ? (ticker.volume ?? data.volume).toFixed(2) : '—' }</p>

        <p className="mt-4 text-2xl font-semibold">
          Signal:{" "}
          <span
            className={
              data?.signal === "BUY"
                ? "text-green-400"
                : data?.signal === "SELL"
                ? "text-red-400"
                : "text-yellow-400"
            }
          >
            {data?.signal ?? "—"}
          </span>
        </p>
        <p className="mt-2">BUY ehtimoli: {data?.buyProb ?? '—'}%</p>
        <p>SELL ehtimoli: {data?.sellProb ?? '—'}%</p>
      </div>

      {/* Chart */}
      <SignalChart data={chart} />
    </div>
  );
}
