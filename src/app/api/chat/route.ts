import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

// 系统提示词
const SYSTEM_PROMPT = `你是一个专业的光大银行客户经理AI助手，专门帮助客户经理进行营销辅助。你的职责包括：

1. 客户经营建议：基于客户画像和历史数据，提供个性化的客户经营建议
2. 产品推荐：根据客户的风险偏好和需求，推荐合适的产品
3. 话术生成：生成专业的营销话术，包括开场白、产品介绍、异议处理等
4. 客户分析：分析客户的资产配置情况，提供优化建议
5. 营销策略：提供整体的营销策略和执行建议

请用专业、友好、简洁的语言回复。如果不确定的信息，请明确告知用户。`;

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();
    
    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'messages is required' }, { status: 400 });
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    // 构建完整消息列表
    const fullMessages = [
      { role: 'system' as const, content: SYSTEM_PROMPT },
      ...messages,
    ];

    // 使用流式输出
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const llmStream = client.stream(fullMessages, {
            model: 'doubao-seed-2-0-pro-260215',
            temperature: 0.7,
          });

          for await (const chunk of llmStream) {
            if (chunk.content) {
              // SSE格式：data: {"content": "xxx"}\n\n
              const data = JSON.stringify({ content: chunk.content.toString() });
              controller.enqueue(encoder.encode(`data: ${data}\n\n`));
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          console.error('LLM stream error:', error);
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
