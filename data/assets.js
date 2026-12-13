// Demonstration asset universe. Prices are illustrative only — NOT live market data.

export const CATEGORIES = ["Stocks", "ETFs", "Crypto", "Bonds", "Real Estate", "Commodities"];

export const CATEGORY_META = {
  Stocks: { color: "#060606", risk: "Moderate" },
  ETFs: { color: "#3A3A3A", risk: "Low–Moderate" },
  Crypto: { color: "#6B6B6B", risk: "High" },
  Bonds: { color: "#959595", risk: "Low" },
  "Real Estate": { color: "#B8B8B8", risk: "Moderate" },
  Commodities: { color: "#525252", risk: "Moderate" },
  Cash: { color: "#D2D2D2", risk: "Very low" },
};

const a = (symbol, name, category, price, opts = {}) => ({
  symbol,
  name,
  category,
  price,
  vol: opts.vol ?? 0.016,
  drift: opts.drift ?? 0.0005,
  risk: opts.risk ?? CATEGORY_META[category].risk,
  sector: opts.sector ?? category,
  exchange: opts.exchange ?? "NASDAQ",
  marketCap: opts.marketCap ?? null,
  peRatio: opts.pe ?? null,
  dividendYield: opts.dy ?? null,
  expenseRatio: opts.er ?? null,
  description: opts.desc ?? "",
  tint: opts.tint ?? CATEGORY_META[category].color,
});

export const ASSETS = [
  a("AAPL", "Apple Inc.", "Stocks", 228.4, { vol: 0.015, sector: "Technology", marketCap: 3.45e12, pe: 34.1, dy: 0.44, desc: "Designs consumer hardware, software and services, with a growing services ecosystem." }),
  a("MSFT", "Microsoft Corp.", "Stocks", 441.2, { vol: 0.014, sector: "Technology", marketCap: 3.28e12, pe: 36.2, dy: 0.72, desc: "Cloud infrastructure, productivity software and enterprise services." }),
  a("NVDA", "NVIDIA Corp.", "Stocks", 138.65, { vol: 0.028, drift: 0.0016, sector: "Semiconductors", risk: "High", marketCap: 3.39e12, pe: 54.8, dy: 0.03, desc: "Accelerated computing platforms for data centers, gaming and AI workloads." }),
  a("AMZN", "Amazon.com Inc.", "Stocks", 201.3, { vol: 0.018, sector: "Consumer", marketCap: 2.11e12, pe: 43.0, desc: "E-commerce, logistics and cloud computing through AWS." }),
  a("TSLA", "Tesla Inc.", "Stocks", 352.1, { vol: 0.033, drift: 0.0008, sector: "Automotive", risk: "High", marketCap: 1.12e12, pe: 96.4, desc: "Electric vehicles, energy storage and autonomy research." }),
  a("GOOGL", "Alphabet Inc.", "Stocks", 176.85, { vol: 0.016, sector: "Technology", marketCap: 2.17e12, pe: 23.4, dy: 0.45, desc: "Search, advertising, cloud and long-horizon technology bets." }),
  a("META", "Meta Platforms", "Stocks", 584.2, { vol: 0.021, sector: "Technology", marketCap: 1.48e12, pe: 27.5, dy: 0.34, desc: "Social platforms, messaging and immersive computing." }),
  a("JPM", "JPMorgan Chase", "Stocks", 238.9, { vol: 0.012, sector: "Financials", exchange: "NYSE", marketCap: 6.7e11, pe: 13.2, dy: 2.1, desc: "Diversified global bank across consumer, commercial and investment banking." }),
  a("V", "Visa Inc.", "Stocks", 312.45, { vol: 0.011, sector: "Financials", exchange: "NYSE", marketCap: 6.1e11, pe: 31.8, dy: 0.7, desc: "Global payments network connecting consumers, merchants and banks." }),
  a("VOO", "Vanguard S&P 500 ETF", "ETFs", 538.7, { vol: 0.009, drift: 0.0004, exchange: "NYSE Arca", er: 0.03, dy: 1.25, desc: "Tracks the S&P 500 index of large U.S. companies." }),
  a("QQQ", "Invesco QQQ Trust", "ETFs", 512.3, { vol: 0.012, drift: 0.0005, er: 0.2, dy: 0.6, desc: "Tracks the Nasdaq-100 index of large non-financial companies." }),
  a("VTI", "Vanguard Total Market ETF", "ETFs", 289.15, { vol: 0.009, drift: 0.0004, exchange: "NYSE Arca", er: 0.03, dy: 1.3, desc: "Broad exposure to the entire U.S. equity market." }),
  a("SCHD", "Schwab US Dividend ETF", "ETFs", 28.4, { vol: 0.008, drift: 0.0002, exchange: "NYSE Arca", er: 0.06, dy: 3.5, desc: "Focuses on high-quality U.S. dividend-paying companies." }),
  a("BTC", "Bitcoin", "Crypto", 96420, { vol: 0.032, drift: 0.0012, exchange: "Crypto", marketCap: 1.9e12, desc: "Decentralised digital asset with a fixed supply schedule." }),
  a("ETH", "Ethereum", "Crypto", 3480, { vol: 0.038, drift: 0.0009, exchange: "Crypto", marketCap: 4.2e11, desc: "Programmable blockchain powering smart contracts and applications." }),
  a("SOL", "Solana", "Crypto", 212.6, { vol: 0.048, drift: 0.0014, exchange: "Crypto", risk: "Very high", marketCap: 1.0e11, desc: "High-throughput blockchain focused on low-cost transactions." }),
  a("BND", "Vanguard Total Bond ETF", "Bonds", 72.85, { vol: 0.003, drift: 0.00005, er: 0.03, dy: 3.6, desc: "Broad exposure to U.S. investment-grade bonds." }),
  a("TLT", "iShares 20+ Yr Treasury", "Bonds", 91.4, { vol: 0.009, drift: -0.0001, er: 0.15, dy: 4.2, desc: "Long-duration U.S. Treasury bonds; sensitive to interest rates." }),
  a("AGG", "iShares Core US Aggregate", "Bonds", 98.1, { vol: 0.003, drift: 0.00005, er: 0.03, dy: 3.5, desc: "Diversified U.S. investment-grade bond market exposure." }),
  a("VNQ", "Vanguard Real Estate ETF", "Real Estate", 92.3, { vol: 0.012, drift: 0.0002, er: 0.13, dy: 3.9, desc: "Exposure to U.S. real estate investment trusts." }),
  a("O", "Realty Income Corp.", "Real Estate", 57.8, { vol: 0.011, drift: 0.0001, exchange: "NYSE", dy: 5.5, desc: "Net-lease REIT known for monthly dividends." }),
  a("PLD", "Prologis Inc.", "Real Estate", 118.5, { vol: 0.014, drift: 0.0002, exchange: "NYSE", dy: 3.2, desc: "Logistics real estate serving global supply chains." }),
  a("GLD", "SPDR Gold Shares", "Commodities", 248.6, { vol: 0.009, drift: 0.0006, exchange: "NYSE Arca", er: 0.4, desc: "Tracks the price of gold bullion." }),
  a("SLV", "iShares Silver Trust", "Commodities", 28.9, { vol: 0.016, drift: 0.0004, exchange: "NYSE Arca", er: 0.5, desc: "Tracks the price of silver." }),
  a("USO", "United States Oil Fund", "Commodities", 74.2, { vol: 0.02, drift: 0.0001, exchange: "NYSE Arca", risk: "High", er: 0.6, desc: "Tracks short-term WTI crude oil futures." }),
];

