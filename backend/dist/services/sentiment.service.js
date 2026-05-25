"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTickerSentiment = exports.analyzeSentiment = exports.tokenize = exports.FINANCIAL_LEXICON = exports.CONTRASTIVE_CONJUNCTIONS = exports.BOOSTERS = exports.NEGATIONS = exports.STOP_WORDS = void 0;
const axios_1 = __importDefault(require("axios"));
const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';
const API_KEY = process.env.FINNHUB_API_KEY || '';
// 1. Vocabulary lists
exports.STOP_WORDS = new Set([
    'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'as', 'at',
    'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'by',
    'did', 'do', 'does', 'doing', 'down', 'during',
    'each', 'few', 'for', 'from', 'further',
    'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how',
    'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself',
    'me', 'more', 'most', 'my', 'myself',
    'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our', 'ours', 'ourselves', 'out', 'over', 'own',
    'same', 'she', 'should', 'so', 'some', 'such',
    'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too',
    'under', 'until', 'up',
    'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'with',
    'you', 'your', 'yours', 'yourself', 'yourselves'
]);
exports.NEGATIONS = new Set([
    'no', 'not', 'never', 'none', 'neither', 'nor', 'barely', 'hardly', 'scarcely',
    'cannot', 'cant', 'dont', 'doesnt', 'didnt', 'isnt', 'arent', 'wasnt', 'werent',
    'hasnt', 'havent', 'hadnt', 'wont', 'wouldnt', 'couldnt', 'shouldnt'
]);
exports.BOOSTERS = {
    'extremely': 2.0,
    'highly': 1.8,
    'very': 1.5,
    'strongly': 1.6,
    'significantly': 1.5,
    'dramatically': 1.6,
    'massively': 1.7,
    'slightly': 0.5,
    'mildly': 0.6,
    'somewhat': 0.7,
    'barely': 0.5
};
exports.CONTRASTIVE_CONJUNCTIONS = new Set([
    'but', 'however', 'although', 'though', 'yet', 'nevertheless'
]);
// 2. Financial Lexicon with weighted polarities (-4 to +4)
exports.FINANCIAL_LEXICON = {
    // Positive financial terms
    'profit': 2, 'profits': 2, 'profitable': 3, 'profitability': 3,
    'growth': 2, 'grow': 2, 'grows': 2, 'growing': 2, 'grown': 2,
    'outperform': 3, 'outperforms': 3, 'outperformed': 3, 'outperforming': 3,
    'beat': 2, 'beats': 2, 'beaten': 2, 'beating': 2,
    'surpass': 2, 'surpasses': 2, 'surpassed': 2, 'surpassing': 2,
    'exceed': 3, 'exceeds': 3, 'exceeded': 3, 'exceeding': 3,
    'soar': 3, 'soars': 3, 'soared': 3, 'soaring': 3,
    'surge': 3, 'surges': 3, 'surged': 3, 'surging': 3,
    'gain': 2, 'gains': 2, 'gained': 2, 'gaining': 2,
    'bullish': 3, 'upbeat': 2, 'positive': 2,
    'upgrade': 2, 'upgrades': 2, 'upgraded': 2, 'upgrading': 2,
    'climb': 2, 'climbs': 2, 'climbed': 2, 'climbing': 2,
    'optimism': 2, 'optimistic': 3,
    'expansion': 2, 'expand': 2, 'expands': 2, 'expanded': 2, 'expanding': 2,
    'strong': 2, 'stronger': 3, 'strongest': 3, 'strength': 2,
    'success': 2, 'successful': 2, 'successfully': 2,
    'lead': 1, 'leads': 1, 'leading': 2, 'leader': 1,
    'high': 1, 'higher': 2, 'highest': 2,
    'rise': 2, 'rises': 2, 'rose': 2, 'rising': 2, 'risen': 2,
    'partnership': 2, 'partnerships': 2, 'partner': 1, 'partners': 1,
    'innovative': 2, 'innovation': 1, 'innovations': 1,
    'dividend': 1, 'dividends': 1,
    'buy': 2, 'buys': 2, 'buying': 2,
    'recovery': 2, 'recover': 2, 'recovers': 2, 'recovered': 2,
    'record': 2,
    'acquisition': 1, 'acquisitions': 1, 'acquire': 1, 'acquires': 1, 'acquired': 1,
    'boost': 2, 'boosts': 2, 'boosted': 2, 'boosting': 2,
    'jump': 2, 'jumps': 2, 'jumped': 2, 'jumping': 2,
    'skyrocket': 3, 'skyrockets': 3, 'skyrocketed': 3,
    'rally': 3, 'rallies': 3, 'rallied': 3,
    'breakthrough': 3,
    // Negative financial terms
    'loss': -3, 'losses': -3, 'lost': -2,
    'decline': -2, 'declines': -2, 'declining': -2, 'declined': -2,
    'drop': -2, 'drops': -2, 'dropped': -2, 'dropping': -2,
    'fall': -2, 'falls': -2, 'fell': -2, 'falling': -2, 'fallen': -2,
    'plunge': -3, 'plunges': -3, 'plunged': -3, 'plunging': -3,
    'weak': -2, 'weakness': -3, 'weaker': -3, 'weakest': -3,
    'slump': -3, 'slumps': -3, 'slumped': -3, 'slumping': -3,
    'bearish': -3, 'negative': -2,
    'downgrade': -3, 'downgrades': -3, 'downgraded': -3, 'downgrading': -3,
    'warn': -2, 'warns': -2, 'warned': -2, 'warning': -2, 'warnings': -2,
    'deficit': -3, 'deficits': -3,
    'decrease': -2, 'decreases': -2, 'decreased': -2, 'decreasing': -2,
    'shrink': -2, 'shrinks': -2, 'shrunk': -2, 'shrinking': -2,
    'debt': -1, 'debts': -1,
    'lawsuit': -2, 'lawsuits': -2, 'litigation': -1,
    'sue': -2, 'sues': -2, 'sued': -2, 'suing': -2,
    'investigation': -2, 'investigations': -2, 'probe': -2, 'probes': -2, 'probed': -2,
    'fine': -2, 'fines': -2, 'fined': -2, 'fining': -2,
    'disappoint': -3, 'disappoints': -3, 'disappointed': -3, 'disappointing': -3, 'disappointment': -3,
    'miss': -2, 'misses': -2, 'missed': -2, 'missing': -2,
    'fail': -2, 'fails': -2, 'failed': -2, 'failing': -2, 'failure': -3, 'failures': -3,
    'sell': -2, 'sells': -2, 'selling': -2,
    'short': -1, 'shorts': -1,
    'bankruptcy': -4, 'bankrupt': -4,
    'collapse': -4, 'collapses': -4, 'collapsed': -4, 'collapsing': -4,
    'trouble': -2, 'troubles': -2, 'troubled': -2,
    'risk': -1, 'risks': -1, 'risky': -2,
    'underperform': -3, 'underperforms': -3, 'underperformed': -3, 'underperforming': -3,
    'contraction': -2, 'contract': -1, 'contracts': -1, 'contracted': -1,
    'slowdown': -2, 'slow': -1, 'slows': -1, 'slowed': -1, 'slowing': -2,
    'disruption': -2, 'disruptions': -2, 'disrupt': -1, 'disrupts': -1, 'disrupted': -1,
    'tariff': -2, 'tariffs': -2,
    'inflation': -1,
    'recession': -3, 'recessions': -3,
    'layoff': -2, 'layoffs': -2, 'cut': -1, 'cuts': -1, 'cutting': -1
};
// 3. Core NLP Engine methods
const tokenize = (text) => {
    // Pre-process common contractions to keep negative particles clean
    const preProcessed = text.toLowerCase()
        .replace(/n't\b/g, ' not')
        .replace(/'s\b/g, ' is')
        .replace(/'re\b/g, ' are')
        .replace(/'d\b/g, ' would')
        .replace(/'ll\b/g, ' will')
        .replace(/'ve\b/g, ' have')
        .replace(/'m\b/g, ' am');
    // Strip punctuation but keep letters, numbers, spaces, and hyphens (to preserve words like cost-cutting)
    const cleaned = preProcessed
        .replace(/[^\w\s-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    return cleaned.split(' ').filter(token => token.length > 0);
};
exports.tokenize = tokenize;
const analyzeSentiment = (text) => {
    const rawTokens = (0, exports.tokenize)(text);
    let accumulatedScore = 0;
    let negationCounter = 0;
    let boosterMultiplier = 1.0;
    const processedTokens = [];
    const positiveWords = [];
    const negativeWords = [];
    for (const token of rawTokens) {
        const isStopWord = exports.STOP_WORDS.has(token);
        const isNegation = exports.NEGATIONS.has(token);
        const isBooster = exports.BOOSTERS.hasOwnProperty(token);
        const isContrastive = exports.CONTRASTIVE_CONJUNCTIONS.has(token);
        // Filter stop-words, but make sure to retain syntactically significant shifters
        if (isStopWord && !isNegation && !isBooster && !isContrastive) {
            continue;
        }
        processedTokens.push(token);
        // Rule 3: Contrastive Conjunctions (but/however)
        if (isContrastive) {
            // Devalue previous clause score to shift dominance to the right
            accumulatedScore = accumulatedScore * 0.3;
            // Reset temporary modifiers
            negationCounter = 0;
            boosterMultiplier = 1.0;
            continue;
        }
        // Rule 1: Negations
        if (isNegation) {
            negationCounter = 3; // Active for this word and the next 2 words
            continue;
        }
        // Rule 2: Valence Boosters
        if (isBooster) {
            boosterMultiplier = exports.BOOSTERS[token];
            continue;
        }
        // Evaluate weight from Lexicon
        if (exports.FINANCIAL_LEXICON.hasOwnProperty(token)) {
            let weight = exports.FINANCIAL_LEXICON[token];
            // Apply negation if active
            if (negationCounter > 0) {
                weight = weight * -1.0;
                negationCounter--;
            }
            // Apply booster scaling
            weight = weight * boosterMultiplier;
            boosterMultiplier = 1.0; // Reset after use
            accumulatedScore += weight;
            if (weight > 0) {
                positiveWords.push(token);
            }
            else if (weight < 0) {
                negativeWords.push(token);
            }
        }
        else {
            // Normal word: decrement negation counter if active
            if (negationCounter > 0) {
                negationCounter--;
            }
        }
    }
    // Hyperbolic Tangent Normalization to map score smoothly to [-1.0, 1.0]
    const score = Math.tanh(accumulatedScore / 3.0);
    // Assign label based on score thresholds
    let label = 'Neutral';
    if (score >= 0.5) {
        label = 'Strongly Bullish';
    }
    else if (score >= 0.15) {
        label = 'Bullish';
    }
    else if (score <= -0.5) {
        label = 'Strongly Bearish';
    }
    else if (score <= -0.15) {
        label = 'Bearish';
    }
    return {
        score: parseFloat(score.toFixed(3)),
        label,
        positiveWords: Array.from(new Set(positiveWords)),
        negativeWords: Array.from(new Set(negativeWords)),
        processedTokens,
        rawScore: accumulatedScore
    };
};
exports.analyzeSentiment = analyzeSentiment;
// 4. Mock data in case API key is missing
const MOCK_NEWS_REGISTRY = {
    AAPL: [
        {
            headline: 'Apple reports blockbuster Q2 earnings with record iPhone sales, beating consensus estimates',
            summary: 'Apple Inc. reported quarterly revenue of $94.8 billion, exceeding expectations led by strong iPhone sales and record Services growth. Profit margins remained very strong.',
            source: 'Bloomberg',
            datetime: Math.floor(Date.now() / 1000) - 3600
        },
        {
            headline: 'Apple faces regulatory pressure in Europe over App Store dominance, antitrust investigation launched',
            summary: 'The European Commission has opened an in-depth investigation into Apple Pay and App Store rules. Critics warn that antitrust probes could lead to massive fines or downgrades.',
            source: 'Reuters',
            datetime: Math.floor(Date.now() / 1000) - 7200
        },
        {
            headline: 'Apple announces new partnership with OpenAI to integrate advanced AI features into iOS',
            summary: 'Apple is planning a deep integration of generative artificial intelligence features, marking an innovative recovery in its virtual assistant software and boosting product appeal.',
            source: 'TechCrunch',
            datetime: Math.floor(Date.now() / 1000) - 14400
        },
        {
            headline: 'Supply chain disruption slightly delays Apple upcoming OLED iPad production',
            summary: 'Production delays for high-end iPad displays could slightly hurt short-term product availability, but analysts do not expect any long-term decline in overall sales.',
            source: 'Nikkei Asia',
            datetime: Math.floor(Date.now() / 1000) - 28800
        },
        {
            headline: 'Analysts upgrade Apple stock to Buy, citing strong Services revenue growth',
            summary: 'Multiple investment firms upgraded Apple targets today, expressing optimism over recurring revenue and high customer retention. Stock price climbs.',
            source: 'MarketWatch',
            datetime: Math.floor(Date.now() / 1000) - 43200
        }
    ],
    TSLA: [
        {
            headline: 'Tesla delivery numbers exceed expectations in China, stock surges 5%',
            summary: 'Tesla delivered a record number of vehicles in China last month, showing massive growth despite intense competition in the regional EV market.',
            source: 'CNBC',
            datetime: Math.floor(Date.now() / 1000) - 1800
        },
        {
            headline: 'Tesla recalls 100k vehicles due to steering software issue, safety probe initiated',
            summary: 'Tesla has issued a safety recall for vehicles to patch a power steering software bug. Federal regulators warned that failure to update could pose driving risks.',
            source: 'Reuters',
            datetime: Math.floor(Date.now() / 1000) - 5400
        },
        {
            headline: 'Elon Musk promises unveiling of self-driving Robotaxi by late summer',
            summary: 'Musk confirmed Tesla is dedicating its primary engineering resources to next-generation autonomous driving platforms, boosting investor optimism.',
            source: 'TechCrunch',
            datetime: Math.floor(Date.now() / 1000) - 10800
        },
        {
            headline: 'Competition intensifies in EV sector as rival brands drop prices drastically',
            summary: 'EV rivals are launching cheap models and cutting prices to win market share, posing a threat that could shrink Tesla profit margins or lead to a slowdown in sales.',
            source: 'Bloomberg',
            datetime: Math.floor(Date.now() / 1000) - 21600
        },
        {
            headline: 'Tesla plans massive expansion of its Texas Gigafactory to boost battery production',
            summary: 'Tesla plans to invest over $1 billion to expand its Austin manufacturing site, creating new capacity to build 4680 battery cells and accelerate vehicle assembly.',
            source: 'Electrek',
            datetime: Math.floor(Date.now() / 1000) - 32400
        }
    ],
    NVDA: [
        {
            headline: 'NVIDIA chips sell out as demand for generative AI models reaches all-time high',
            summary: 'Demand for NVIDIA H100 and Blackwell processors skyrocketed as technology companies continue to invest heavily in deep learning infrastructure.',
            source: 'VentureBeat',
            datetime: Math.floor(Date.now() / 1000) - 1200
        },
        {
            headline: 'NVIDIA introduces next-generation Blackwell architecture, promising massive speedups',
            summary: 'At its developer conference, NVIDIA revealed the Blackwell GPU series, claiming a massive breakthrough in computational efficiency and training speeds.',
            source: 'Wired',
            datetime: Math.floor(Date.now() / 1000) - 3600
        },
        {
            headline: 'Supply constraints could limit NVIDIA short-term growth, warn analysts',
            summary: 'While order books are full, chip fabrication capacity bottlenecks could slightly slow down shipping speeds next quarter, presenting a minor risk.',
            source: 'Financial Times',
            datetime: Math.floor(Date.now() / 1000) - 18000
        },
        {
            headline: 'Competitor reveals new AI accelerator, but NVIDIA maintains dominant market share',
            summary: 'AMD launched its latest AI chipset today, but analysts note it fails to beat NVIDIA software ecosystem, leaving NVIDIA leadership unchallenged.',
            source: 'Forbes',
            datetime: Math.floor(Date.now() / 1000) - 25200
        },
        {
            headline: 'NVIDIA revenue skyrockets 200% year-over-year, outperforming all expectations',
            summary: 'NVIDIA reported financial results that beat Wall Street forecasts across the board, with profits soaring and guidance pointing to stronger growth.',
            source: 'WSJ',
            datetime: Math.floor(Date.now() / 1000) - 36000
        }
    ]
};
const DEFAULT_MOCK_NEWS = (ticker) => [
    {
        headline: `${ticker} announces new cost-cutting measures, hoping to increase profit margins next quarter`,
        summary: `Faced with minor headwinds, ${ticker} has launched a structural program to streamline operations and boost productivity, which should expand earnings.`,
        source: 'Business Wire',
        datetime: Math.floor(Date.now() / 1000) - 7200
    },
    {
        headline: `${ticker} earnings report fails to impress, stock falls slightly in after-hours trading`,
        summary: `${ticker} posted revenue that missed target forecasts, leading to concerns of a growth slowdown and a slight decline in analyst confidence.`,
        source: 'MarketWatch',
        datetime: Math.floor(Date.now() / 1000) - 18000
    },
    {
        headline: `Board approves new dividend payment, signaling confidence in long-term cash flow`,
        summary: `The directors of ${ticker} declared a quarterly cash dividend of $0.25 per share, representing a strong recovery in shareholder returns.`,
        source: 'GlobeNewswire',
        datetime: Math.floor(Date.now() / 1000) - 32400
    },
    {
        headline: `Patent dispute resolved in out-of-court settlement, removing risk for investors`,
        summary: `A long-standing litigation against ${ticker} has been dismissed under mutual agreement terms, fully eliminating a major risk factor.`,
        source: 'IP News',
        datetime: Math.floor(Date.now() / 1000) - 57600
    },
    {
        headline: `CEO warns of macro headwinds but remains optimistic about product pipeline`,
        summary: `Speaking at an investor conference, the executive acknowledged some supply chain disruption but emphasized that next-generation releases will outperform expectations.`,
        source: 'Reuters',
        datetime: Math.floor(Date.now() / 1000) - 86400
    }
];
// 5. Fetch news and calculate sentiment
const getTickerSentiment = async (ticker) => {
    const symbol = ticker.toUpperCase();
    let rawNews = [];
    if (!API_KEY) {
        console.log(`[SENTIMENT] No FINNHUB_API_KEY. Using mock news for ${symbol}`);
        rawNews = MOCK_NEWS_REGISTRY[symbol] || DEFAULT_MOCK_NEWS(symbol);
    }
    else {
        try {
            // Calculate date range: past 30 days
            const toDate = new Date();
            const fromDate = new Date();
            fromDate.setDate(toDate.getDate() - 30);
            const formatDate = (date) => {
                const yyyy = date.getFullYear();
                const mm = String(date.getMonth() + 1).padStart(2, '0');
                const dd = String(date.getDate()).padStart(2, '0');
                return `${yyyy}-${mm}-${dd}`;
            };
            const from = formatDate(fromDate);
            const to = formatDate(toDate);
            const response = await axios_1.default.get(`${FINNHUB_BASE_URL}/company-news`, {
                params: {
                    symbol,
                    from,
                    to,
                    token: API_KEY
                }
            });
            if (Array.isArray(response.data)) {
                // Sort by datetime descending and slice to 10 articles
                rawNews = response.data
                    .sort((a, b) => (b.datetime || 0) - (a.datetime || 0))
                    .slice(0, 10);
            }
        }
        catch (error) {
            console.error(`[SENTIMENT] Error fetching Finnhub news for ${symbol}:`, error.message);
            // Fallback to mock news on API error so trading terminal remains functional
            rawNews = MOCK_NEWS_REGISTRY[symbol] || DEFAULT_MOCK_NEWS(symbol);
        }
    }
    // Analyze each article
    const analyzedNews = rawNews.map((article, idx) => {
        // Combine headline and summary for sentiment analysis to get richer text context
        const fullText = `${article.headline}. ${article.summary || ''}`;
        const sentiment = (0, exports.analyzeSentiment)(fullText);
        return {
            id: article.id || idx,
            datetime: article.datetime,
            headline: article.headline,
            summary: article.summary,
            source: article.source,
            url: article.url || '#',
            sentiment
        };
    });
    // Calculate aggregated score
    if (analyzedNews.length === 0) {
        return {
            ticker: symbol,
            overallScore: 0,
            overallLabel: 'Neutral',
            articlesCount: 0,
            articles: []
        };
    }
    const sumScores = analyzedNews.reduce((sum, item) => sum + item.sentiment.score, 0);
    const averageScore = sumScores / analyzedNews.length;
    let overallLabel = 'Neutral';
    if (averageScore >= 0.5) {
        overallLabel = 'Strongly Bullish';
    }
    else if (averageScore >= 0.15) {
        overallLabel = 'Bullish';
    }
    else if (averageScore <= -0.5) {
        overallLabel = 'Strongly Bearish';
    }
    else if (averageScore <= -0.15) {
        overallLabel = 'Bearish';
    }
    return {
        ticker: symbol,
        overallScore: parseFloat(averageScore.toFixed(3)),
        overallLabel,
        articlesCount: analyzedNews.length,
        articles: analyzedNews
    };
};
exports.getTickerSentiment = getTickerSentiment;
