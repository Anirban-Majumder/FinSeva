import { randomUUID } from 'crypto';
import { NextApiRequest, NextApiResponse } from 'next';
import { createGoogle } from '@ai-sdk/google';
import { getVercelOidcToken } from '@vercel/oidc';
import { streamText } from 'ai';
import {
  CopilotRuntime,
  CopilotServiceAdapter,
  copilotRuntimeNextJSPagesRouterEndpoint,
} from '@copilotkit/runtime';
import { RULES } from '@/lib/tax';

const google = createGoogle({
  baseURL: 'https://140.245.45.107/gemini/v1beta',
  apiKey: () => getVercelOidcToken({ audience: 'https://bifrost-gate' }),
});

// Left to itself the model uses last year's slabs, so it gets the site's rules.
const taxRules = `For FY 2025-26 use only these tax rules, they replace anything you remember.
Slabs are [from, rate]. There is no tax if taxable income is at or under rebateLimit.
With marginalRelief, tax before cess is never more than taxable income minus rebateLimit.
Then add 4% cess. Deductions other than the standard deduction only count in the old regime.
They cover residents under 60 with income up to ₹50 lakh. Say so if someone falls outside that.
${JSON.stringify(RULES)}`;

// CopilotKit has no adapter for AI SDK models. This one only passes text along,
// because the assistant has no actions to call.
const serviceAdapter: CopilotServiceAdapter = {
  async process({ threadId, messages, eventSource }) {
    const texts = messages.filter((m) => m.isTextMessage());

    eventSource.stream(async (eventStream$) => {
      const messageId = randomUUID();
      const send = (content: string) =>
        eventStream$.sendTextMessageContent({ messageId, content });

      eventStream$.sendTextMessageStart({ messageId });
      try {
        const { stream } = streamText({
          model: google('gemini-3.5-flash-lite'),
          instructions: [
            ...texts.filter((m) => m.role === 'system').map((m) => m.content),
            taxRules,
          ].join('\n\n'),
          messages: texts
            .filter((m) => m.role !== 'system')
            .map((m) => ({
              role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
              content: m.content,
            })),
          onError: () => {}, // logged in the catch below
        });
        for await (const part of stream) {
          if (part.type === 'text-delta') send(part.text);
          if (part.type === 'error') throw part.error;
        }
      } catch (error) {
        console.error('Assistant failed:', error);
        send('Sorry, I couldn’t answer that. Please try again in a minute.');
      }
      eventStream$.sendTextMessageEnd({ messageId });
      eventStream$.complete();
    });

    return { threadId: threadId || randomUUID() };
  },
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const runtime = new CopilotRuntime();
 
  const handleRequest = copilotRuntimeNextJSPagesRouterEndpoint({
    endpoint: '/api/copilotkit',
    runtime,
    serviceAdapter,
  });
 
  return await handleRequest(req, res);
};
 
export default handler;