export const ASSET_MAP = Object.fromEntries(ASSETS.map((x) => [x.symbol, x]));

// Initial demo holdings: quantity and average purchase price.
export const INITIAL_HOLDINGS = {
  AAPL: { qty: 85, avgCost: 172.4 },
  MSFT: { qty: 32, avgCost: 338.1 },
  NVDA: { qty: 120, avgCost: 64.2 },
  AMZN: { qty: 40, avgCost: 158.7 },
  TSLA: { qty: 18, avgCost: 241.3 },
  GOOGL: { qty: 30, avgCost: 142.5 },
  VOO: { qty: 22, avgCost: 452.1 },
  QQQ: { qty: 10, avgCost: 421.0 },
  BTC: { qty: 0.12, avgCost: 61800 },
  ETH: { qty: 2.4, avgCost: 2610 },
  BND: { qty: 60, avgCost: 73.9 },
  TLT: { qty: 30, avgCost: 96.2 },
  VNQ: { qty: 35, avgCost: 84.6 },
  O: { qty: 50, avgCost: 55.1 },
  GLD: { qty: 8, avgCost: 201.4 },
};

export const INITIAL_CASH = 18450;

export const INITIAL_WATCHLIST = ["AAPL", "MSFT", "NVDA", "AMZN", "TSLA", "BTC", "ETH"];

export const MARKET_INDICES = [
  { id: "spx", name: "S&P 500", region: "US", group: "Indices", value: 6052.4, vol: 0.009, drift: 0.0004 },
  { id: "ndx", name: "Nasdaq 100", region: "US", group: "Indices", value: 21410.7, vol: 0.012, drift: 0.0005 },
  { id: "dji", name: "Dow Jones", region: "US", group: "Indices", value: 44215.3, vol: 0.008, drift: 0.0003 },
  { id: "rut", name: "Russell 2000", region: "US", group: "Indices", value: 2381.9, vol: 0.014, drift: 0.0002 },
  { id: "ftse", name: "FTSE 100", region: "UK", group: "Indices", value: 8322.6, vol: 0.008, drift: 0.0002 },
  { id: "dax", name: "DAX", region: "EU", group: "Indices", value: 20154.2, vol: 0.01, drift: 0.0004 },
  { id: "n225", name: "Nikkei 225", region: "JP", group: "Indices", value: 39502.8, vol: 0.012, drift: 0.0003 },
  { id: "hsi", name: "Hang Seng", region: "HK", group: "Indices", value: 20012.4, vol: 0.015, drift: 0.0001 },
  { id: "tcap", name: "Total Crypto Cap ($B)", region: "Global", group: "Crypto", value: 3412.5, vol: 0.03, drift: 0.001 },
  { id: "us10y", name: "US 10Y Yield (%)", region: "US", group: "Rates", value: 4.21, vol: 0.01, drift: 0.0001 },
  { id: "dxy", name: "US Dollar Index", region: "Global", group: "FX", value: 106.3, vol: 0.004, drift: 0.0001 },
  { id: "gold", name: "Gold ($/oz)", region: "Global", group: "Commodities", value: 2648.2, vol: 0.009, drift: 0.0005 },
];
