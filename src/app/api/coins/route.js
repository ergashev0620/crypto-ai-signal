export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const res = await fetch("https://api.binance.com/api/v3/ticker/24hr");
    const data = await res.json();

    const topCoins = data
      .filter((coin) => coin.symbol.endsWith("USDT"))
      .slice(0, 10)
      .map((coin) => ({
        symbol: coin.symbol,
        price: parseFloat(coin.lastPrice),
        change: parseFloat(coin.priceChangePercent),
        volume: parseFloat(coin.volume),
      }));

    return Response.json(topCoins);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
