import { NextResponse } from 'next/server';
import { allSecretGuards } from 'openloops-secret-guards';
import { hasGeminiKey, isLiveRagConfigured } from '@/lib/rag-engine';

export async function GET() {
  return NextResponse.json({
    ok: true,
    mode: isLiveRagConfigured() ? 'live' : 'demo',
    hasGemini: hasGeminiKey(),
    hasSupabase: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.SUPABASE_SERVICE_ROLE_KEY
    ),
    guardsLoaded: allSecretGuards.map((g) => g.name),
  });
}
