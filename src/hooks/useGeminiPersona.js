import { useState, useEffect, useRef, useCallback } from 'react';
import { DIALOGUES } from '../components/gemini/dialogues';

const AFFECTION_KEY = 'gemini-affection';

const PART_REACTIONS = {
  head: { mood: 'happy', poolKey: 'headpat', delta: 2, symbol: '♡ +2' },
  face: { mood: 'blush', poolKey: 'pokeFace', delta: 1, symbol: '///' },
  tail: { mood: 'angry', poolKey: 'tail', delta: 0, symbol: '⚡喵!' },
  body: { mood: 'blush', poolKey: 'body', delta: 1, symbol: '♡' },
};

function readInitialAffection() {
  try {
    const raw = localStorage.getItem(AFFECTION_KEY);
    if (raw !== null) {
      const parsed = Number.parseInt(raw, 10);
      if (Number.isFinite(parsed)) {
        return Math.max(0, Math.min(100, parsed));
      }
    }
  } catch {
    // 忽略隐私模式或禁用存储时的访问异常
  }
  return 85;
}

export function useGeminiPersona() {
  const [mood, setMood] = useState('normal');
  const [dialogue, setDialogue] = useState(DIALOGUES.idle[0]);
  const [affection, setAffection] = useState(readInitialAffection);
  const [floatingHearts, setFloatingHearts] = useState([]);
  const [earTwitch, setEarTwitch] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);

  const timersRef = useRef(new Set());
  const moodTimerRef = useRef(null);

  const later = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  // 自然随机眨眼定时器
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBlinking(true);
      later(() => setIsBlinking(false), 140);
    }, 3600);
    return () => clearInterval(interval);
  }, [later]);

  // 卸载时清理所有未触发的定时器
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  // 好感度持久化
  useEffect(() => {
    try {
      localStorage.setItem(AFFECTION_KEY, String(affection));
    } catch {
      // 忽略存储写入受限
    }
  }, [affection]);

  const interact = useCallback(
    (part, point = { x: 160, y: 200 }) => {
      setEarTwitch(true);
      later(() => setEarTwitch(false), 420);

      const reaction = PART_REACTIONS[part];
      const pool = reaction ? DIALOGUES[reaction.poolKey] : DIALOGUES.idle;
      const symbol = reaction ? reaction.symbol : '♡';

      if (reaction) {
        setMood(reaction.mood);
        if (reaction.delta > 0) {
          setAffection((a) => Math.min(100, a + reaction.delta));
        }
      }

      setDialogue(pool[Math.floor(Math.random() * pool.length)]);

      const id = Date.now() + Math.random();
      setFloatingHearts((prev) => [
        ...prev.slice(-6),
        { id, x: point.x, y: point.y, symbol },
      ]);
      later(() => {
        setFloatingHearts((prev) => prev.filter((h) => h.id !== id));
      }, 1100);

      if (moodTimerRef.current) {
        clearTimeout(moodTimerRef.current);
        timersRef.current.delete(moodTimerRef.current);
      }
      moodTimerRef.current = later(() => {
        moodTimerRef.current = null;
        setMood('normal');
      }, 4000);
    },
    [later],
  );

  const say = useCallback((line) => {
    setDialogue(line);
  }, []);

  return {
    mood,
    dialogue,
    affection,
    floatingHearts,
    earTwitch,
    isBlinking,
    interact,
    say,
  };
}
