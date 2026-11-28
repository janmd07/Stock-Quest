import type { StrategyMission } from './types'

export const STRATEGY_MISSIONS: StrategyMission[] = [
  // =========================================================================
  // CATEGORY A: PORTFOLIO RESCUE
  // =========================================================================
  {
    id: 'rescue-overexposed',
    title: 'Fix the Overexposed Portfolio',
    subtitle: 'Tackle Extreme Single-Asset Concentration',
    description:
      'A rookie trader placed 55% of their virtual funds into a single high-flying tech stock. Rebalance the portfolio so no individual asset exceeds 25%, deploy unallocated cash, and reach a minimum of 5 distinct stocks.',
    category: 'rescue',
    difficulty: 'Beginner',
    estimatedMinutes: 5,
    xpReward: 200,
    badgeTone: 'cyan',
    rescueData: {
      totalBudget: 100_000,
      initialCash: 10_000,
      initialAllocations: [
        { symbol: 'NVDA', percentage: 55 },
        { symbol: 'AAPL', percentage: 20 },
        { symbol: 'MSFT', percentage: 15 },
      ],
      constraints: {
        maxSingleStockPct: 25,
        minDistinctStocks: 5,
        minCashPct: 0,
        maxCashPct: 15,
        minDiversificationScore: 70,
      },
      allowedStockSymbols: ['NVDA', 'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'JNJ', 'LLY', 'JPM', 'XOM', 'CAT'],
      guidance: [
        'Reduce NVDA below the 25% single-stock ceiling.',
        'Select at least 5 different stocks to expand diversification.',
        'Keep unallocated cash between 0% and 15%.',
        'Achieve a transparent Diversification Score of at least 70/100.',
      ],
    },
  },

  {
    id: 'rescue-sector-diversification',
    title: 'Restore Sector Diversification',
    subtitle: 'Break Free from a Monolithic Tech Concentration',
    description:
      'This portfolio has 85% of its equity concentrated solely in the Technology sector. Distribute capital across Healthcare, Financials, and Energy so that no individual sector claims more than 40% of the portfolio.',
    category: 'rescue',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    xpReward: 350,
    badgeTone: 'blue',
    rescueData: {
      totalBudget: 100_000,
      initialCash: 5_000,
      initialAllocations: [
        { symbol: 'NVDA', percentage: 25 },
        { symbol: 'AAPL', percentage: 25 },
        { symbol: 'MSFT', percentage: 20 },
        { symbol: 'GOOGL', percentage: 15 },
        { symbol: 'AMZN', percentage: 10 },
      ],
      constraints: {
        maxSingleStockPct: 25,
        maxSectorPct: {
          Technology: 40,
        },
        minDistinctStocks: 5,
        minCashPct: 5,
        maxCashPct: 20,
        minDiversificationScore: 80,
      },
      allowedStockSymbols: ['NVDA', 'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'JNJ', 'LLY', 'UNH', 'JPM', 'BAC', 'XOM', 'CAT'],
      guidance: [
        'Trim Tech holdings so total Technology exposure does not exceed 40%.',
        'Incorporate defensive sectors: Healthcare (LLY, JNJ) and Financials (JPM).',
        'Maintain between 5% and 20% liquid cash reserve.',
        'Aim for a Diversification Score of at least 80/100.',
      ],
    },
  },

  {
    id: 'rescue-tech-bubble',
    title: 'Manage Excessive Tech Exposure',
    subtitle: 'High-Beta Defensive De-risking Under Pressure',
    description:
      'With macroeconomic storm clouds gathering, a speculative tech portfolio has a weighted Beta above 1.55. Restructure the allocation across low-beta defensive assets to insulate capital while preserving upside.',
    category: 'rescue',
    difficulty: 'Advanced',
    estimatedMinutes: 10,
    xpReward: 500,
    badgeTone: 'violet',
    rescueData: {
      totalBudget: 100_000,
      initialCash: 0,
      initialAllocations: [
        { symbol: 'NVDA', percentage: 25 },
        { symbol: 'AMD', percentage: 25 },
        { symbol: 'TSLA', percentage: 25 },
        { symbol: 'GOOGL', percentage: 25 },
      ],
      constraints: {
        maxSingleStockPct: 20,
        maxSectorPct: {
          Technology: 35,
          Consumer: 25,
        },
        minDistinctStocks: 6,
        minCashPct: 10,
        maxCashPct: 25,
        minDiversificationScore: 85,
        targetBetaMax: 1.15,
      },
      allowedStockSymbols: ['NVDA', 'AMD', 'TSLA', 'GOOGL', 'AAPL', 'JNJ', 'LLY', 'UNH', 'JPM', 'XOM', 'CVX', 'CAT', 'PG', 'KO'],
      guidance: [
        'No single stock may exceed 20% total allocation.',
        'Limit Technology sector exposure to 35% or less.',
        'Hold at least 6 distinct assets across multiple economic sectors.',
        'Keep 10% to 25% cash as a strategic volatility shock absorber.',
      ],
    },
  },

  // =========================================================================
  // CATEGORY B: RISK DETECTIVE
  // =========================================================================
  {
    id: 'detective-single-point',
    title: 'The Single Point of Failure',
    subtitle: 'Diagnostic Puzzle: Hidden Overconcentration',
    description:
      'Analyze an investor who claims to have a "well-rounded growth portfolio." Inspect their asset weights, evaluate the primary vulnerability, and prescribe the textbook corrective adjustment.',
    category: 'detective',
    difficulty: 'Beginner',
    estimatedMinutes: 4,
    xpReward: 200,
    badgeTone: 'cyan',
    detectiveData: {
      portfolioDescription:
        'A $150,000 portfolio consisting of 6 tickers. The client believes they are diversified because they own 6 different company logos.',
      portfolioHoldings: [
        { symbol: 'AAPL', shares: 390, value: 85_800, percentage: 57.2, sector: 'Technology', risk: 'Medium' },
        { symbol: 'MSFT', shares: 45, value: 18_900, percentage: 12.6, sector: 'Technology', risk: 'Low' },
        { symbol: 'JNJ', shares: 80, value: 12_800, percentage: 8.5, sector: 'Healthcare', risk: 'Low' },
        { symbol: 'JPM', shares: 60, value: 12_000, percentage: 8.0, sector: 'Financials', risk: 'Medium' },
        { symbol: 'XOM', shares: 90, value: 10_800, percentage: 7.2, sector: 'Energy', risk: 'Medium' },
        { symbol: 'CASH', shares: 1, value: 9_700, percentage: 6.5, sector: 'Liquidity', risk: 'Low' },
      ],
      cashBalance: 9_700,
      metrics: {
        volatility: '18.4% (Elevated)',
        beta: 1.28,
        topHoldingConcentration: 57.2,
        topSectorConcentration: 69.8,
        cashRatioPct: 6.5,
      },
      suspects: [
        {
          id: 'single-stock-concentration',
          label: 'Single-Asset Concentration Risk',
          description: 'A single position (AAPL) makes up over 57% of total net equity, introducing severe idiosyncratic risk.',
          isPrimaryRisk: true,
        },
        {
          id: 'excessive-cash',
          label: 'Excessive Cash Drag',
          description: 'The portfolio holds too much uninvested cash that hurts long-term inflation-adjusted performance.',
          isPrimaryRisk: false,
        },
        {
          id: 'pure-micro-cap',
          label: 'Micro-cap Illiquidity Risk',
          description: 'The assets are thinly traded small-caps prone to extreme bid/ask slippage.',
          isPrimaryRisk: false,
        },
        {
          id: 'zero-tech-exposure',
          label: 'Insufficient Technology Exposure',
          description: 'The investor lacks exposure to modern digital and technological secular tailwinds.',
          isPrimaryRisk: false,
        },
      ],
      correctiveActions: [
        {
          id: 'trim-top-rebalance',
          title: 'Trim Apple to ≤20% & Reallocate Across Under-weighted Sectors',
          description:
            'Liquidate 37% of AAPL into cash, then redistribute across Healthcare, Financials, and Industrials to neutralize idiosyncratic risk.',
          isOptimal: true,
        },
        {
          id: 'double-down',
          title: 'Sell the Other 5 Holdings to Double Down on Apple',
          description: 'Consolidate everything into AAPL to capture maximum upside momentum.',
          isOptimal: false,
        },
        {
          id: 'liquidate-all-cash',
          title: 'Liquidate 100% of the Portfolio to Cash Immediately',
          description: 'Move entirely into fiat cash and hold indefinitely.',
          isOptimal: false,
        },
        {
          id: 'buy-inverse-etf',
          title: 'Maintain AAPL and Purchase 3x Leveraged Inverse Tech ETFs',
          description: 'Hedge the concentration by layering complex daily reset derivatives.',
          isOptimal: false,
        },
      ],
      educationalExplanation:
        'When a single equity accounts for 57.2% of total capital, company-specific events (regulatory fines, earnings misses, supply chain halts) can devastate the entire portfolio regardless of the other 5 holdings. Sound risk management establishes a strict ceiling (commonly 15–25%) on any single company.',
    },
  },

  {
    id: 'detective-correlation-blindspot',
    title: 'The Correlation Blindspot',
    subtitle: 'Diagnostic Puzzle: The Illusion of Diversification',
    description:
      'An investor proudly holds 5 different semiconductor and hardware companies, assuming having 5 logos means true diversification. Detect the systemic correlation blindspot.',
    category: 'detective',
    difficulty: 'Intermediate',
    estimatedMinutes: 6,
    xpReward: 350,
    badgeTone: 'blue',
    detectiveData: {
      portfolioDescription:
        'A $200,000 account holding NVDA, AMD, TSM, ASML, and QCOM. The user feels safe because "it is spread across five global multi-billion dollar enterprises."',
      portfolioHoldings: [
        { symbol: 'NVDA', shares: 350, value: 45_500, percentage: 22.75, sector: 'Semiconductors', risk: 'High' },
        { symbol: 'AMD', shares: 280, value: 42_000, percentage: 21.0, sector: 'Semiconductors', risk: 'High' },
        { symbol: 'TSM', shares: 250, value: 40_000, percentage: 20.0, sector: 'Semiconductors', risk: 'Medium' },
        { symbol: 'ASML', shares: 50, value: 37_500, percentage: 18.75, sector: 'Semiconductors', risk: 'Medium' },
        { symbol: 'QCOM', shares: 200, value: 35_000, percentage: 17.5, sector: 'Semiconductors', risk: 'Medium' },
      ],
      cashBalance: 0,
      metrics: {
        volatility: '29.8% (Extreme)',
        beta: 1.72,
        topHoldingConcentration: 22.75,
        topSectorConcentration: 100.0,
        cashRatioPct: 0.0,
      },
      suspects: [
        {
          id: 'inter-asset-correlation',
          label: 'Near-Unit Correlation / Monoculture Vulnerability',
          description:
            'All 5 holdings share the same supply chain, silicon cycle, and capital expenditure drivers with a cross-asset correlation of 0.88–0.95.',
          isPrimaryRisk: true,
        },
        {
          id: 'too-many-holdings',
          label: 'Over-diversification / Diworsification',
          description: 'The investor owns too many stocks which dilutes superior market returns.',
          isPrimaryRisk: false,
        },
        {
          id: 'excessive-bonds',
          label: 'Excessive Fixed Income Drag',
          description: 'The portfolio is weighed down by ultra-low-yield government bonds.',
          isPrimaryRisk: false,
        },
        {
          id: 'dividend-deficiency',
          label: 'Lack of Real Estate Investment Trusts',
          description: 'The primary risk is omitting commercial mortgages and physical land holdings.',
          isPrimaryRisk: false,
        },
      ],
      correctiveActions: [
        {
          id: 'cross-sector-reallocation',
          title: 'Trim Semi Basket to ≤30% & Introduce Uncorrelated Sectors + Cash',
          description:
            'Retain highest conviction semiconductor exposure while funding Healthcare, Consumer Staples, and a 10% cash buffer.',
          isOptimal: true,
        },
        {
          id: 'add-intel',
          title: 'Add Intel (INTC) and Micron (MU) to broaden the basket to 7 stocks',
          description: 'Add more semiconductor stocks from the same industry sub-sector.',
          isOptimal: false,
        },
        {
          id: 'swap-all-to-crypto',
          title: 'Swap half into high-beta cryptocurrencies',
          description: 'Add crypto tokens to seek independent asset class returns.',
          isOptimal: false,
        },
        {
          id: 'do-nothing',
          title: 'Do nothing because semiconductors are the foundation of modern civilization',
          description: 'Ignore cyclical downturns because technology always expands.',
          isOptimal: false,
        },
      ],
      educationalExplanation:
        'Owning multiple companies in the exact same industry is NOT true diversification. Because semiconductors face unified chip cycles, geopolitics, and inventory gluts, when one falls, all five typically plunge in tandem. True diversification requires low or negative correlation across sectors.',
    },
  },

  {
    id: 'detective-liquidity-trap',
    title: 'The Hidden Liquidity Squeeze',
    subtitle: 'Diagnostic Puzzle: Zero Cash in High Volatility',
    description:
      'Inspect a high-growth portfolio operating with zero cash cushion heading into central bank rate decisions. Uncover the hidden liquidity squeeze.',
    category: 'detective',
    difficulty: 'Advanced',
    estimatedMinutes: 7,
    xpReward: 500,
    badgeTone: 'violet',
    detectiveData: {
      portfolioDescription:
        'A $300,000 aggressive growth portfolio holding 100% volatile equities with $0 in liquid cash reserves right before a known macro volatility catalyst.',
      portfolioHoldings: [
        { symbol: 'TSLA', shares: 400, value: 88_000, percentage: 29.3, sector: 'Consumer Discretionary', risk: 'High' },
        { symbol: 'NVDA', shares: 500, value: 65_000, percentage: 21.7, sector: 'Technology', risk: 'High' },
        { symbol: 'AMD', shares: 400, value: 60_000, percentage: 20.0, sector: 'Technology', risk: 'High' },
        { symbol: 'CAT', shares: 150, value: 51_000, percentage: 17.0, sector: 'Industrials', risk: 'Medium' },
        { symbol: 'XOM', shares: 300, value: 36_000, percentage: 12.0, sector: 'Energy', risk: 'Medium' },
      ],
      cashBalance: 0,
      metrics: {
        volatility: '26.2% (High)',
        beta: 1.58,
        topHoldingConcentration: 29.3,
        topSectorConcentration: 41.7,
        cashRatioPct: 0.0,
      },
      suspects: [
        {
          id: 'zero-cash-liquidity',
          label: 'Zero Cash Reserve / Forced Liquidation Vulnerability',
          description:
            'With 0% cash in high-beta assets, the trader is powerless to buy market pullbacks and vulnerable to panic-selling at the bottom.',
          isPrimaryRisk: true,
        },
        {
          id: 'over-exposure-healthcare',
          label: 'Defensive Healthcare Drag',
          description: 'Too much capital locked in non-cyclical pharmaceutical dividends.',
          isPrimaryRisk: false,
        },
        {
          id: 'under-leverage',
          label: 'Failure to employ 2x margin borrowings',
          description: 'The investor should borrow an extra $300,000 on margin to accelerate compounding.',
          isPrimaryRisk: false,
        },
        {
          id: 'excess-staples',
          label: 'Consumer Staples Dominance',
          description: 'Excessive exposure to food and beverage staples.',
          isPrimaryRisk: false,
        },
      ],
      correctiveActions: [
        {
          id: 'establish-cash-buffer',
          title: 'Establish a 12–15% Liquid Cash Reserve by Trimming TSLA and NVDA',
          description:
            'Take partial profits from high-beta leaders to create strategic liquidity for opportunistic rebalancing during volatility.',
          isOptimal: true,
        },
        {
          id: 'borrow-margin',
          title: 'Activate margin borrowing to create artificial liquidity',
          description: 'Borrow against existing shares to buy more equities.',
          isOptimal: false,
        },
        {
          id: 'sell-defensives',
          title: 'Sell XOM and CAT to buy more TSLA',
          description: 'Eliminate moderate-risk positions to maximize beta.',
          isOptimal: false,
        },
        {
          id: 'stop-orders-only',
          title: 'Place tight 2% stop losses on all 5 positions without holding cash',
          description: 'Risk getting whipsawed out at the lows by normal intra-day noise.',
          isOptimal: false,
        },
      ],
      educationalExplanation:
        'Cash is not just an asset; it is strategic optionality. Operating at 0% cash in high-beta assets leaves you defenseless during sudden market drawdowns. A 10–15% cash reserve buffers overall portfolio drawdown and provides ammunition to buy premium assets at discounted valuations.',
    },
  },

  // =========================================================================
  // CATEGORY C: MARKET CRISIS SIMULATOR
  // =========================================================================
  {
    id: 'crisis-broad-correction',
    title: 'Broad Market Correction Defense',
    subtitle: 'Stress Test: -20% Cyclical Selloff',
    description:
      'Leading macroeconomic indicators signal an imminent 20% broad-market cyclical correction. Choose your strategic posture to protect capital and observe the simulated stress-test outcome.',
    category: 'crisis',
    difficulty: 'Beginner',
    estimatedMinutes: 5,
    xpReward: 200,
    badgeTone: 'cyan',
    crisisData: {
      crisisTitle: 'Global Cyclical Growth Deceleration',
      crisisKicker: 'Systemic Correction Alert // -20% Cyclical Headwind',
      crisisDescription:
        'Global manufacturing contractions and tightened central bank liquidity are triggering a widespread market correction across cyclical sectors (Tech, Industrials, Consumer Discretionary).',
      historicalAnalog: '2022 Fed Rate-Hike Correction (-19.4% S&P 500)',
      marketShocks: {
        Technology: -0.22,
        Industrials: -0.18,
        Consumer: -0.24,
        Financials: -0.15,
        Healthcare: -0.04,
        Energy: +0.02,
        Cash: 0.0,
      },
      initialCash: 10_000,
      initialHoldings: [
        { symbol: 'NVDA', sector: 'Technology', value: 30_000, percentage: 30.0 },
        { symbol: 'AMZN', sector: 'Consumer', value: 25_000, percentage: 25.0 },
        { symbol: 'CAT', sector: 'Industrials', value: 20_000, percentage: 20.0 },
        { symbol: 'JPM', sector: 'Financials', value: 15_000, percentage: 15.0 },
      ],
      strategicOptions: [
        {
          id: 'option-defensive-rotation',
          title: 'Tactical Defensive Sector Rotation',
          description: 'Reallocate 35% of cyclical holdings into defensive Healthcare and increase cash buffer to 20%.',
          cashAdjustmentPct: 0.1,
          rebalanceSector: 'Healthcare',
          rebalanceShiftPct: 0.25,
          expectedPreservationRating: 'High',
          rationale: 'Healthcare historically demonstrates inelastic demand during broad slowdowns, absorbing shocks while preserving capital.',
          isRecommended: true,
        },
        {
          id: 'option-hold-all',
          title: 'Passive Hold: Do Nothing',
          description: 'Maintain 90% cyclical equity exposure and absorb the full brunt of the market shock.',
          cashAdjustmentPct: 0.0,
          expectedPreservationRating: 'Poor',
          rationale: 'Leaves your portfolio completely exposed to maximum drawdown across every cyclical asset.',
          isRecommended: false,
        },
        {
          id: 'option-all-cash-panic',
          title: 'Emergency 100% Cash Liquidation',
          description: 'Sell all equities at market open, converting 100% to cash.',
          cashAdjustmentPct: 0.9,
          expectedPreservationRating: 'Moderate',
          rationale: 'Avoids drawdown completely but triggers heavy realization friction and locks in timing risk for the eventual recovery.',
          isRecommended: false,
        },
      ],
    },
  },

  {
    id: 'crisis-tech-flashcrash',
    title: 'Tech Sector Flash Crash',
    subtitle: 'Stress Test: -35% Valuation De-rating',
    description:
      'An abrupt surge in long-term yields sparks a fierce valuation de-rating across high-multiple tech stocks (-35%). Deploy capital preservation strategies to cushion the shock.',
    category: 'crisis',
    difficulty: 'Intermediate',
    estimatedMinutes: 7,
    xpReward: 350,
    badgeTone: 'blue',
    crisisData: {
      crisisTitle: 'Semiconductor & Cloud Multiple Compression',
      crisisKicker: 'Tech Bubble Deflation // -35% Sub-sector Shock',
      crisisDescription:
        'Sovereign bond yields spike 80 bps in two weeks, causing institutional algorithms to dump high-multiple growth equities while rotating into cash and defensive value.',
      historicalAnalog: 'Late 2000 Dot-com Unwind / Q4 2018 Rate Tantrum',
      marketShocks: {
        Technology: -0.35,
        Consumer: -0.20,
        Financials: +0.03,
        Energy: +0.05,
        Healthcare: -0.02,
        Cash: 0.0,
      },
      initialCash: 5_000,
      initialHoldings: [
        { symbol: 'NVDA', sector: 'Technology', value: 35_000, percentage: 35.0 },
        { symbol: 'MSFT', sector: 'Technology', value: 30_000, percentage: 30.0 },
        { symbol: 'AAPL', sector: 'Technology', value: 20_000, percentage: 20.0 },
        { symbol: 'JPM', sector: 'Financials', value: 10_000, percentage: 10.0 },
      ],
      strategicOptions: [
        {
          id: 'option-trim-tech-barbell',
          title: 'Deploy Barbell Strategy: Trim Tech 50% into Energy & Cash',
          description:
            'Cut concentrated Tech exposure in half, allocating 25% to Energy/Financials and raising cash to 25% as dry powder.',
          cashAdjustmentPct: 0.2,
          rebalanceSector: 'Energy',
          rebalanceShiftPct: 0.25,
          expectedPreservationRating: 'High',
          rationale: 'Energy yields positive gains in yield-spike environments while cash eliminates drawdown on 25% of the total portfolio.',
          isRecommended: true,
        },
        {
          id: 'option-hold-ride-out',
          title: 'Diamond Hands: Hold 85% Tech Through the Crash',
          description: 'Remain fully invested in Tech without any rebalance or hedging.',
          cashAdjustmentPct: 0.0,
          expectedPreservationRating: 'Catastrophic',
          rationale: 'A 35% decline across 85% of your portfolio vaporizes nearly 30% of total wealth in a single quarter.',
          isRecommended: false,
        },
        {
          id: 'option-leverage-dip',
          title: 'Aggressive Early Dip Buy: Spend All Cash Immediately',
          description: 'Deploy remaining $5,000 cash into NVDA before the crash finishes unfolding.',
          cashAdjustmentPct: -0.05,
          expectedPreservationRating: 'Catastrophic',
          rationale: 'Catching a falling knife with zero cash buffer accelerates losses as the wave of selling intensifies.',
          isRecommended: false,
        },
      ],
    },
  },

  {
    id: 'crisis-stagflation-energy',
    title: 'Stagflation & Energy Shock',
    subtitle: 'Stress Test: Oil +30%, Consumer & Industrials Hurt',
    description:
      'Geopolitical tensions trigger an oil price surge (+30%). High input costs compress margins in Consumer and Industrials, while Energy producers surge. Navigate the stagflation storm.',
    category: 'crisis',
    difficulty: 'Advanced',
    estimatedMinutes: 9,
    xpReward: 500,
    badgeTone: 'violet',
    crisisData: {
      crisisTitle: 'Geopolitical Supply Shock & Stagflationary Squeeze',
      crisisKicker: 'Input Cost Crisis // Energy +30%, Consumer -22%',
      crisisDescription:
        'Crude oil rockets upward, driving transport and manufacturing costs through the roof. Discretionary consumer spending collapses while upstream energy producers report record cash flows.',
      historicalAnalog: '1973 Oil Embargo & 2022 Energy Supply Shock',
      marketShocks: {
        Energy: +0.30,
        Technology: -0.15,
        Consumer: -0.22,
        Industrials: -0.16,
        Healthcare: +0.01,
        Financials: -0.06,
        Cash: 0.0,
      },
      initialCash: 12_000,
      initialHoldings: [
        { symbol: 'AMZN', sector: 'Consumer', value: 35_000, percentage: 35.0 },
        { symbol: 'CAT', sector: 'Industrials', value: 25_000, percentage: 25.0 },
        { symbol: 'MSFT', sector: 'Technology', value: 20_000, percentage: 20.0 },
        { symbol: 'XOM', sector: 'Energy', value: 8_000, percentage: 8.0 },
      ],
      strategicOptions: [
        {
          id: 'option-energy-hedge-cash',
          title: 'Overweight Energy Hedge & Raise Cash to 20%',
          description:
            'Rotate 30% out of high-cost Consumer/Industrials into Energy (XOM, CVX) and boost cash to 20%.',
          cashAdjustmentPct: 0.08,
          rebalanceSector: 'Energy',
          rebalanceShiftPct: 0.28,
          expectedPreservationRating: 'High',
          rationale:
            'Directly benefits from the +30% energy surge, transforming a systemic crisis into a capital-generating hedge while insulating the rest in cash.',
          isRecommended: true,
        },
        {
          id: 'option-full-hold',
          title: 'Hold 60% Consumer & Industrials Unhedged',
          description: 'Ignore input cost inflation and hope supply chains quickly normalize.',
          cashAdjustmentPct: 0.0,
          expectedPreservationRating: 'Poor',
          rationale: 'Severely penalizes capital as margin compression hits corporate earnings and guidance.',
          isRecommended: false,
        },
        {
          id: 'option-double-down-consumer',
          title: 'Buy More Consumer Discretionary on the Dip',
          description: 'Liquidate Energy and move 100% into consumer retail equities.',
          cashAdjustmentPct: -0.08,
          rebalanceSector: 'Consumer',
          rebalanceShiftPct: 0.08,
          expectedPreservationRating: 'Catastrophic',
          rationale: 'Doubling down on the exact sector suffering worst margin destruction amplifies losses.',
          isRecommended: false,
        },
      ],
    },
  },

  // =========================================================================
  // CATEGORY D: STRATEGY DECISIONS
  // =========================================================================
  {
    id: 'decision-cash-reserve',
    title: 'The Cash Reserve Dilemma',
    subtitle: 'Strategic Trade-off: Opportunity Cost vs Volatility Shield',
    description:
      'Determine the optimal cash allocation for an intermediate portfolio in a volatile, range-bound market with elevated macro uncertainty.',
    category: 'decision',
    difficulty: 'Beginner',
    estimatedMinutes: 4,
    xpReward: 200,
    badgeTone: 'cyan',
    decisionData: {
      context:
        'You are managing a $100,000 portfolio. Inflation is hovering around 3.5%, the central bank is undecided on interest rates, and the S&P 500 has traded sideways inside a 6% channel for 4 consecutive months.',
      dilemma:
        'A junior analyst recommends holding 0% cash to "never miss a rally," while a conservative adviser recommends holding 60% in cash to "be totally safe." What is the prudent strategic allocation?',
      portfolioContext: {
        totalValue: 100_000,
        currentStrategy: 'Balanced Growth',
        riskTolerance: 'Moderate',
      },
      options: [
        {
          id: 'opt-balanced-cash',
          title: 'Hold 10% to 15% Cash, 85% to 90% Diversified Equities',
          summary: 'Balanced cash buffer providing tactical dry powder without suffering crippling cash drag.',
          tradeOff: 'Sacrifices a minor fraction of bull-market upside in exchange for downside peace of mind and liquidity.',
          isCorrect: true,
          scoreWeight: 40,
          debrief:
            'Correct! A 10–15% cash position is the institutional sweet spot. It provides ample liquidity to buy dips during pullbacks, avoids being forced to sell during downturns, and leaves 85–90% of capital compounding.',
        },
        {
          id: 'opt-zero-cash',
          title: 'Hold 0% Cash (100% Fully Invested in High-Beta Stocks)',
          summary: 'Zero cash cushion aiming for 100% participation in any upward breakout.',
          tradeOff: 'Zero defensive buffer; impossible to capitalize on pullbacks without forced selling.',
          isCorrect: false,
          scoreWeight: 10,
          debrief:
            'Incorrect. 0% cash leaves you vulnerable to forced selling during unexpected market drops and completely prevents you from buying undervalued assets when corrections occur.',
        },
        {
          id: 'opt-excess-cash',
          title: 'Hold 60% Cash, 40% Equities',
          summary: 'Extreme defensive hoarding in cash.',
          tradeOff: 'Severely erodes purchasing power to inflation and misses long-term market compounding.',
          isCorrect: false,
          scoreWeight: 15,
          debrief:
            'Incorrect. While safe from volatility, 60% cash introduces massive "cash drag" and purchasing power erosion, failing long-term wealth growth objectives.',
        },
      ],
      keyTakeaway:
        'Cash should be treated as a strategic liquidity tool, not an all-or-nothing binary bet. Maintaining a 10–15% cash reserve keeps you agile without sacrificing compounding.',
    },
  },

  {
    id: 'decision-rebalance-timing',
    title: 'The Chasing Momentum Trap',
    subtitle: 'Strategic Trade-off: Disciplined Rebalancing vs Performance Chasing',
    description:
      'One of your portfolio stocks surged 120% this year and now comprises 48% of your total balance. Decide how to rebalance objectively.',
    category: 'decision',
    difficulty: 'Intermediate',
    estimatedMinutes: 6,
    xpReward: 350,
    badgeTone: 'blue',
    decisionData: {
      context:
        'At the start of the year, you placed $20,000 into 5 stocks equally ($20k each = 20%). After an explosive artificial intelligence rally, your NVDA holding gained 140% and is now worth $48,000, while your total portfolio is $128,000 (NVDA is now 37.5% of total wealth).',
      dilemma:
        'Your emotions tell you "NVDA will never stop going up, let it run to 80%." What is the disciplined, institutional rebalancing protocol?',
      portfolioContext: {
        totalValue: 128_000,
        currentStrategy: 'Core-Satellite Growth',
        riskTolerance: 'Disciplined Growth',
      },
      options: [
        {
          id: 'opt-disciplined-trim',
          title: 'Execute a Rebalance: Trim NVDA back to 20–25% & Redeploy Gains into Value/Defensives',
          summary: 'Harvest outsized capital gains and reinvest into under-valued, uncorrelated sectors.',
          tradeOff: 'Caps extreme runaway upside on a single winner in exchange for permanent risk reduction and profit lock-in.',
          isCorrect: true,
          scoreWeight: 40,
          debrief:
            'Correct! Systematic rebalancing is how premier portfolio managers "buy low and sell high" automatically. Trimming overweight winners protects accumulated profits before mean-reversion sets in.',
        },
        {
          id: 'opt-let-it-ride-100',
          title: 'Sell the other 4 holdings and pour 100% into NVDA',
          summary: 'Extreme momentum chasing.',
          tradeOff: 'Converts a diversified portfolio into a single catastrophic point of failure.',
          isCorrect: false,
          scoreWeight: 5,
          debrief:
            'Incorrect. Chasing momentum after a 140% run-up is a classic retail trap. When market sentiment shifts, high-multiple winners experience the sharpest pullbacks.',
        },
        {
          id: 'opt-sell-all-nvda',
          title: 'Completely liquidate all NVDA shares to 0%',
          summary: 'Panic selling a generational winner entirely.',
          tradeOff: 'Eliminates all future participation in the leading sector.',
          isCorrect: false,
          scoreWeight: 15,
          debrief:
            'Incorrect. Selling 100% of a winning business is unnecessary overkill. You want to trim to maintain risk parameters, not forfeit high-conviction core compounders.',
        },
      ],
      keyTakeaway:
        'Rebalancing forces you to take profits at highs and redeploy into quality laggards at lows. It is the purest antidote to emotional investing.',
    },
  },

  {
    id: 'decision-volatility-ceiling',
    title: 'Constrained Volatility Optimization',
    subtitle: 'Strategic Trade-off: Maximizing Expected Return Under Strict Risk Ceilings',
    description:
      'A fiduciary mandate stipulates that portfolio annual volatility must not exceed 11.5%. Select the optimal strategic asset allocation model.',
    category: 'decision',
    difficulty: 'Advanced',
    estimatedMinutes: 8,
    xpReward: 500,
    badgeTone: 'violet',
    decisionData: {
      context:
        'An endowment fund entrusts you with $1,000,000. Their investment policy statement (IPS) strictly forbids any portfolio whose projected annualized volatility exceeds 11.5%.',
      dilemma:
        'You have four candidate strategic allocations. Which allocation model maximizes expected return while strictly honoring the 11.5% volatility boundary?',
      portfolioContext: {
        totalValue: 1_000_000,
        currentStrategy: 'Endowment Mandate',
        riskTolerance: 'Strict IPS Volatility Ceiling ≤ 11.5%',
      },
      options: [
        {
          id: 'opt-multi-asset-barbell',
          title: 'Model C: 35% Blue-Chip Equities, 35% Healthcare/Consumer Staples, 15% Energy, 15% Cash Buffer (Expected Volatility: 10.8%, Expected Return: 8.6%)',
          summary: 'Optimized multi-sector barbell with low inter-sector correlation.',
          tradeOff: 'Avoids excessive beta while capturing solid returns across multiple economic regimes.',
          isCorrect: true,
          scoreWeight: 40,
          debrief:
            'Correct! Model C delivers an attractive 8.6% expected return while strictly keeping volatility at 10.8%, safely under the 11.5% mandate ceiling. The low correlation between Energy, Healthcare, and Tech creates powerful portfolio variance reduction.',
        },
        {
          id: 'opt-pure-tech-growth',
          title: 'Model A: 70% Semiconductor & Tech Leaders, 30% Cash (Expected Volatility: 16.4%, Expected Return: 12.2%)',
          summary: 'High return potential but blatantly breaches the IPS risk mandate.',
          tradeOff: 'Violates the fiduciary agreement and exposes the endowment to unpermitted drawdown.',
          isCorrect: false,
          scoreWeight: 10,
          debrief:
            'Incorrect. Model A has an expected volatility of 16.4%, which severely breaches the strict 11.5% ceiling regardless of its higher return potential.',
        },
        {
          id: 'opt-pure-cash-safe',
          title: 'Model D: 90% Cash, 10% Equities (Expected Volatility: 2.1%, Expected Return: 3.2%)',
          summary: 'Overly conservative model that falls well behind long-term capital preservation targets.',
          tradeOff: 'Ultra-low volatility but fails to meet endowment real-return objectives.',
          isCorrect: false,
          scoreWeight: 15,
          debrief:
            'Incorrect. While well below the risk ceiling, Model D fails to generate sufficient return to meet the fund’s objectives, suffering severe inflation erosion.',
        },
      ],
      keyTakeaway:
        'Modern Portfolio Theory teaches that diversification lowers total volatility below the weighted sum of individual asset volatilities through non-correlated covariance.',
    },
  },
]
