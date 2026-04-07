import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Menu, Search, User, Play, Trophy, Activity, Zap, Sun, Moon, RefreshCw, ChevronRight, Filter, Calendar, LayoutGrid, List, X, Share2 } from 'lucide-react';
import { cn } from './lib/utils';
import { fetchDetailedLiveScores, fetchFixtures, fetchMatchDetails, fetchTopStories, Score, LeagueScores, MatchDetails, Article } from './services/scoreService';

const DEFAULT_SCORES: Score[] = [
  { id: 1, teamA: 'LAL', teamB: 'GSW', scoreA: 112, scoreB: 108, status: 'FINAL' },
  { id: 2, teamA: 'MCF', teamB: 'BAR', scoreA: 2, scoreB: 1, status: '84\'' },
  { id: 3, teamA: 'NYK', teamB: 'BOS', scoreA: 98, scoreB: 102, status: 'Q4' },
  { id: 4, teamA: 'LIV', teamB: 'ARS', scoreA: 0, scoreB: 0, status: 'LIVE' },
  { id: 5, teamA: 'CHI', teamB: 'MIA', scoreA: 115, scoreB: 110, status: 'FINAL' },
];

const MOCK_LEAGUES_FOOTBALL: LeagueScores[] = [
  {
    leagueName: "PREMIER LEAGUE",
    matches: [
      { id: 'p1', teamA: 'ARSENAL', teamB: 'LIVERPOOL', scoreA: 2, scoreB: 2, status: '75\'' },
      { id: 'p2', teamA: 'MAN CITY', teamB: 'CHELSEA', scoreA: 1, scoreB: 0, status: 'HT' },
    ]
  },
  {
    leagueName: "LALIGA",
    matches: [
      { id: 'l1', teamA: 'REAL MADRID', teamB: 'BARCELONA', scoreA: 3, scoreB: 1, status: 'FINAL' },
      { id: 'l2', teamA: 'ATLETICO', teamB: 'SEVILLA', scoreA: 0, scoreB: 0, status: '12\'' },
    ]
  }
];

const MOCK_LEAGUES_BASKETBALL: LeagueScores[] = [
  {
    leagueName: "NBA",
    matches: [
      { id: 'b1', teamA: 'LAKERS', teamB: 'WARRIORS', scoreA: 112, scoreB: 108, status: 'FINAL' },
      { id: 'b2', teamA: 'CELTICS', teamB: 'KNICKS', scoreA: 88, scoreB: 82, status: 'Q4' },
    ]
  }
];

const MOCK_LEAGUES_MOTORSPORT: LeagueScores[] = [
  {
    leagueName: "FORMULA 1",
    matches: [
      { id: 'm1', teamA: 'VERSTAPPEN', teamB: 'NORRIS', scoreA: '1st', scoreB: '2nd', status: 'Lap 45/52' },
      { id: 'm2', teamA: 'LECLERC', teamB: 'SAINZ', scoreA: '3rd', scoreB: '4th', status: 'Lap 45/52' },
    ]
  }
];

const getMockLeagues = (sport: string) => {
  if (sport === 'basketball') return MOCK_LEAGUES_BASKETBALL;
  if (sport === 'motorsport') return MOCK_LEAGUES_MOTORSPORT;
  return MOCK_LEAGUES_FOOTBALL;
};

const DEFAULT_ARTICLES: Article[] = [
  {
    id: '01',
    title: 'SCOREBOARD EXCLUSIVE: MBAPPÉ\'S NEW ERA',
    category: 'FOOTBALL',
    date: 'APR 01',
    image: 'https://picsum.photos/seed/mbappe/1200/800',
    excerpt: 'How the world\'s most clinical striker is redefining the scoreboard in the modern game.'
  },
  {
    id: '02',
    title: 'STAT BOARD: THE ANALYTICS REVOLUTION',
    category: 'BASKETBALL',
    date: 'MAR 31',
    image: 'https://picsum.photos/seed/basketball/1200/800',
    excerpt: 'Why the mid-range jumper is dying and what the scoreboard says about the future of the NBA.'
  },
  {
    id: '03',
    title: 'TRACK BOARD: THE AERO WAR',
    category: 'MOTORSPORT',
    date: 'MAR 30',
    image: 'https://picsum.photos/seed/f1/1200/800',
    excerpt: 'Inside the wind tunnels of Milton Keynes where milliseconds are won and lost on the leaderboard.'
  },
  {
    id: '04',
    title: 'COURT BOARD: THE NEXT GENERATION',
    category: 'TENNIS',
    date: 'MAR 29',
    image: 'https://picsum.photos/seed/tennis/1200/800',
    excerpt: 'Alcaraz and Sinner are here. Is the era of the Big Three officially over on the scoreboard?'
  },
  {
    id: '05',
    title: 'GREEN BOARD: THE MASTERS PREVIEW',
    category: 'OTHER',
    date: 'MAR 28',
    image: 'https://picsum.photos/seed/golf/1200/800',
    excerpt: 'Who will take home the green jacket this year? A look at the top contenders on the leaderboard.'
  }
];

const ScoreTicker = React.memo(({ scores, isLoading, onRefresh }: { scores: Score[], isLoading: boolean, onRefresh: () => void }) => {
  return (
    <div className="bg-accent text-white py-2 overflow-hidden border-b border-black/10 relative group">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 flex items-center gap-2 bg-accent px-2 py-1 shadow-[10px_0_20px_rgba(255,62,0,1)]">
        <Zap size={12} className="fill-white" />
        <span className="font-mono text-[8px] font-black uppercase tracking-tighter">AI LIVE</span>
      </div>
      <div className="marquee-container pl-16">
        <div className="marquee-content flex gap-8 md:gap-12 items-center px-4">
          {(scores.length > 0 ? [...scores, ...scores] : [...DEFAULT_SCORES, ...DEFAULT_SCORES]).map((score, i) => (
            <div key={`${score.id}-${i}`} className="flex items-center gap-3 md:gap-4 font-mono text-[10px] md:text-xs font-bold whitespace-nowrap">
              <span className="opacity-50 text-[8px] md:text-[10px]">{score.status}</span>
              <span>{score.teamA} {score.scoreA} &mdash; {score.scoreB} {score.teamB}</span>
              <div className="w-1 h-1 bg-white rounded-full opacity-30" />
            </div>
          ))}
        </div>
      </div>
      <button 
        onClick={onRefresh}
        disabled={isLoading}
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 p-1 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <RefreshCw size={14} className={cn(isLoading && "animate-spin")} />
      </button>
    </div>
  );
});

