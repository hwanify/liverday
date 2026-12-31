import type Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPT } from './prompt.ts';
import { contextNote, type CoachRequest } from './validate.ts';

export const DEFAULT_MODEL = 'claude-haiku-5-5';

/** 모델에게 보내는 요청 (samples.ts 도 같은 걸 쓴다) */
export async function talk(client: Anthropic, model: string, req: CoachRequest): Promise<string> {
  const res = await client.beta.messages.create({
    model,
    // 생각하는 몫까지. 답은 프롬프트에서 2~4문장으로 묶는다
    max_tokens: 1500,
    output_config: { effort: 'low' },
    // 안전 분류기가 거절하면 서버가 다른 모델로 이어서 답한다 (Haiku 에는 없는 기능)
    ...(/^claude-(opus|fable)/.test(model) ? { betas: ['server-side-fallback-2026-07-01' as const], fallbacks: 'default' as const } : null),
    // 고정 프롬프트는 맨 앞에 두고 캐시
    system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
    messages: [
      ...req.messages.map((m) => ({ role: m.role, content: m.content })),
      // 사람마다 다른 상태는 끝에 system 메시지로 (앞쪽 캐시를 안 깬다)
      { role: 'system' as const, content: contextNote(req.context) },
    ],
  });
  if (res.stop_reason === 'refusal') return '';
  return res.content
    .flatMap((b) => (b.type === 'text' ? [b.text] : []))
    .join('')
    .trim();
}
