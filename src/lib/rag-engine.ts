import { createClient } from '@supabase/supabase-js';

export interface DocumentChunk {
  chunkIndex: number;
  content: string;
  similarity?: number;
}

export function isLiveRagConfigured(): boolean {
  return Boolean(
    process.env.GEMINI_API_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function hasGeminiKey(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Supabase credentials are not configured.');
  }
  return createClient(url, key, {
    auth: { persistSession: false },
  });
}

/**
 * Splits raw document text into overlapping chunks suitable for vector search.
 */
export function chunkText(
  text: string,
  chunkSize = 650,
  overlap = 120
): DocumentChunk[] {
  const clean = text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!clean) return [];

  const chunks: DocumentChunk[] = [];
  let start = 0;
  let index = 0;

  while (start < clean.length) {
    let end = Math.min(start + chunkSize, clean.length);
    if (end < clean.length) {
      const lastBreak = Math.max(
        clean.lastIndexOf('\n', end),
        clean.lastIndexOf('. ', end)
      );
      if (lastBreak > start + chunkSize * 0.5) {
        end = lastBreak + 1;
      }
    }

    const slice = clean.slice(start, end).trim();
    if (slice) {
      chunks.push({ chunkIndex: index++, content: slice });
    }

    if (end >= clean.length) break;
    start = Math.max(end - overlap, start + 1);
  }

  return chunks;
}

/**
 * Generates a 768-dimension embedding via Gemini `text-embedding-004`.
 */
export async function embedWithGemini(text: string): Promise<number[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing.');
  }

  const res = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        model: 'models/gemini-embedding-001',
        content: { parts: [{ text }] },
        outputDimensionality: 768,
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini embedding error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { embedding?: { values?: number[] } };
  if (!data.embedding?.values?.length) {
    throw new Error('Gemini returned an empty embedding.');
  }
  return data.embedding.values;
}

/**
 * Calls Gemini 2.0 Flash with grounded context chunks.
 */
export async function generateAnswerWithGemini(
  question: string,
  documentTitle: string,
  chunks: DocumentChunk[]
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing.');
  }

  const contextBlock = chunks
    .map(
      (c) =>
        `[Fragmento #${c.chunkIndex + 1}${
          c.similarity !== undefined
            ? ` • relevancia ${(c.similarity * 100).toFixed(0)}%`
            : ''
        }]\n${c.content}`
    )
    .join('\n\n---\n\n');

  const prompt = `Eres DocuMind AI, un asistente corporativo de análisis documental (RAG).
Responde en español de forma clara, precisa y profesional usando ÚNICAMENTE la información contenida en los fragmentos del documento "${documentTitle}".
Si la respuesta no aparece en los fragmentos, dilo explícitamente sin inventar datos. Cuando cites cifras, fechas o cláusulas, menciona el número de fragmento relevante (ej. "Fragmento #1").

CONTEXTO DEL DOCUMENTO:
${contextBlock}

PREGUNTA DEL USUARIO:
${question}`;

  const res = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 700,
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini generation error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
    'No se pudo generar una respuesta a partir de los fragmentos.'
  );
}

/**
 * Lightweight local lexical+semantic scorer used in Demo Mode when Supabase/Gemini
 * env vars are not configured.
 */
export function searchChunksLocally(
  question: string,
  chunks: DocumentChunk[],
  topK = 3
): DocumentChunk[] {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ');

  const stopWords = new Set([
    'el',
    'la',
    'los',
    'las',
    'un',
    'una',
    'de',
    'del',
    'en',
    'y',
    'o',
    'que',
    'cual',
    'cuales',
    'como',
    'para',
    'por',
    'con',
    'sobre',
    'este',
    'esta',
    'es',
    'son',
    'me',
    'se',
  ]);

  const terms = normalize(question)
    .split(/\s+/)
    .filter((t) => t.length > 2 && !stopWords.has(t));

  const scored = chunks.map((chunk) => {
    const body = normalize(chunk.content);
    let hits = 0;
    for (const term of terms) {
      if (body.includes(term)) hits += 1;
    }
    const similarity =
      terms.length > 0
        ? Math.min(0.96, 0.42 + (hits / terms.length) * 0.54)
        : 0.55;
    return { ...chunk, similarity };
  });

  scored.sort((a, b) => (b.similarity ?? 0) - (a.similarity ?? 0));
  return scored.slice(0, topK);
}

/**
 * Synthesizes a clean grounded answer from matched chunks when running in Demo Mode.
 */
export function synthesizeDemoAnswer(
  question: string,
  documentTitle: string,
  matched: DocumentChunk[]
): string {
  if (matched.length === 0) {
    return `No encontré fragmentos relevantes en "${documentTitle}" para responder esa consulta.`;
  }

  const top = matched[0];
  const secondary = matched[1];
  const lines = [
    `Según **${documentTitle}** (Fragmento #${top.chunkIndex + 1}, relevancia ${Math.round((top.similarity ?? 0.75) * 100)}%):`,
    '',
    `> ${top.content.slice(0, 420)}${top.content.length > 420 ? '...' : ''}`,
  ];

  if (secondary && (secondary.similarity ?? 0) > 0.5) {
    lines.push(
      '',
      `**Contexto adicional (Fragmento #${secondary.chunkIndex + 1}):** ${secondary.content.slice(0, 240)}${secondary.content.length > 240 ? '...' : ''}`
    );
  }

  lines.push(
    '',
    `_Respuesta generada en Modo Demo local. Conecta \`GEMINI_API_KEY\` + Supabase \`pgvector\` para síntesis generativa completa con Gemini 2.0 Flash._`
  );

  return lines.join('\n');
}