const ArticleRow: React.FC<{ article: Article; index: number; onReadMore: (article: Article) => void }> = React.memo(({ article, index, onReadMore }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="data-row group relative overflow-hidden"
      onClick={() => onReadMore(article)}
    >
      <span className="data-value text-accent font-bold">{article.id}</span>
      <div className="flex flex-col flex-1">
        <h3 className="text-lg md:text-xl font-display uppercase tracking-tight group-hover:pl-2 transition-all duration-300">
          {article.title}
        </h3>
        <span className="text-[9px] md:text-[10px] uppercase tracking-widest opacity-50 font-bold mt-1">{article.category}</span>
      </div>
      <span className="data-value text-right hidden md:block mr-8">{article.date}</span>
      
      <div className="flex items-center gap-4">
        <motion.button
          initial={{ opacity: 0, x: 20 }}
          whileHover={{ scale: 1.05 }}
          className="hidden group-hover:flex items-center gap-2 bg-accent text-white px-4 py-2 font-mono text-[10px] uppercase tracking-widest font-bold transition-all"
          onClick={(e) => {
            e.stopPropagation();
            onReadMore(article);
          }}
        >
          Read More <ArrowUpRight size={14} />
        </motion.button>
        <div className="w-10 h-10 rounded-full border border-border flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-colors shrink-0">
          <ArrowUpRight size={20} />
        </div>
      </div>
    </motion.div>
  );
});

const ArticleDetail = ({ article, onClose }: { article: Article, onClose: () => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen pt-32 pb-24 px-6 max-w-4xl mx-auto"
    >
      <button 
        onClick={onClose}
        className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest font-bold mb-12 hover:text-accent transition-colors"
      >
        <X size={16} /> Back to Feed
      </button>

      <div className="space-y-8">
        <div className="space-y-4">
          <span className="bg-accent text-white px-4 py-2 font-mono text-xs font-black uppercase tracking-[0.2em] inline-block">
            {article.category}
          </span>
          <h1 className="text-4xl md:text-7xl font-display uppercase leading-[0.9] tracking-tighter">
            {article.title}
          </h1>
          <div className="flex items-center gap-4 font-mono text-xs opacity-50 uppercase tracking-widest">
            <span>{article.date}</span>
            <span>&bull;</span>
            <span>By Scoreboard Editorial</span>
          </div>
        </div>

        <div className="aspect-video overflow-hidden border border-border">
          <img 
            src={article.image} 
            alt={article.title}
            className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="prose prose-invert max-w-none">
          <p className="text-xl font-mono uppercase tracking-tight opacity-80 leading-relaxed border-l-4 border-accent pl-8 py-4">
            {article.excerpt}
          </p>
          <div className="space-y-6 font-sans text-lg leading-relaxed opacity-70 mt-12">
            <p>
              In a world where every millisecond counts and every stat is scrutinized, the landscape of professional sports is shifting faster than ever. From the high-stakes negotiations in the transfer market to the cutting-edge analytics driving performance on the court, Scoreboard News brings you the inside track on the stories that matter.
            </p>
            <p>
              Our deep-dive analysis reveals the hidden patterns behind the scores. Whether it's the aerodynamic innovations in Formula 1 or the tactical masterclasses in the Premier League, we explore the intersection of technology, talent, and triumph.
            </p>
            <p>
              Stay tuned as we continue to track these developments in real-time, providing you with the insights you need to stay ahead of the game.
            </p>
          </div>
        </div>

        <div className="pt-12 border-t border-border flex justify-between items-center">
          <div className="flex gap-4">
            <button className="p-3 border border-border hover:bg-accent hover:text-white transition-all">
              <Share2 size={20} />
            </button>
            <button className="p-3 border border-border hover:bg-accent hover:text-white transition-all">
              <Trophy size={20} />
            </button>
          </div>
          <button className="bg-accent text-white px-8 py-4 font-display text-xl uppercase tracking-tight hover:scale-105 transition-transform">
            Join the Discussion
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const CalendarWidget = ({ onDateSelect, selectedDate }: { onDateSelect: (date: string) => void, selectedDate: string }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const days = [];
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const numDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  for (let i = 0; i < startDay; i++) {
    days.push(<div key={`empty-${i}`} className="p-2" />);
  }

  for (let d = 1; d <= numDays; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isSelected = selectedDate === dateStr;
    const isToday = new Date().toISOString().split('T')[0] === dateStr;

    days.push(
      <button
        key={d}
        onClick={() => onDateSelect(dateStr)}
        className={cn(
          "p-2 font-mono text-[10px] transition-all hover:bg-accent hover:text-white border border-transparent",
          isSelected ? "bg-accent text-white" : "bg-white/5",
          isToday && !isSelected && "border-accent text-accent"
        )}
      >
        {d}
      </button>
    );
  }

  const monthNames = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];

  return (
    <div className="bg-glass border border-border p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h4 className="font-display text-lg uppercase tracking-tight">{monthNames[month]} {year}</h4>
        <div className="flex gap-2">
          <button onClick={() => setCurrentMonth(new Date(year, month - 1))} className="p-1 hover:text-accent"><ChevronRight size={16} className="rotate-180" /></button>
          <button onClick={() => setCurrentMonth(new Date(year, month + 1))} className="p-1 hover:text-accent"><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center font-mono text-[8px] opacity-50 mb-2">
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => <div key={d}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days}
      </div>
    </div>
  );
};

