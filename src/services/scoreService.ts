import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

export interface Score {
  id: string | number;
  teamA: string;
  teamB: string;
  scoreA: number | string;
  scoreB: number | string;
  status: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface LeagueScores {
  leagueName: string;
  matches: Score[];
}

export interface MatchDetails {
  headToHead: string;
  keyPlayers: { name: string; stat: string }[];
  timeline: { time: string; event: string }[];
  prediction: string;
  aiPrediction: {
    predictedScore: string;
    confidence: number;
    analysis: string;
    historicalFactors: string[];
  };
}

export interface Article {
  id: string;
  title: string;
  category: string;
  date: string;
  image: string;
  excerpt: string;
}

const articleSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING },
      title: { type: Type.STRING },
      category: { type: Type.STRING },
      date: { type: Type.STRING },
      image: { type: Type.STRING },
      excerpt: { type: Type.STRING }
    },
    required: ["id", "title", "category", "date", "image", "excerpt"]
  }
};

const matchDetailsSchema = {
  type: Type.OBJECT,
  properties: {
    headToHead: { type: Type.STRING },
    keyPlayers: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          stat: { type: Type.STRING }
        },
        required: ["name", "stat"]
      }
    },
    timeline: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          time: { type: Type.STRING },
          event: { type: Type.STRING }
        },
        required: ["time", "event"]
      }
    },
    prediction: { type: Type.STRING },
    aiPrediction: {
      type: Type.OBJECT,
      properties: {
        predictedScore: { type: Type.STRING },
        confidence: { type: Type.NUMBER },
        analysis: { type: Type.STRING },
        historicalFactors: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      },
      required: ["predictedScore", "confidence", "analysis", "historicalFactors"]
    }
  },
  required: ["headToHead", "keyPlayers", "timeline", "prediction", "aiPrediction"]
};

// In-memory cache to make repeated requests instant
const CACHE: Record<string, { data: any, timestamp: number }> = {};
const CACHE_TTL = 300000; // 5 minutes cache default

// Simple queue to serialize Gemini API requests and avoid 429 Rate Limit errors
let isRequestPending = false;
const requestQueue: (() => Promise<void>)[] = [];

async function enqueueRequest<T>(requestFn: () => Promise<T>, retries = 3, backoff = 2000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    requestQueue.push(async () => {
      let lastError: any;
      for (let i = 0; i < retries; i++) {
        try {
          const result = await requestFn();
          resolve(result);
          return;
        } catch (error: any) {
          lastError = error;
          const errorText = error instanceof Error ? error.message : JSON.stringify(error);
          if (errorText.includes("429") || errorText.includes("RESOURCE_EXHAUSTED")) {
            console.warn(`Rate limit hit. Retrying in ${backoff}ms... (Attempt ${i + 1}/${retries})`);
            await new Promise(r => setTimeout(r, backoff));
            backoff *= 2; // Exponential backoff
            continue;
          }
          reject(error);
          return;
        }
      }
      reject(lastError);
    });
    processQueue();
  });
}

async function processQueue() {
  if (isRequestPending || requestQueue.length === 0) return;
  isRequestPending = true;
  
  const nextRequest = requestQueue.shift();
  if (nextRequest) {
    try {
      await nextRequest();
    } finally {
      // Add a small delay between requests to be safe with rate limits
      setTimeout(() => {
        isRequestPending = false;
        processQueue();
      }, 1000);
    }
  } else {
    isRequestPending = false;
  }
}

const leagueSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      leagueName: { type: Type.STRING },
      matches: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            teamA: { type: Type.STRING },
            teamB: { type: Type.STRING },
            scoreA: { type: Type.STRING },
            scoreB: { type: Type.STRING },
            status: { type: Type.STRING }
          },
          required: ["teamA", "teamB", "scoreA", "scoreB", "status"]
        }
      }
    },
    required: ["leagueName", "matches"]
  }
};

