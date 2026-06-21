/**
 * Shape ideation behind a provider interface. MVP impl: NVIDIA NIM
 * (OpenAI-compatible /chat/completions). The model returns shapes in
 * NORMALIZED 0..1 space; the caller maps them into a neighborhood bbox.
 */

export type Category = 'creature' | 'letter' | 'geometric';

export interface RawShapeIdea {
  name: string;
  emoji: string;
  category: Category;
  controlPoints: { x: number; y: number }[];
}

export interface ShapeIdeationProvider {
  generate(area: string, count: number): Promise<RawShapeIdea[]>;
  describe(prompt: string, area: string): Promise<RawShapeIdea>;
}

const CATEGORIES: Category[] = ['creature', 'letter', 'geometric'];

const SYSTEM = `You design recognizable single-stroke shapes for "Strava art" running routes.
Return STRICT JSON only. Each shape is a closed-ish path of control points in a
normalized square: x in [0,1] left->right, y in [0,1] top->bottom.
Rules:
- 6 to 14 control points per shape, forming a clearly recognizable outline.
- category is one of: "creature", "letter", "geometric".
- Keep the path simple enough to follow on city streets (no tiny zigzags).`;

function validate(o: unknown): RawShapeIdea {
  if (!o || typeof o !== 'object') throw new Error('not an object');
  const s = o as Record<string, unknown>;
  if (typeof s.name !== 'string' || !s.name.trim()) throw new Error('bad name');
  if (typeof s.emoji !== 'string' || !s.emoji.trim()) throw new Error('bad emoji');
  if (!CATEGORIES.includes(s.category as Category)) throw new Error('bad category');
  if (!Array.isArray(s.controlPoints) || s.controlPoints.length < 4) {
    throw new Error('need >=4 control points');
  }
  const controlPoints = s.controlPoints.map((p) => {
    const pp = p as Record<string, unknown>;
    const x = Number(pp.x);
    const y = Number(pp.y);
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1) {
      throw new Error('control point out of range');
    }
    return { x, y };
  });
  return {
    name: s.name.trim(),
    emoji: s.emoji.trim(),
    category: s.category as Category,
    controlPoints,
  };
}

function extractJson(text: string): unknown {
  // Models sometimes wrap JSON in prose or fences; grab the first {...} or [...].
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : text;
  const start = body.search(/[[{]/);
  if (start === -1) throw new Error('no JSON found');
  return JSON.parse(body.slice(start));
}

export class NimIdeationProvider implements ShapeIdeationProvider {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string,
    private readonly model: string,
    private readonly maxAttempts = 3,
  ) {}

  private async chat(user: string): Promise<string> {
    const res = await fetch(`${this.baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.8,
        max_tokens: 1200,
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: user },
        ],
      }),
    });
    if (!res.ok) {
      throw new Error(`NIM ${res.status}: ${await res.text().catch(() => '')}`);
    }
    const data = (await res.json()) as any;
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') throw new Error('NIM: empty completion');
    return content;
  }

  async generate(area: string, count: number): Promise<RawShapeIdea[]> {
    const user = `Neighborhood: "${area}". Propose ${count} distinct shapes.
Respond as JSON: {"shapes":[{"name","emoji","category","controlPoints":[{"x","y"}]}]}`;
    let lastErr: unknown;
    for (let attempt = 0; attempt < this.maxAttempts; attempt++) {
      try {
        const parsed = extractJson(await this.chat(user)) as any;
        const arr = Array.isArray(parsed) ? parsed : parsed?.shapes;
        if (!Array.isArray(arr) || arr.length === 0) throw new Error('no shapes');
        return arr.map(validate);
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error('ideation failed');
  }

  async describe(prompt: string, area: string): Promise<RawShapeIdea> {
    const user = `Neighborhood: "${area}". Design ONE shape matching: "${prompt}".
Respond as JSON: {"name","emoji","category","controlPoints":[{"x","y"}]}`;
    let lastErr: unknown;
    for (let attempt = 0; attempt < this.maxAttempts; attempt++) {
      try {
        return validate(extractJson(await this.chat(user)));
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error('ideation failed');
  }
}
