export type Sector =
  | 'Technology'
  | 'Healthcare'
  | 'Financials'
  | 'Energy'
  | 'Consumer'
  | 'Industrials'

export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Very High'

export interface StockItem {
  symbol: string
  name: string
  sector: Sector
  simulatedPrice: number
  description: string
  risk: RiskLevel
  betaSimulated: number
  dividendYield: number
}

export const SECTOR_COLORS: Record<Sector, string> = {
  Technology: '#38bdf8', // cyan-400
  Healthcare: '#34d399', // emerald-400
  Financials: '#818cf8', // indigo-400
  Energy: '#f59e0b',     // amber-500
  Consumer: '#ec4899',   // pink-500
  Industrials: '#a78bfa', // violet-400
}

export const ALL_SECTORS: Sector[] = [
  'Technology',
  'Healthcare',
  'Financials',
  'Energy',
  'Consumer',
  'Industrials',
]

/**
 * Curated universe of 20 recognizable simulated equities across 6 sectors.
 * All prices and metrics are fictional simulated demo values.
 */
export const DEMO_STOCKS: StockItem[] = [
  // Technology
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    sector: 'Technology',
    simulatedPrice: 128.50,
    description: 'Pioneer of accelerated computing, graphic processors, and enterprise AI accelerators.',
    risk: 'High',
    betaSimulated: 1.65,
    dividendYield: 0.1,
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    sector: 'Technology',
    simulatedPrice: 415.20,
    description: 'Global cloud infrastructure, enterprise software suites, personal computing, and gaming.',
    risk: 'Moderate',
    betaSimulated: 1.15,
    dividendYield: 0.75,
  },
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    sector: 'Technology',
    simulatedPrice: 224.30,
    description: 'Consumer technology ecosystems, mobile devices, custom silicon chips, and digital subscriptions.',
    risk: 'Low',
    betaSimulated: 0.95,
    dividendYield: 0.5,
  },
  {
    symbol: 'GOOGL',
    name: 'Alphabet Inc.',
    sector: 'Technology',
    simulatedPrice: 176.80,
    description: 'Search intelligence, digital advertising platforms, Android, YouTube, and cloud computing.',
    risk: 'Moderate',
    betaSimulated: 1.1,
    dividendYield: 0.45,
  },

  // Healthcare
  {
    symbol: 'LLY',
    name: 'Eli Lilly and Company',
    sector: 'Healthcare',
    simulatedPrice: 810.00,
    description: 'Pharmaceutical pioneer specializing in metabolic therapies, diabetes care, and oncology.',
    risk: 'Moderate',
    betaSimulated: 0.7,
    dividendYield: 0.85,
  },
  {
    symbol: 'JNJ',
    name: 'Johnson & Johnson',
    sector: 'Healthcare',
    simulatedPrice: 162.40,
    description: 'Diversified healthcare powerhouse developing pharmaceutical therapeutics and medical devices.',
    risk: 'Low',
    betaSimulated: 0.55,
    dividendYield: 3.0,
  },
  {
    symbol: 'PFE',
    name: 'Pfizer Inc.',
    sector: 'Healthcare',
    simulatedPrice: 28.90,
    description: 'Global biopharmaceutical research, commercializing vaccines, immunology, and oncology.',
    risk: 'Moderate',
    betaSimulated: 0.65,
    dividendYield: 5.7,
  },

  // Financials
  {
    symbol: 'JPM',
    name: 'JPMorgan Chase & Co.',
    sector: 'Financials',
    simulatedPrice: 210.50,
    description: 'Worldwide leader in investment banking, commercial treasury, asset management, and retail banking.',
    risk: 'Moderate',
    betaSimulated: 1.1,
    dividendYield: 2.2,
  },
  {
    symbol: 'V',
    name: 'Visa Inc.',
    sector: 'Financials',
    simulatedPrice: 278.40,
    description: 'Global digital payment rails enabling transactions across merchants, banks, and consumers.',
    risk: 'Low',
    betaSimulated: 0.9,
    dividendYield: 0.75,
  },
  {
    symbol: 'GS',
    name: 'Goldman Sachs Group',
    sector: 'Financials',
    simulatedPrice: 485.60,
    description: 'Premier institutional trading, securities underwriting, M&A advisory, and wealth management.',
    risk: 'High',
    betaSimulated: 1.35,
    dividendYield: 2.4,
  },

  // Energy
  {
    symbol: 'XOM',
    name: 'Exxon Mobil Corporation',
    sector: 'Energy',
    simulatedPrice: 118.20,
    description: 'Integrated multinational energy giant spanning exploration, refining, and carbon capture solutions.',
    risk: 'Moderate',
    betaSimulated: 0.85,
    dividendYield: 3.2,
  },
  {
    symbol: 'NEE',
    name: 'NextEra Energy',
    sector: 'Energy',
    simulatedPrice: 74.50,
    description: 'Leading clean energy provider, operating utility networks alongside expansive wind and solar assets.',
    risk: 'Low',
    betaSimulated: 0.6,
    dividendYield: 2.8,
  },
  {
    symbol: 'CVX',
    name: 'Chevron Corporation',
    sector: 'Energy',
    simulatedPrice: 152.80,
    description: 'Global energy operator focused on upstream crude production, chemicals, and geothermal exploration.',
    risk: 'Moderate',
    betaSimulated: 0.8,
    dividendYield: 4.1,
  },

  // Consumer
  {
    symbol: 'AMZN',
    name: 'Amazon.com Inc.',
    sector: 'Consumer',
    simulatedPrice: 186.40,
    description: 'E-commerce marketplace, global automated logistics networks, Prime media, and AWS cloud systems.',
    risk: 'Moderate',
    betaSimulated: 1.25,
    dividendYield: 0.0,
  },
  {
    symbol: 'TSLA',
    name: 'Tesla Inc.',
    sector: 'Consumer',
    simulatedPrice: 214.20,
    description: 'Electric mobility disruptor, autonomous driving networks, robotics, and megawatt energy storage.',
    risk: 'Very High',
    betaSimulated: 2.2,
    dividendYield: 0.0,
  },
  {
    symbol: 'COST',
    name: 'Costco Wholesale Corporation',
    sector: 'Consumer',
    simulatedPrice: 842.10,
    description: 'High-volume international membership warehouse clubs providing bulk staples and consumer essentials.',
    risk: 'Low',
    betaSimulated: 0.75,
    dividendYield: 0.55,
  },
  {
    symbol: 'NKE',
    name: 'NIKE Inc.',
    sector: 'Consumer',
    simulatedPrice: 82.50,
    description: 'Iconic athletic footwear, sports apparel, equipment design, and global athlete sponsorship.',
    risk: 'Moderate',
    betaSimulated: 1.05,
    dividendYield: 1.8,
  },

  // Industrials
  {
    symbol: 'CAT',
    name: 'Caterpillar Inc.',
    sector: 'Industrials',
    simulatedPrice: 345.80,
    description: 'Foremost manufacturer of heavy construction machinery, resource mining equipment, and turbines.',
    risk: 'Moderate',
    betaSimulated: 1.15,
    dividendYield: 1.6,
  },
  {
    symbol: 'GE',
    name: 'GE Aerospace',
    sector: 'Industrials',
    simulatedPrice: 178.90,
    description: 'Aviation systems designer building high-efficiency jet engines for commercial and defense aircraft.',
    risk: 'Moderate',
    betaSimulated: 1.2,
    dividendYield: 0.65,
  },
  {
    symbol: 'LMT',
    name: 'Lockheed Martin Corporation',
    sector: 'Industrials',
    simulatedPrice: 532.00,
    description: 'Aerospace and advanced security contractor developing mission-critical defense aircraft and satellite systems.',
    risk: 'Low',
    betaSimulated: 0.5,
    dividendYield: 2.4,
  },
]
