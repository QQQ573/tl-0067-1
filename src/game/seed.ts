export class SeededRandom {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  next(): number {
    this.state = (this.state + 0x6D2B79F5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  nextBoolean(probability: number = 0.5): boolean {
    return this.next() < probability;
  }

  pick<T>(arr: T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }

  reset(seed: number): void {
    this.state = seed >>> 0;
  }

  clone(): SeededRandom {
    const clone = new SeededRandom(0);
    clone.state = this.state;
    return clone;
  }
}

export function hashStringToSeed(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function generateSeeds(baseSeed: number, count: number): number[] {
  const rng = new SeededRandom(baseSeed);
  const seeds: number[] = [];
  for (let i = 0; i < count; i++) {
    seeds.push(Math.floor(rng.next() * 4294967296));
  }
  return seeds;
}

export function benchmarkSeedGeneration(seed: number, iterations: number = 100): number {
  const start = performance.now();
  for (let i = 0; i < iterations; i++) {
    const rng = new SeededRandom(seed + i);
    for (let j = 0; j < 1000; j++) {
      rng.next();
    }
  }
  return performance.now() - start;
}
