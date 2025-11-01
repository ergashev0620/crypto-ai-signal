export async function GET(req, { params }) {
  const { symbol } = params;

  // Binance API'dan ma'lumot olish
  const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`);
  const data = await res.json();

  // Talab-taklif va o‘zgarishdan signal hisoblash
  const change = parseFloat(data.priceChangePercent);
  const volume = parseFloat(data.volume);

  let signal = "HOLD";
  let buyProb = 50;
  let sellProb = 50;

  if (change > 1 && volume > 1000) {
    signal = "BUY";
    buyProb = 70 + Math.min(change, 30);
    sellProb = 100 - buyProb;
  } else if (change < -1) {
    signal = "SELL";
    sellProb = 70 + Math.min(Math.abs(change), 30);
    buyProb = 100 - sellProb;
  }

  return Response.json({
    symbol,
    price: parseFloat(data.lastPrice),
    change,
    volume,
    signal,
    buyProb,
    sellProb,
  });
}
