import { NextRequest, NextResponse } from 'next/server';
import {
  DocumentChunk,
  embedWithGemini,
  generateAnswerWithGemini,
  getSupabaseAdmin,
  hasGeminiKey,
  isLiveRagConfigured,
  searchChunksLocally,
  synthesizeDemoAnswer,
} from '@/lib/rag-engine';
import { scanTextWithSecretGuards } from '@/lib/security-guard';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

interface ChatRequestBody {
  question?: string;
  documentId?: string;
  documentTitle?: string;
  chunks?: DocumentChunk[];
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`chat:${ip}`, 25, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Demasiadas consultas seguidas. Intenta nuevamente en ${limit.retryAfterSec}s.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSec) },
        }
      );
    }

    const body = (await req.json()) as ChatRequestBody;
    const question = (body.question ?? '').trim();
    const documentId = body.documentId ?? '';
    const documentTitle = body.documentTitle ?? 'Documento';
    const localChunks = body.chunks ?? [];

    if (!question) {
      return NextResponse.json(
        { error: 'Escribe una pregunta sobre el documento.' },
        { status: 400 }
      );
    }

    // 1. MANDATORY SECURITY GATE: openloops-secret-guards runs BEFORE any embedding or LLM call
    const security = await scanTextWithSecretGuards(question);
    if (!security.allowed) {
      return NextResponse.json({
        blocked: true,
        guardName: security.guardName,
        reason: security.reason,
        reply: security.reply,
        latencyMs: security.latencyMs,
        guardsChecked: security.guardsChecked,
        tokensConsumed: 0,
      });
    }

    // 2. RETRIEVE RELEVANT CHUNKS (Supabase pgvector in Live Mode, local scorer in Demo Mode)
    let matchedChunks: DocumentChunk[] = [];
    let mode: 'live' | 'demo' = 'demo';

    if (
      isLiveRagConfigured() &&
      documentId &&
      !documentId.startsWith('demo-') &&
      !documentId.startsWith('sample-')
    ) {
      mode = 'live';
      const queryEmbedding = await embedWithGemini(question);
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase.rpc('match_document_chunks', {
        query_embedding: queryEmbedding,
        match_document_id: documentId,
        match_count: 4,
      });

      if (error) {
        throw new Error(`Supabase pgvector error: ${error.message}`);
      }

      matchedChunks = (
        (data ?? []) as Array<{
          chunk_index: number;
          content: string;
          similarity: number;
        }>
      ).map((row) => ({
        chunkIndex: row.chunk_index,
        content: row.content,
        similarity: row.similarity,
      }));
    } else {
      matchedChunks = searchChunksLocally(question, localChunks, 3);
    }

    // 3. GENERATE ANSWER (Gemini 2.0 Flash if API key exists, otherwise deterministic Demo synthesis)
    let answer = '';
    if (hasGeminiKey() && matchedChunks.length > 0) {
      answer = await generateAnswerWithGemini(
        question,
        documentTitle,
        matchedChunks
      );
      mode = isLiveRagConfigured() && mode === 'live' ? 'live' : 'demo';
    } else {
      answer = synthesizeDemoAnswer(question, documentTitle, matchedChunks);
    }

    return NextResponse.json({
      blocked: false,
      mode,
      answer,
      sources: matchedChunks,
      security: {
        passed: true,
        latencyMs: security.latencyMs,
        guardsChecked: security.guardsChecked,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Error al procesar la consulta.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
