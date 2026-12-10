import type { InputGuardContext } from 'openloops/guardrails';
import { allSecretGuards } from 'openloops-secret-guards';

export interface GuardScanResult {
  allowed: boolean;
  guardName?: string;
  reason?: string;
  reply?: string;
  latencyMs: number;
  guardsChecked: string[];
}

function makeGuardContext(message: string): InputGuardContext {
  return {
    message,
    chat: {} as InputGuardContext['chat'],
    actor: {} as InputGuardContext['actor'],
    skillParams: {
      sessionId: 'documind-session',
      answerId: 'documind-answer',
    } as unknown as InputGuardContext['skillParams'],
    logger: {
      info: () => undefined,
      warn: () => undefined,
      error: () => undefined,
      debug: () => undefined,
    } as unknown as InputGuardContext['logger'],
  };
}

/**
 * Runs all `openloops-secret-guards` input guardrails against incoming text
 * (API keys, private keys, IBANs, and prompt injections) before any LLM call.
 */
export async function scanTextWithSecretGuards(
  text: string
): Promise<GuardScanResult> {
  const start = performance.now();
  const context = makeGuardContext(text);
  const guardsChecked: string[] = [];

  for (const guard of allSecretGuards) {
    guardsChecked.push(guard.name);
    const result = await guard.run(context);
    if (!result.passed) {
      return {
        allowed: false,
        guardName: guard.name,
        reason: result.reason ?? `Blocked by ${guard.name}`,
        reply: guard.reply,
        latencyMs: Math.round((performance.now() - start) * 100) / 100,
        guardsChecked,
      };
    }
  }

  return {
    allowed: true,
    latencyMs: Math.round((performance.now() - start) * 100) / 100,
    guardsChecked,
  };
}