export async function fetchFixtures(sport: 'football' | 'basketball' | 'motorsport' = 'football', date?: string): Promise<LeagueScores[]> {
  const cacheKey = `fixtures_${sport}_${date || 'today'}`;
  
  // Try localStorage first
  const stored = localStorage.getItem(cacheKey);
  if (stored) {
    try {
      const { data, timestamp } = JSON.parse(stored);
      if (Date.now() - timestamp < CACHE_TTL) {
        return data;
      }
    } catch (e) {
      console.warn("Error parsing cached fixtures", e);
    }
  }

  if (CACHE[cacheKey] && Date.now() - CACHE[cacheKey].timestamp < CACHE_TTL) {
    return CACHE[cacheKey].data;
  }

  try {
    let url = "https://www.livescore.com/en/";
    let promptSport = "soccer";
    if (sport === 'basketball') {
      url = "https://www.livescore.com/en/basketball/";
      promptSport = "basketball";
    } else if (sport === 'motorsport') {
      url = "https://www.livescore.com/en/";
      promptSport = "motorsport";
    }

    const datePrompt = date ? `for the date ${date}` : "for today and upcoming days";

    const response = await enqueueRequest(() => ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Search Google and extract ALL upcoming scheduled match fixtures ${datePrompt} for ${promptSport} from ${url} and other reliable sources. Group them by league. For each match, include teamA, teamB, scoreA (use "-"), scoreB (use "-"), status (e.g., "15:00" or "Tomorrow 15:00"). Return a JSON array of league objects. IMPORTANT: Do not lookup more than 5 URLs.`,
      config: {
        tools: [{ urlContext: {} }, { googleSearch: {} }],
        toolConfig: { includeServerSideToolInvocations: true },
        responseMimeType: "application/json",
        responseSchema: leagueSchema,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      },
    }));

    const text = response.text;
    if (!text) return [];
    const parsedData = JSON.parse(text);
    
    const cacheEntry = { data: parsedData, timestamp: Date.now() };
    CACHE[cacheKey] = cacheEntry;
    localStorage.setItem(cacheKey, JSON.stringify(cacheEntry));
    
    return parsedData;
  } catch (error) {
    console.error("Error fetching fixtures:", error);
    return [];
  }
}

export async function fetchDetailedLiveScores(sport: 'football' | 'basketball' | 'motorsport' = 'football'): Promise<LeagueScores[]> {
  const cacheKey = `scores_${sport}`;
  
  // Try localStorage first
  const stored = localStorage.getItem(cacheKey);
  if (stored) {
    try {
      const { data, timestamp } = JSON.parse(stored);
      // Live scores refresh more often - 2 minutes
      if (Date.now() - timestamp < 120000) {
        return data;
      }
    } catch (e) {
      console.warn("Error parsing cached live scores", e);
    }
  }

  if (CACHE[cacheKey] && Date.now() - CACHE[cacheKey].timestamp < 60000) {
    return CACHE[cacheKey].data;
  }

  try {
    let url = "https://www.soccer24.com/";
    let promptSport = "soccer";
    if (sport === 'basketball') {
      url = "https://www.livescore.com/en/basketball/";
      promptSport = "basketball";
    } else if (sport === 'motorsport') {
      url = "https://www.livescore.com/en/";
      promptSport = "motorsport";
    }

    const response = await enqueueRequest(() => ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Extract ALL available live, finished, and scheduled ${promptSport} scores from ${url}. Group them by league. For each match, include teamA, teamB, scoreA, scoreB, status. Return a JSON array of league objects. IMPORTANT: Do not lookup more than 5 URLs.`,
      config: {
        tools: [{ urlContext: {} }],
        responseMimeType: "application/json",
        responseSchema: leagueSchema,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      },
    }));

    const text = response.text;
    if (!text) return [];

    const leagues = JSON.parse(text);
    const parsedData = leagues.map((l: any, lIndex: number) => ({
      leagueName: l.leagueName,
      matches: l.matches.map((m: any, mIndex: number) => ({
        ...m,
        id: `live-${lIndex}-${mIndex}`,
      })),
    }));
    
    const cacheEntry = { data: parsedData, timestamp: Date.now() };
    CACHE[cacheKey] = cacheEntry;
    localStorage.setItem(cacheKey, JSON.stringify(cacheEntry));
    
    return parsedData;
  } catch (error) {
    console.error("Error fetching detailed live scores:", error);
    return [];
  }
}

