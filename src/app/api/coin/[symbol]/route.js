export const dynamic = "force-dynamic";

export async function GET(req, { params }) {
  const { symbol } = params;

  const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`);
  const data = await res.json();

  const volume = parseFloat(data.volume);
  const priceChange = parseFloat(data.priceChangePercent);

  // Volume asosida signal
  let signal = "HOLD";
  let buyProb = 0;
  let sellProb = 0;

  // Volume kuchli, narx + bo‘lsa => BUY
  if (volume > 1000000 && priceChange > 0.5) {
    signal = "BUY";
    buyProb = 80 + Math.random() * 20; // 80–100%
    sellProb = 100 - buyProb;
  }
  // Volume kuchli, narx - bo‘lsa => SELL
  else if (volume > 1000000 && priceChange < -0.5) {
    signal = "SELL";
    sellProb = 80 + Math.random() * 20;
    buyProb = 100 - sellProb;
  } 
  // Past volume bo‘lsa — HOLD
  else {
    signal = "HOLD";
    buyProb = 50;
    sellProb = 50;
  }

  return Response.json({
    symbol: data.symbol,
    price: parseFloat(data.lastPrice),
    change: priceChange,
    volume,
    signal,
    buyProb: Math.round(buyProb),
    sellProb: Math.round(sellProb),
  });
}