const MatchModal = ({ match, sport, onClose }: { match: Score, sport: string, onClose: () => void }) => {
  const [details, setDetails] = useState<MatchDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    fetchMatchDetails(match.teamA, match.teamB, sport, match.status)
      .then(data => {
        if (!data) {
          setError("Analysis temporarily unavailable due to high demand. Please try again in a few minutes.");
        }
        setDetails(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Match details error:", err);
        setError("Unable to connect to AI Analysis engine. Please check your connection.");
        setLoading(false);
      });
  }, [match, sport]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-bg/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-ink text-bg w-full max-w-2xl border border-border overflow-hidden relative max-h-[90vh] flex flex-col"
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors z-10">
          <X size={24} />
        </button>
        <div className="p-4 md:p-8 border-b border-white/10 shrink-0">
          <div className="flex flex-col md:flex-row justify-between items-start mb-4 gap-4">
            <div className="font-mono text-[10px] md:text-xs font-bold text-accent uppercase tracking-widest">{match.status}</div>
            <div className="flex flex-wrap gap-2">
              {details?.aiPrediction && !(match.status === 'FINAL' || match.status === 'FT' || match.status.toLowerCase().includes('finished')) && (
                <button 
                  onClick={() => {
                    const shareText = `AI Prediction for ${match.teamA} vs ${match.teamB}: ${details.aiPrediction.predictedScore}. Confidence: ${Math.round(details.aiPrediction.confidence * 100)}%. Analysis: ${details.aiPrediction.analysis}`;
                    if (navigator.share) {
                      navigator.share({
                        title: 'Scoreboard News AI Prediction',
                        text: shareText,
                        url: window.location.href
                      }).catch(console.error);
                    } else {
                      navigator.clipboard.writeText(shareText);
                      alert('Prediction copied to clipboard!');
                    }
                  }}
                  className="flex items-center gap-2 px-3 py-1 bg-accent/10 border border-accent/30 text-accent font-mono text-[9px] font-bold uppercase tracking-widest hover:bg-accent hover:text-white transition-all rounded-sm"
                >
                  <Share2 size={12} /> Share Prediction
                </button>
              )}
              {(match.scoreA === '-' || match.scoreA === '?' || !match.status.match(/\d+'|HT|LIVE|FINAL|FT|Q\d|Lap/)) && (
                <button 
                  onClick={() => {
                    const title = `${match.teamA} vs ${match.teamB} (${sport.toUpperCase()})`;
                    const detailsText = `Match details for ${match.teamA} vs ${match.teamB}. Status: ${match.status}`;
                    let startDate = new Date();
                    const status = match.status.toUpperCase();
                    if (status.includes('TOMORROW')) {
                      startDate.setDate(startDate.getDate() + 1);
                      const timeMatch = status.match(/(\d{1,2}):(\d{2})/);
                      if (timeMatch) startDate.setHours(parseInt(timeMatch[1]), parseInt(timeMatch[2]), 0);
                    } else if (status.match(/[A-Z]{3} \d{1,2}/)) {
                      const months: {[key: string]: number} = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
                      const monthMatch = status.match(/([A-Z]{3}) (\d{1,2})/);
                      if (monthMatch) {
                        startDate.setMonth(months[monthMatch[1]]);
                        startDate.setDate(parseInt(monthMatch[2]));
                        const timeMatch = status.match(/(\d{1,2}):(\d{2})/);
                        if (timeMatch) startDate.setHours(parseInt(timeMatch[1]), parseInt(timeMatch[2]), 0);
                      }
                    } else if (status.match(/\d{1,2}:\d{2}/)) {
                      const timeMatch = status.match(/(\d{1,2}):(\d{2})/);
                      if (timeMatch) startDate.setHours(parseInt(timeMatch[1]), parseInt(timeMatch[2]), 0);
                    }
                    const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
                    const formatISO = (date: Date) => {
                      try {
                        if (isNaN(date.getTime())) return new Date().toISOString().replace(/-|:|\.\d+/g, '');
                        return date.toISOString().replace(/-|:|\.\d+/g, '');
                      } catch (e) {
                        return new Date().toISOString().replace(/-|:|\.\d+/g, '');
                      }
                    };
                    const googleUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&details=${encodeURIComponent(detailsText)}&dates=${formatISO(startDate)}/${formatISO(endDate)}`;
                    window.open(googleUrl, '_blank');
                  }}
                  className="flex items-center gap-2 px-3 py-1 bg-accent/10 border border-accent/30 text-accent font-mono text-[9px] font-bold uppercase tracking-widest hover:bg-accent hover:text-white transition-all rounded-sm"
                >
                  <Calendar size={12} /> Add to Calendar
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 md:gap-4">
            <div className="flex-1 text-right font-display text-xl md:text-5xl uppercase tracking-tighter break-words">{match.teamA}</div>
            <div className="flex items-center gap-2 md:gap-4 px-3 md:px-6 py-2 bg-white/5 font-display text-3xl md:text-5xl tracking-tighter min-w-[100px] md:min-w-[140px] justify-center border border-white/10">
              <span>{match.scoreA}</span>
              <span className="opacity-30">-</span>
              <span>{match.scoreB}</span>
            </div>
            <div className="flex-1 text-left font-display text-xl md:text-5xl uppercase tracking-tighter break-words">{match.teamB}</div>
          </div>
        </div>
        <div className="p-4 md:p-8 overflow-y-auto min-h-[300px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full opacity-50 space-y-4 py-12">
              <RefreshCw size={32} className="animate-spin" />
              <span className="font-mono text-xs uppercase tracking-widest">Loading Analytics...</span>
            </div>
          ) : details ? (
            <div className="space-y-8">
              {/* AI Sport Predictions Section - Moved to Top */}
              {!(match.status === 'FINAL' || match.status === 'FT' || match.status.toLowerCase().includes('finished')) && (
                <div className="bg-accent/5 border-y md:border border-accent/20 p-6 md:p-8 relative overflow-hidden">
                  <div className="absolute -top-10 -right-10 opacity-5 pointer-events-none">
                    <Zap size={240} />
                  </div>
                  
                  <div className="flex items-center justify-between mb-8 relative z-10">
                    <h3 className="font-mono text-xs uppercase tracking-[0.3em] font-black text-accent flex items-center gap-3">
                      <div className="p-2 bg-accent text-white rounded-sm">
                        <Activity size={16} />
                      </div>
                      AI Prediction Engine
                    </h3>
                    <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-accent/10 border border-accent/20 rounded-full">
                      <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
                      <span className="font-mono text-[8px] uppercase tracking-widest font-bold text-accent">Live Analysis Active</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-10 relative z-10">
                    <div className="flex flex-col items-center justify-center bg-ink p-8 border border-white/10 shadow-2xl">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-40 mb-4">Predicted Score</span>
                      <div className="text-6xl font-display tracking-tighter text-accent mb-6">{details.aiPrediction.predictedScore}</div>
                      
                      <div className="w-full space-y-2">
                        <div className="flex justify-between items-end">
                          <span className="font-mono text-[9px] uppercase tracking-widest opacity-40">Confidence</span>
                          <span className="font-mono text-xs font-bold text-accent">{Math.round(details.aiPrediction.confidence * 100)}%</span>
                        </div>
                        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${details.aiPrediction.confidence * 100}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="h-full bg-accent shadow-[0_0_15px_rgba(255,62,0,0.5)]"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] font-bold text-accent/70 flex items-center gap-2">
                          <div className="w-4 h-[1px] bg-accent/30" /> Deep Analysis
                        </h4>
                        <p className="font-sans text-sm leading-relaxed opacity-80 italic">
                          "{details.aiPrediction.analysis}"
                        </p>
                      </div>
                      <div className="space-y-4">
                        <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] font-bold text-accent/70 flex items-center gap-2">
                          <div className="w-4 h-[1px] bg-accent/30" /> Historical Context
                        </h4>
                        <ul className="space-y-3">
                          {details.aiPrediction.historicalFactors.map((factor, idx) => (
                            <li key={idx} className="flex items-start gap-3 text-xs font-sans group/factor">
                              <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-accent/40 group-hover/factor:bg-accent transition-colors shrink-0" />
                              <span className="opacity-70 group-hover/factor:opacity-100 transition-opacity">{factor}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-10 pt-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="font-mono text-[8px] uppercase tracking-widest opacity-30">
                      Proprietary Gemini 3.1 Analysis &bull; Verified Historical Data &bull; Real-time Odds Integration
                    </p>
                    <div className="flex gap-4">
                      <div className="px-3 py-1 bg-white/5 rounded-full font-mono text-[8px] uppercase tracking-widest opacity-50">Model: Gemini-3-Flash</div>
                      <div className="px-3 py-1 bg-white/5 rounded-full font-mono text-[8px] uppercase tracking-widest opacity-50">Seed: 42-X9</div>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-mono text-[10px] uppercase tracking-widest font-bold mb-2 opacity-50 text-accent">Head to Head</h4>
                <p className="font-sans text-sm leading-relaxed">{details.headToHead}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-mono text-[10px] uppercase tracking-widest font-bold mb-4 opacity-50 text-accent">Key Players</h4>
                  <ul className="space-y-3">
                    {details.keyPlayers.map((p, i) => (
                      <li key={i} className="flex justify-between items-center border-b border-white/10 pb-2">
                        <span className="font-display uppercase tracking-tight">{p.name}</span>
                        <span className="font-mono text-xs opacity-70">{p.stat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-mono text-[10px] uppercase tracking-widest font-bold mb-4 opacity-50 text-accent">Timeline / Notes</h4>
                  <ul className="space-y-3">
                    {details.timeline.map((t, i) => (
                      <li key={i} className="flex gap-4 border-b border-white/10 pb-2">
                        <span className="font-mono text-xs text-accent whitespace-nowrap">{t.time}</span>
                        <span className="font-sans text-xs opacity-70">{t.event}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="bg-white/5 p-4 border border-white/10">
                <h4 className="font-mono text-[10px] uppercase tracking-widest font-bold mb-2 opacity-50 text-accent">Quick Summary</h4>
                <p className="font-display text-lg uppercase tracking-tight">{details.prediction}</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full opacity-50 py-12 text-center px-4">
              <Zap size={32} className="mb-4 text-accent/30" />
              <span className="font-mono text-xs uppercase tracking-widest max-w-[280px]">
                {error || "Data unavailable"}
              </span>
              {error && (
                <button 
                  onClick={() => {
                    setLoading(true);
                    setError(null);
                    fetchMatchDetails(match.teamA, match.teamB, sport, match.status).then(data => {
                      setDetails(data);
                      setLoading(false);
                      if (!data) setError("Analysis temporarily unavailable due to high demand.");
                    });
                  }}
                  className="mt-6 px-4 py-2 bg-accent/10 border border-accent/20 text-accent font-mono text-[10px] uppercase tracking-widest hover:bg-accent hover:text-white transition-all"
                >
                  Retry Analysis
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

const LiveScoresView = React.memo(({ leagues, isLoading, onRefresh, currentSport, title, onMatchClick }: { leagues: LeagueScores[], isLoading: boolean, onRefresh: () => void, currentSport: string, title: React.ReactNode, onMatchClick: (match: Score) => void }) => {
  const [filter, setFilter] = useState<'ALL' | 'LIVE' | 'FINISHED' | 'SCHEDULED'>('ALL');

  const topLeagues = currentSport === 'basketball'
    ? ['NBA', 'EuroLeague', 'NCAA', 'Liga ACB']
    : currentSport === 'motorsport'
    ? ['Formula 1', 'MotoGP', 'WRC', 'NASCAR']
    : ['Premier League', 'LaLiga', 'Serie A', 'Bundesliga', 'Ligue 1', 'Champions League'];

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div>
          <span className="font-mono text-accent text-xs font-bold tracking-[0.3em] uppercase mb-2 block">Real-Time Data Feed</span>
          <h2 className="text-4xl md:text-6xl font-display uppercase tracking-tighter leading-none">{title}</h2>
        </div>
        <div className="flex flex-wrap gap-4 w-full md:w-auto">
          <div className="flex overflow-x-auto hide-scrollbar bg-glass border border-border p-1 rounded-sm w-full md:w-auto">
            {(['ALL', 'LIVE', 'FINISHED', 'SCHEDULED'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "flex-1 md:flex-none px-4 py-2 font-mono text-[10px] uppercase tracking-widest font-bold transition-all whitespace-nowrap text-center",
                  filter === f ? "bg-accent text-white" : "hover:bg-accent/10"
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <button 
            onClick={onRefresh}
            disabled={isLoading}
            className="bg-glass border border-border p-3 hover:bg-accent/10 transition-colors shrink-0"
          >
            <RefreshCw size={18} className={cn(isLoading && "animate-spin")} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-12">
        {/* Sidebar - Leagues */}
        <aside className="space-y-8">
          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-widest font-bold mb-4 opacity-50 flex items-center gap-2">
              <Trophy size={12} /> Top Leagues
            </h3>
            <div className="space-y-1">
              {topLeagues.map((league) => (
                <button key={league} className="w-full text-left px-4 py-3 font-display text-lg uppercase tracking-tight hover:bg-accent hover:text-white transition-all flex justify-between items-center group">
                  {league} <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
          <div className="p-6 bg-accent text-white">
            <h4 className="font-display text-2xl uppercase leading-none mb-4">Scoreboard Plus</h4>
            <p className="font-mono text-[9px] uppercase tracking-wider opacity-80 mb-6">Get advanced predictive analytics and real-time betting insights.</p>
            <button className="w-full border border-white py-3 font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-white hover:text-accent transition-all">Upgrade Now</button>
          </div>
        </aside>

        {/* Main Content - Scores */}
        <div className="space-y-12">
          {(leagues.length > 0 ? leagues : getMockLeagues(currentSport)).map((league, lIdx) => (
            <div key={`${league.leagueName}-${lIdx}`} className="border border-border bg-glass overflow-hidden">
              <div className="bg-ink text-bg px-6 py-3 flex justify-between items-center">
                <h3 className="font-display text-xl uppercase tracking-tight">{league.leagueName}</h3>
                <span className="font-mono text-[10px] uppercase tracking-widest opacity-50">Matchday 24</span>
              </div>
              <div className="divide-y divide-border">
                {league.matches.map((match, mIdx) => (
                  <div key={match.id || `${lIdx}-${mIdx}`} onClick={() => onMatchClick(match)} className="p-4 md:p-6 hover:bg-accent/5 transition-colors grid grid-cols-1 md:grid-cols-[100px_1fr_180px] items-center gap-4 md:gap-6 cursor-pointer group/match border-b border-border last:border-0">
                    <div className="flex flex-row md:flex-col md:items-start items-center justify-between md:justify-start gap-2 w-full">
                      <div className="font-mono text-[10px] md:text-xs font-bold text-accent uppercase tracking-widest">
                        {match.status}
                      </div>
                      {!(match.status === 'FINAL' || match.status === 'FT' || match.status.toLowerCase().includes('finished')) && (
                        <div className="flex items-center gap-1 px-1.5 py-0.5 bg-accent/10 rounded-full">
                          <Zap size={8} className="text-accent fill-accent" />
                          <span className="text-[8px] font-mono font-bold text-accent uppercase">AI Ready</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between md:justify-start gap-2 md:gap-8 w-full">
                      <div className="flex-1 text-right font-display text-lg md:text-3xl uppercase tracking-tighter break-words">{match.teamA}</div>
                      <div className="flex items-center gap-2 md:gap-4 px-3 md:px-6 py-1.5 md:py-2 bg-ink text-bg font-display text-xl md:text-4xl tracking-tighter min-w-[70px] md:min-w-[120px] justify-center">
                        <span>{match.scoreA}</span>
                        <span className="opacity-30">-</span>
                        <span>{match.scoreB}</span>
                      </div>
                      <div className="flex-1 text-left font-display text-lg md:text-3xl uppercase tracking-tighter break-words">{match.teamB}</div>
                    </div>
                    <div className="flex flex-row md:flex-col items-center md:items-end gap-3 w-full md:w-auto justify-between md:justify-start">
                      <div className="flex gap-2">
                        <div className="px-2 md:px-3 py-1 bg-border text-[9px] md:text-[10px] font-mono font-bold">1.45</div>
                        <div className="px-2 md:px-3 py-1 bg-border text-[9px] md:text-[10px] font-mono font-bold">4.20</div>
                        <div className="px-2 md:px-3 py-1 bg-border text-[9px] md:text-[10px] font-mono font-bold">6.50</div>
                      </div>
                      {!(match.status === 'FINAL' || match.status === 'FT' || match.status.toLowerCase().includes('finished')) && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onMatchClick(match);
                          }}
                          className="flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-accent text-white md:bg-accent/10 md:border md:border-accent/30 md:text-accent font-mono text-[9px] font-bold uppercase tracking-widest hover:bg-accent hover:text-white transition-all rounded-sm justify-center"
                        >
                          <Zap size={10} className="fill-current" /> AI Prediction
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

export default function App() {
  const [view, setView] = useState<'home' | 'live-scores' | 'fixtures' | 'article-detail'>('home');
  const [currentSport, setCurrentSport] = useState<'football' | 'basketball' | 'motorsport'>('football');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scores, setScores] = useState<Score[]>([]);
  const [leagues, setLeagues] = useState<LeagueScores[]>([]);
  const [isLoadingScores, setIsLoadingScores] = useState(false);
  const [fixtures, setFixtures] = useState<LeagueScores[]>([]);
  const [isLoadingFixtures, setIsLoadingFixtures] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const [selectedMatch, setSelectedMatch] = useState<Score | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  
  const [topStories, setTopStories] = useState<Article[]>(DEFAULT_ARTICLES);
  const [articleCategory, setArticleCategory] = useState<string>('ALL');

  const loadScores = async (sport = currentSport) => {
    setIsLoadingScores(true);
    const detailedLeagues = await fetchDetailedLiveScores(sport);
    if (detailedLeagues.length > 0) {
      setLeagues(detailedLeagues);
      // Flatten for the ticker
      const allMatches = detailedLeagues.flatMap(l => l.matches);
      setScores(allMatches);
    } else {
      setLeagues(getMockLeagues(sport));
      setScores(getMockLeagues(sport).flatMap(l => l.matches));
    }
    setIsLoadingScores(false);
  };

  const loadFixtures = async (sport = currentSport, date = selectedDate) => {
    setIsLoadingFixtures(true);
    const detailedFixtures = await fetchFixtures(sport, date);
    if (detailedFixtures.length > 0) {
      setFixtures(detailedFixtures);
    } else {
      const mock = getMockLeagues(sport).map(l => ({
        ...l,
        matches: l.matches.map(m => ({ ...m, status: date === new Date().toISOString().split('T')[0] ? 'Tomorrow 15:00' : `${date} 15:00`, scoreA: '-', scoreB: '-' }))
      }));
      setFixtures(mock);
    }
    setIsLoadingFixtures(false);
  };

  useEffect(() => {
    loadScores(currentSport);
    loadFixtures(currentSport, selectedDate);
  }, [currentSport, selectedDate]);

  useEffect(() => {
    fetchTopStories().then(stories => {
      if (stories && stories.length > 0) {
        setTopStories(stories);
      }
    });
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    
    // Initial theme setup
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    return () => window.removeEventListener('scroll', handleScroll);
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  return (
    <div className="min-h-screen bg-bg text-ink selection:bg-accent selection:text-white transition-colors duration-300 overflow-x-hidden">
      <ScoreTicker scores={scores} isLoading={isLoadingScores} onRefresh={() => loadScores(currentSport)} />

      {/* Navigation */}
      <nav className={cn(
        "fixed top-0 left-0 w-full p-4 md:p-6 flex justify-between items-center z-50 transition-all duration-500",
        isScrolled || view !== 'home' ? "bg-glass backdrop-blur-xl border-b border-border py-3 md:py-4" : "bg-transparent"
      )}>
        <button onClick={() => setView('home')} className="flex items-center gap-2 hover:scale-105 transition-transform shrink-0">
          <Zap className="text-accent fill-accent" size={20} md:size={24} />
          <div className="text-lg md:text-2xl font-display tracking-tighter whitespace-nowrap">SCOREBOARD NEWS</div>
        </button>
        
        <div className="hidden md:flex gap-8 font-mono text-[10px] uppercase tracking-widest font-bold items-center">
          <button onClick={() => setView('home')} className={cn("hover:text-accent transition-colors", view === 'home' && "text-accent underline underline-offset-8")}>Home</button>
          <button onClick={() => setView('fixtures')} className={cn("hover:text-accent transition-colors", view === 'fixtures' && "text-accent underline underline-offset-8")}>Fixtures</button>
          <button onClick={() => setView('live-scores')} className={cn("hover:text-accent transition-colors", view === 'live-scores' && "text-accent underline underline-offset-8")}>Live Scores</button>
          <div className="w-px h-4 bg-border mx-2" />
          <button onClick={() => { if(view==='home') setView('live-scores'); setCurrentSport('football'); }} className={cn("hover:text-accent transition-colors", currentSport === 'football' && view !== 'home' && "text-accent underline underline-offset-8")}>Football</button>
          <button onClick={() => { if(view==='home') setView('live-scores'); setCurrentSport('basketball'); }} className={cn("hover:text-accent transition-colors", currentSport === 'basketball' && view !== 'home' && "text-accent underline underline-offset-8")}>Basketball</button>
          <button onClick={() => { if(view==='home') setView('live-scores'); setCurrentSport('motorsport'); }} className={cn("hover:text-accent transition-colors", currentSport === 'motorsport' && view !== 'home' && "text-accent underline underline-offset-8")}>Motorsport</button>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={toggleTheme}
            className="p-2 hover:text-accent transition-colors"
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button className="p-2 hover:text-accent transition-colors"><Search size={20} /></button>
          <button className="p-2 hover:text-accent transition-colors hidden md:block"><User size={20} /></button>
          <button className="md:hidden p-2 hover:text-accent transition-colors" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-bg pt-24 px-6 pb-6 flex flex-col gap-6 overflow-y-auto md:hidden"
          >
            <div className="flex flex-col gap-6 font-display text-4xl uppercase tracking-tight mt-8">
              <button onClick={() => { setView('home'); setIsMobileMenuOpen(false); }} className={cn("text-left hover:text-accent transition-colors", view === 'home' && "text-accent")}>Home</button>
              <button onClick={() => { setView('fixtures'); setIsMobileMenuOpen(false); }} className={cn("text-left hover:text-accent transition-colors", view === 'fixtures' && "text-accent")}>Fixtures</button>
              <button onClick={() => { setView('live-scores'); setIsMobileMenuOpen(false); }} className={cn("text-left hover:text-accent transition-colors", view === 'live-scores' && "text-accent")}>Live Scores</button>
            </div>
            <div className="w-full h-px bg-border my-4" />
            <div className="flex flex-col gap-6 font-display text-3xl uppercase tracking-tight opacity-70">
              <button onClick={() => { if(view==='home') setView('live-scores'); setCurrentSport('football'); setIsMobileMenuOpen(false); }} className={cn("text-left hover:text-accent transition-colors", currentSport === 'football' && view !== 'home' && "text-accent")}>Football</button>
              <button onClick={() => { if(view==='home') setView('live-scores'); setCurrentSport('basketball'); setIsMobileMenuOpen(false); }} className={cn("text-left hover:text-accent transition-colors", currentSport === 'basketball' && view !== 'home' && "text-accent")}>Basketball</button>
              <button onClick={() => { if(view==='home') setView('live-scores'); setCurrentSport('motorsport'); setIsMobileMenuOpen(false); }} className={cn("text-left hover:text-accent transition-colors", currentSport === 'motorsport' && view !== 'home' && "text-accent")}>Motorsport</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {view === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Hero Section */}
            <section className="relative h-screen flex flex-col justify-center px-6 overflow-hidden pt-20">
              <div className="absolute inset-0 z-0">
                <img 
                  src="https://picsum.photos/seed/stadium/1920/1080?grayscale" 
                  className="w-full h-full object-cover opacity-20"
                  alt="Stadium"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-transparent" />
              </div>

              <div className="max-w-7xl mx-auto w-full z-10">
                <motion.div
                  initial={{ x: -100, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span className="font-mono text-accent text-xs font-bold tracking-[0.3em] uppercase mb-4 block">
                    Breaking News &mdash; Live from Madrid
                  </span>
                  <h1 className="text-massive">
                    THE<br />
                    <span className="text-outline">SCOREBOARD</span>
                  </h1>
                </motion.div>

                <motion.div 
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                  className="mt-12 flex flex-col md:flex-row gap-4 items-start md:items-center"
                >
                  <button 
                    onClick={() => { setView('fixtures'); loadFixtures(currentSport); }}
                    className="bg-transparent border border-accent text-accent px-8 py-4 font-display text-xl uppercase tracking-tight flex items-center justify-center gap-3 hover:bg-accent hover:text-white transition-colors w-full md:w-auto"
                  >
                    View Match Fixtures <Calendar size={20} />
                  </button>
                  <button 
                    onClick={() => { setView('live-scores'); loadScores(currentSport); }}
                    className="bg-accent text-white px-8 py-4 font-display text-xl uppercase tracking-tight flex items-center justify-center gap-3 hover:scale-105 transition-transform w-full md:w-auto"
                  >
                    View Live Scores <Activity size={20} />
                  </button>
                  <div className="max-w-md ml-0 md:ml-4 mt-4 md:mt-0">
                    <p className="font-mono text-xs text-accent font-bold uppercase tracking-widest mb-2">
                      Get notifications about matches, add them to your calendar, and get deep insight with AI prediction.
                    </p>
                    <p className="font-mono text-[10px] opacity-60 leading-relaxed uppercase tracking-wider">
                      The ultimate destination for real-time scores, match fixtures, and AI-powered sports analysis. Stay ahead of the game with Scoreboard News.
                    </p>
                  </div>
                </motion.div>
              </div>

              {/* Stats Widget */}
              <div className="absolute bottom-12 right-6 hidden xl:block w-80 bg-glass backdrop-blur-md border border-border p-6 rounded-sm z-20">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-mono text-[10px] uppercase tracking-widest font-bold opacity-50">Live Win Prob.</span>
                  <Activity size={14} className="text-accent" />
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <span className="text-2xl font-display">MCF</span>
                    <span className="text-4xl font-display text-accent">84%</span>
                  </div>
                  <div className="w-full h-1 bg-border overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '84%' }}
                      transition={{ duration: 1.5, delay: 1 }}
                      className="h-full bg-accent" 
                    />
                  </div>
                  <p className="font-mono text-[9px] uppercase opacity-40">Based on real-time performance metrics and historical data.</p>
                </div>
              </div>
            </section>

            {/* Featured Section */}
            <section className="py-24 px-6">
              <div className="max-w-7xl mx-auto">
                <div className="flex items-center gap-4 mb-12">
                  <Trophy className="text-accent" size={24} />
                  <h2 className="text-4xl font-display uppercase tracking-tighter">Top Stories</h2>
                  <div className="flex-1 h-[1px] bg-border" />
                </div>

                <div className="flex flex-col gap-16">
                  {/* Main Featured Story */}
                  {topStories[0] && (
                    <div className="group cursor-pointer flex flex-col gap-6 md:gap-8">
                      <div className="relative overflow-hidden aspect-[16/9] md:aspect-[24/9]">
                        <img 
                          src={topStories[0].image} 
                          className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-1000"
                          alt={topStories[0].title}
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-4 md:top-6 left-4 md:left-6">
                          <span className="bg-accent text-white px-3 md:px-4 py-1.5 md:py-2 font-mono text-[10px] md:text-xs font-black uppercase tracking-[0.2em] inline-block shadow-2xl">
                            {topStories[0].category}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row gap-6 md:gap-8 md:items-end justify-between">
                        <div className="flex-1 space-y-3 md:space-y-4">
                          <span className="font-mono text-[10px] md:text-xs opacity-50 uppercase tracking-[0.3em] font-bold">{topStories[0].date} &bull; Featured Story</span>
                          <h3 className="text-3xl md:text-6xl font-display uppercase leading-[0.9] tracking-tighter group-hover:text-accent transition-colors">
                            {topStories[0].title}
                          </h3>
                        </div>
                        <div className="md:w-1/3">
                          <p className="font-mono text-[11px] md:text-sm opacity-60 leading-relaxed uppercase tracking-wider border-l-2 border-accent pl-4 md:pl-6 py-1 md:py-2">
                            {topStories[0].excerpt}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Remaining Stories Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 md:gap-x-12 gap-y-12 md:gap-y-16">
                    {topStories.slice(1, 10).map((article, idx) => (
                      <div key={article.id || idx} className="group cursor-pointer flex flex-col gap-4 md:gap-6 border-t border-border pt-6 md:pt-8">
                        <div className="relative overflow-hidden aspect-[16/9]">
                          <img 
                            src={article.image} 
                            className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                            alt={article.title}
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-3 md:top-4 left-3 md:left-4">
                            <span className="bg-accent text-white px-2 md:px-3 py-1 font-mono text-[9px] md:text-[10px] font-bold uppercase tracking-widest inline-block">
                              {article.category}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-mono text-[9px] md:text-[10px] opacity-50 uppercase tracking-widest mb-1.5 md:mb-2">{article.date}</span>
                          <h3 className="text-xl md:text-2xl font-display uppercase leading-tight tracking-tighter group-hover:text-accent transition-colors">
                            {article.title}
                          </h3>
                          <p className="font-mono text-[9px] md:text-[10px] opacity-60 leading-relaxed uppercase tracking-wider mt-2 md:mt-3 line-clamp-2">
                            {article.excerpt}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Data Grid Section */}
            <section className="py-24 px-6 bg-glass">
              <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-end mb-12">
                  <div>
                    <h2 className="text-6xl font-display uppercase tracking-tighter leading-none">The<br/>Feed</h2>
                  </div>
                  <div className="text-right font-mono text-[10px] uppercase tracking-[0.2em] opacity-40">
                    Updated 2m ago<br/>Live Stream Active
                  </div>
                </div>

                <div className="flex gap-4 mb-8 overflow-x-auto pb-2 border-b border-border hide-scrollbar">
                  {['ALL', 'FOOTBALL', 'BASKETBALL', 'MOTORSPORT', 'TENNIS', 'OTHER'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setArticleCategory(cat)}
                      className={cn(
                        "px-4 py-2 font-mono text-[10px] uppercase tracking-widest font-bold transition-all whitespace-nowrap",
                        articleCategory === cat ? "bg-accent text-white" : "hover:bg-accent/10"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="border-t border-border">
                  <div className="grid grid-cols-[60px_1.5fr_1fr_1fr] p-4 col-header hidden md:grid">
                    <span>ID</span>
                    <span>Headline</span>
                    <span className="text-right">Date</span>
                    <span className="text-right">Action</span>
                  </div>
                  {topStories.filter(a => articleCategory === 'ALL' || a.category.toUpperCase() === articleCategory).map((article, i) => (
                    <ArticleRow 
                      key={article.id} 
                      article={article} 
                      index={i} 
                      onReadMore={(art) => {
                        setSelectedArticle(art);
                        setView('article-detail');
                        window.scrollTo(0, 0);
                      }}
                    />
                  ))}
                </div>
              </div>
            </section>
          </motion.div>
        )}
        {view === 'live-scores' && (
          <motion.div
            key="live-scores"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.5 }}
          >
            <LiveScoresView leagues={leagues} isLoading={isLoadingScores} onRefresh={() => loadScores(currentSport)} currentSport={currentSport} title={<>{currentSport}<br/>SCORES</>} onMatchClick={setSelectedMatch} />
          </motion.div>
        )}
        {view === 'fixtures' && (
          <motion.div
            key="fixtures"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.5 }}
          >
            <div className="min-h-screen pt-32 pb-24 px-6 max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
                <div>
                  <span className="font-mono text-accent text-xs font-bold tracking-[0.3em] uppercase mb-2 block">Scheduled Fixtures</span>
                  <h2 className="text-4xl md:text-6xl font-display uppercase tracking-tighter leading-none">{currentSport}<br/>FIXTURES</h2>
                </div>
                <div className="flex flex-wrap gap-4 w-full md:w-auto">
                  <button 
                    onClick={() => loadFixtures(currentSport, selectedDate)}
                    disabled={isLoadingFixtures}
                    className="bg-glass border border-border p-3 hover:bg-accent/10 transition-colors shrink-0"
                  >
                    <RefreshCw size={18} className={cn(isLoadingFixtures && "animate-spin")} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-12">
                <aside className="space-y-8">
                  <CalendarWidget 
                    selectedDate={selectedDate} 
                    onDateSelect={(date) => {
                      setSelectedDate(date);
                      loadFixtures(currentSport, date);
                    }} 
                  />
                  <div className="p-6 bg-accent text-white">
                    <h4 className="font-display text-2xl uppercase leading-none mb-4">Scoreboard Plus</h4>
                    <p className="font-mono text-[9px] uppercase tracking-wider opacity-80 mb-6">Get advanced predictive analytics and real-time betting insights.</p>
                    <button className="w-full border border-white py-3 font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-white hover:text-accent transition-all">Upgrade Now</button>
                  </div>
                </aside>

                <div className="space-y-12">
                  {isLoadingFixtures ? (
                    <div className="flex flex-col items-center justify-center py-24 opacity-50">
                      <RefreshCw size={32} className="animate-spin mb-4" />
                      <span className="font-mono text-xs uppercase tracking-widest">Fetching Fixtures for {selectedDate}...</span>
                    </div>
                  ) : fixtures.length > 0 ? (
                    fixtures.map((league, lIdx) => (
                      <div key={`${league.leagueName}-${lIdx}`} className="border border-border bg-glass overflow-hidden">
                        <div className="bg-ink text-bg px-6 py-3 flex justify-between items-center">
                          <h3 className="font-display text-xl uppercase tracking-tight">{league.leagueName}</h3>
                          <span className="font-mono text-[10px] uppercase tracking-widest opacity-50">{selectedDate}</span>
                        </div>
                        <div className="divide-y divide-border">
                          {league.matches.map((match, mIdx) => (
                            <div key={match.id || `${lIdx}-${mIdx}`} onClick={() => setSelectedMatch(match)} className="p-4 md:p-6 hover:bg-accent/5 transition-colors grid grid-cols-1 md:grid-cols-[100px_1fr_180px] items-center gap-4 md:gap-6 cursor-pointer group/match border-b border-border last:border-0">
                              <div className="flex flex-row md:flex-col md:items-start items-center justify-between md:justify-start gap-2 w-full">
                                <div className="font-mono text-[10px] md:text-xs font-bold text-accent uppercase tracking-widest">
                                  {match.status}
                                </div>
                              </div>
                              <div className="flex items-center justify-between md:justify-start gap-2 md:gap-8 w-full">
                                <div className="flex-1 text-right font-display text-lg md:text-3xl uppercase tracking-tighter break-words">{match.teamA}</div>
                                <div className="flex items-center gap-2 md:gap-4 px-3 md:px-6 py-1.5 md:py-2 bg-ink text-bg font-display text-xl md:text-4xl tracking-tighter min-w-[70px] md:min-w-[120px] justify-center">
                                  <span>{match.scoreA}</span>
                                  <span className="opacity-30">-</span>
                                  <span>{match.scoreB}</span>
                                </div>
                                <div className="flex-1 text-left font-display text-lg md:text-3xl uppercase tracking-tighter break-words">{match.teamB}</div>
                              </div>
                              <div className="flex flex-row md:flex-col items-center md:items-end gap-3 w-full md:w-auto justify-between md:justify-start">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedMatch(match);
                                  }}
                                  className="flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-accent text-white md:bg-accent/10 md:border md:border-accent/30 md:text-accent font-mono text-[9px] font-bold uppercase tracking-widest hover:bg-accent hover:text-white transition-all rounded-sm justify-center"
                                >
                                  <Zap size={10} className="fill-current" /> AI Prediction
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-24 opacity-50 border border-dashed border-border">
                      <Calendar size={32} className="mb-4" />
                      <span className="font-mono text-xs uppercase tracking-widest">No fixtures found for this date.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
        {view === 'article-detail' && selectedArticle && (
          <ArticleDetail article={selectedArticle} onClose={() => setView('home')} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedMatch && (
          <MatchModal match={selectedMatch} sport={currentSport} onClose={() => setSelectedMatch(null)} />
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="py-24 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <Zap className="text-accent fill-accent" size={32} />
                <div className="text-4xl font-display tracking-tighter">SCOREBOARD NEWS</div>
              </div>
              <p className="font-mono text-xs opacity-40 max-w-sm leading-relaxed uppercase tracking-wider">
                The definitive source for real-time sports coverage. From the pitch to the court, we bring you the latest scores and news.
              </p>
            </div>
            <div>
              <h5 className="font-mono text-[10px] uppercase tracking-widest font-bold mb-6 opacity-50">Network</h5>
              <ul className="space-y-4 font-display text-xl uppercase tracking-tight">
                <li><a href="#" className="hover:text-accent transition-colors">About</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Press</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-mono text-[10px] uppercase tracking-widest font-bold mb-6 opacity-50">Social</h5>
              <ul className="space-y-4 font-display text-xl uppercase tracking-tight">
                <li><a href="#" className="hover:text-accent transition-colors">Twitter</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Instagram</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">YouTube</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Discord</a></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-border font-mono text-[10px] uppercase tracking-widest opacity-30">
            <span>&copy; 2026 Scoreboard News Network. All Rights Reserved.</span>
            <div className="flex gap-8 mt-4 md:mt-0">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
