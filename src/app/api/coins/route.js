export async function GET() {
  const res = await fetch("https://api.binance.com/api/v3/ticker/24hr");
  const data = await res.json();

  // Faqat eng mashhur 10 coinni tanlaymiz
  const coins = data
    .filter(c => c.symbol.endsWith("USDT"))
    .slice(0, 10)
    .map(c => ({
      symbol: c.symbol,
      price: parseFloat(c.lastPrice),
      change: parseFloat(c.priceChangePercent),
      volume: parseFloat(c.volume),
    }));

  return Response.json(coins);
}
