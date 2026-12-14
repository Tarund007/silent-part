import { Redis } from '@upstash/redis';
import { getPromptById } from './prompts';

export interface ConfessionEntry {
  promptId: string;
  text: string;
  elapsedSeconds: number;
  stamp: string;
  timestamp: number;
}

export interface PoolStats {
  totalUnfiltered: number;
  chickenedOut: number;
}

interface MemoryStore {
  totalUnfiltered: number;
  chickenedOut: number;
  lists: Record<string, ConfessionEntry[]>;
}

const globalForMemory = globalThis as unknown as {
  __silentPartMemory?: MemoryStore;
};

function getMemoryStore(): MemoryStore {
  if (!globalForMemory.__silentPartMemory) {
    globalForMemory.__silentPartMemory = {
      totalUnfiltered: 142,
      chickenedOut: 38,
      lists: {},
    };
  }
  return globalForMemory.__silentPartMemory;
}

function getRedisClient(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

const KEY_UNFILTERED = 'silent_part:total_unfiltered';
const KEY_CHICKENED = 'silent_part:chickened_out';
const listKey = (promptId: string) => `silent_part:prompt:${promptId}`;

export async function getPoolStats(): Promise<PoolStats> {
  const redis = getRedisClient();
  if (!redis) {
    const mem = getMemoryStore();
    return {
      totalUnfiltered: mem.totalUnfiltered,
      chickenedOut: mem.chickenedOut,
    };
  }

  try {
    const [unfiltered, chickened] = await Promise.all([
      redis.get<number>(KEY_UNFILTERED),
      redis.get<number>(KEY_CHICKENED),
    ]);
    return {
      totalUnfiltered: typeof unfiltered === 'number' ? unfiltered : 0,
      chickenedOut: typeof chickened === 'number' ? chickened : 0,
    };
  } catch {
    const mem = getMemoryStore();
    return {
      totalUnfiltered: mem.totalUnfiltered,
      chickenedOut: mem.chickenedOut,
    };
  }
}

export async function incrementChickenedOut(): Promise<PoolStats> {
  const redis = getRedisClient();
  if (!redis) {
    const mem = getMemoryStore();
    mem.chickenedOut += 1;
    return {
      totalUnfiltered: mem.totalUnfiltered,
      chickenedOut: mem.chickenedOut,
    };
  }

  try {
    const [chickened, unfiltered] = await Promise.all([
      redis.incr(KEY_CHICKENED),
      redis.get<number>(KEY_UNFILTERED),
    ]);
    return {
      totalUnfiltered: typeof unfiltered === 'number' ? unfiltered : 0,
      chickenedOut: chickened,
    };
  } catch {
    const mem = getMemoryStore();
    mem.chickenedOut += 1;
    return {
      totalUnfiltered: mem.totalUnfiltered,
      chickenedOut: mem.chickenedOut,
    };
  }
}

export async function saveConfessionAndGetTrade(
  entry: ConfessionEntry
): Promise<{ stats: PoolStats; strangerTrade: ConfessionEntry }> {
  const redis = getRedisClient();

  if (!redis) {
    const mem = getMemoryStore();
    const existing = mem.lists[entry.promptId] ?? [];
    const poolBeforeSave = [...existing];
    mem.lists[entry.promptId] = [entry, ...existing].slice(0, 100);
    mem.totalUnfiltered += 1;

    const strangerTrade = pickStrangerTrade(entry.promptId, poolBeforeSave, entry.text);
    return {
      stats: {
        totalUnfiltered: mem.totalUnfiltered,
        chickenedOut: mem.chickenedOut,
      },
      strangerTrade,
    };
  }

  try {
    const key = listKey(entry.promptId);
    const existingRaw = await redis.lrange<ConfessionEntry>(key, 0, 99);
    const poolBeforeSave = Array.isArray(existingRaw) ? existingRaw : [];

    const [, totalUnfiltered, chickened] = await Promise.all([
      redis.lpush(key, entry).then(() => redis.ltrim(key, 0, 99)),
      redis.incr(KEY_UNFILTERED),
      redis.get<number>(KEY_CHICKENED),
    ]);

    const strangerTrade = pickStrangerTrade(entry.promptId, poolBeforeSave, entry.text);
    return {
      stats: {
        totalUnfiltered: totalUnfiltered,
        chickenedOut: typeof chickened === 'number' ? chickened : 0,
      },
      strangerTrade,
    };
  } catch {
    const mem = getMemoryStore();
    const existing = mem.lists[entry.promptId] ?? [];
    const strangerTrade = pickStrangerTrade(entry.promptId, existing, entry.text);
    mem.lists[entry.promptId] = [entry, ...existing].slice(0, 100);
    mem.totalUnfiltered += 1;
    return {
      stats: {
        totalUnfiltered: mem.totalUnfiltered,
        chickenedOut: mem.chickenedOut,
      },
      strangerTrade,
    };
  }
}

export async function getRandomStrangerForPrompt(promptId: string): Promise<ConfessionEntry | null> {
  const redis = getRedisClient();
  if (!redis) {
    const mem = getMemoryStore();
    return pickStrangerTrade(promptId, mem.lists[promptId] ?? []);
  }

  try {
    const existingRaw = await redis.lrange<ConfessionEntry>(listKey(promptId), 0, 99);
    const pool = Array.isArray(existingRaw) ? existingRaw : [];
    return pickStrangerTrade(promptId, pool);
  } catch {
    return pickStrangerTrade(promptId, []);
  }
}

function pickStrangerTrade(
  promptId: string,
  pool: ConfessionEntry[],
  excludeText?: string
): ConfessionEntry {
  const filteredPool = excludeText
    ? pool.filter((item) => item.text !== excludeText)
    : pool;

  if (filteredPool.length > 0) {
    const idx = Math.floor(Math.random() * filteredPool.length);
    return filteredPool[idx];
  }

  const prompt = getPromptById(promptId);
  if (prompt && prompt.seeds.length > 0) {
    const seed = prompt.seeds[Math.floor(Math.random() * prompt.seeds.length)];
    return {
      promptId,
      text: seed.text,
      elapsedSeconds: seed.elapsedSeconds,
      stamp: seed.stamp,
      timestamp: Date.now(),
    };
  }

  return {
    promptId,
    text: 'I typed this in 1.9 seconds and immediately regretted nothing.',
    elapsedSeconds: 1.9,
    stamp: 'ZERO HESITATION // PURE IMPULSE',
    timestamp: Date.now(),
  };
}