export function isMatchFinished(status: string): boolean {
  const s = status.toUpperCase();
  return s === 'FINAL' || s === 'FT' || s.includes('FINISHED') || s.includes('POSTPONED') || s.includes('CANCELLED');
}

export async function fetchMatchDetails(teamA: string, teamB: string, sport: string, status?: string): Promise<MatchDetails | null> {
  // Skip AI predictions for finished matches
  if (status && isMatchFinished(status)) {
    return null;
  }

  const cacheKey = `match_details_${sport}_${teamA}_${teamB}`;
  
  // Try to get from localStorage first for persistence across refreshes
  const stored = localStorage.getItem(cacheKey);
  if (stored) {
    try {
      const { data, timestamp } = JSON.parse(stored);
      // 5 minutes = 300,000 milliseconds
      if (Date.now() - timestamp < 300000) {
        return data as MatchDetails;
      }
    } catch (e) {
      console.warn("Error parsing cached match details", e);
    }
  }

  // Fallback to in-memory cache if localStorage fails or is empty
  if (CACHE[cacheKey] && Date.now() - CACHE[cacheKey].timestamp < 300000) {
    return CACHE[cacheKey].data as MatchDetails;
  }

  try {
    const response = await enqueueRequest(() => ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Search Google for the latest historical performance and head-to-head data for ${teamA} vs ${teamB} in ${sport}. 
      Provide a detailed pre-match or live analysis. 
      Include:
      1. A brief head-to-head summary.
      2. 2-3 key players with a notable stat each.
      3. A short timeline of recent events or expected milestones.
      4. A quick summary prediction.
      5. A detailed AI Prediction object with a predicted score (e.g. "2-1"), confidence level (0-1), a deep analysis paragraph, and 3 key historical factors that influenced this prediction.`,
      config: {
        tools: [{ googleSearch: {} }],
        toolConfig: { includeServerSideToolInvocations: true },
        responseMimeType: "application/json",
        responseSchema: matchDetailsSchema,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      }
    }));

    const text = response.text;
    if (!text) return null;
    const parsedData = JSON.parse(text);
    
    // Update both caches
    const cacheEntry = { data: parsedData, timestamp: Date.now() };
    CACHE[cacheKey] = cacheEntry;
    localStorage.setItem(cacheKey, JSON.stringify(cacheEntry));
    
    return parsedData;
  } catch (error) {
    console.error("Error fetching match details:", error);
    return null;
  }
}

export async function fetchTopStories(): Promise<Article[]> {
  const stored = localStorage.getItem('scoreboard_top_stories');
  if (stored) {
    const articles = JSON.parse(stored);
    if (articles.length >= 10) return articles;
  }

  try {
    const response = await enqueueRequest(() => ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Search Google Trends for the top 10 current trending sports news stories today. 6 stories MUST be about FOOTBALL/SOCCER, and 4 stories MUST be about other sports (BASKETBALL, MOTORSPORT, TENNIS, etc.). Return a JSON array of 10 articles. For the image, use 'https://picsum.photos/seed/{keyword}/1200/800' where keyword is a single word related to the story. Categories must be one of: FOOTBALL, BASKETBALL, MOTORSPORT, TENNIS, or OTHER. Keep excerpts under 100 characters. Date should be in 'MMM DD' format (e.g., 'APR 01').",
      config: {
        tools: [{ googleSearch: {} }],
        toolConfig: { includeServerSideToolInvocations: true },
        responseMimeType: "application/json",
        responseSchema: articleSchema,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      },
    }));

    const text = response.text;
    if (!text) return [];
    const articles = JSON.parse(text);
    if (articles && articles.length > 0) {
      localStorage.setItem('scoreboard_top_stories', JSON.stringify(articles));
      return articles;
    }
    return [];
  } catch (error) {
    console.error("Error fetching top stories:", error);
    return [];
  }
}
