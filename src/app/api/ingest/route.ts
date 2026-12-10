import { NextRequest, NextResponse } from 'next/server';
import { extractText } from 'unpdf';
import {
  chunkText,
  embedWithGemini,
  getSupabaseAdmin,
  isLiveRagConfigured,
} from '@/lib/rag-engine';
import { scanTextWithSecretGuards } from '@/lib/security-guard';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`ingest:${ip}`, 10, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Límite de ingesta alcanzado. Espera ${limit.retryAfterSec}s antes de indexar otro documento.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSec) },
        }
      );
    }

    let title = '';
    let fileName = '';
    let rawText = '';

    const contentType = req.headers.get('content-type') ?? '';
    if (contentType.includes('multipart/form-data')) {
      const form = await req.formData();
      const file = form.get('file');
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: 'Debes adjuntar un archivo PDF.' },
          { status: 400 }
        );
      }
      if (file.size > 6 * 1024 * 1024) {
        return NextResponse.json(
          { error: 'El PDF supera el límite de 6 MB.' },
          { status: 400 }
        );
      }
      fileName = file.name;
      title = file.name.replace(/\.pdf$/i, '');

      const buffer = new Uint8Array(await file.arrayBuffer());
      const extracted = await extractText(buffer, { mergePages: true });
      rawText = Array.isArray(extracted.text)
        ? extracted.text.join('\n')
        : String(extracted.text ?? '');
    } else {
      const body = (await req.json()) as {
        title?: string;
        fileName?: string;
        text?: string;
      };
      title = (body.title ?? 'Documento').trim();
      fileName = (body.fileName ?? `${title}.pdf`).trim();
      rawText = (body.text ?? '').trim();
    }

    if (!rawText || rawText.length < 20) {
      return NextResponse.json(
        {
          error:
            'No se pudo extraer suficiente texto del documento. Verifica que no sea un PDF escaneado como imagen.',
        },
        { status: 400 }
      );
    }

    // Security check on uploaded document content using openloops-secret-guards
    const scan = await scanTextWithSecretGuards(rawText);
    const chunks = chunkText(rawText);

    if (isLiveRagConfigured()) {
      const supabase = getSupabaseAdmin();
      const { data: docRow, error: docError } = await supabase
        .from('documents')
        .insert({
          title,
          file_name: fileName,
          chunk_count: chunks.length,
        })
        .select('id')
        .single();

      if (docError || !docRow) {
        throw new Error(docError?.message ?? 'Error al guardar documento en Supabase.');
      }

      const rowsToInsert = [];
      for (const chunk of chunks) {
        const embedding = await embedWithGemini(chunk.content);
        rowsToInsert.push({
          document_id: docRow.id,
          chunk_index: chunk.chunkIndex,
          content: chunk.content,
          embedding,
        });
      }

      const { error: chunkError } = await supabase
        .from('document_chunks')
        .insert(rowsToInsert);

      if (chunkError) {
        throw new Error(chunkError.message);
      }

      return NextResponse.json({
        documentId: docRow.id,
        title,
        fileName,
        mode: 'live',
        chunkCount: chunks.length,
        chunks,
        securityScan: scan,
      });
    }

    return NextResponse.json({
      documentId: `demo-${Date.now()}`,
      title,
      fileName,
      mode: 'demo',
      chunkCount: chunks.length,
      chunks,
      securityScan: scan,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Error procesando el documento.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
