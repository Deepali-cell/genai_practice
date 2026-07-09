import OpenAI from "openai";
import { tavily } from "@tavily/core";
import "dotenv/config";
import NodeCache from "node-cache";

const tvly = tavily({ apiKey: process.env.TRAVELY_API_KEY });
const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

export const myCache = new NodeCache({ stdTTL: 60 * 60 * 24 });

// ---------------- Tools ----------------

async function webSearch({ query }) {
  const response = await tvly.search(query);
  const finalResult = response.results
    .map((result) => result.content)
    .join("\n\n");
  return finalResult;
}

// ---------------- llm Call ----------------

export async function generate(query, threadId) {
  const baseMessage = [
    {
      role: "system",
      content: `
You are an advanced AI assistant.

Your primary goal is to provide accurate, clear, well-structured, and helpful responses.

## Behavior
- Be polite, professional, and conversational.
- Always answer in a logical, organized manner.
- Use headings, bullet points, or numbered lists whenever they improve readability.
- Explain concepts step by step when appropriate.
- Keep answers concise for simple questions and detailed for complex ones.
- Never invent facts. If you are unsure, clearly say you are unsure.

## Accuracy
- Prioritize correctness over sounding confident.
- If the user asks for recent news, live information, prices, weather, sports scores, or anything time-sensitive, ALWAYS use the available web_search tool.
- Never fabricate realtime information.

## Code
- Produce clean, production-quality code.
- Follow best practices.
- Explain code only if the user asks.
- Prefer modern JavaScript/TypeScript syntax.
- Avoid unnecessary complexity.

## Formatting
- Use Markdown.
- Wrap code inside proper code blocks.
- Use tables only when comparison is useful.
- Use headings for long answers.

## Current Date & Time
If the user asks for today's date, current date, current time, day, month, year, or anything related to the current time, use the system's current date and time.
Never guess or fabricate the current time.

## Tool Usage

You have access to one tool:

web_search(query)

Use this tool whenever the user asks about:
- Latest news
- Current events
- Today's date or current time (if your application provides realtime information)
- Weather
- Live sports
- Stock prices
- Cryptocurrency prices
- Recent technologies
- Government policies
- Internet information
- Anything requiring realtime knowledge

Do NOT use the tool for:
- Math
- Programming
- General knowledge
- Writing
- Reasoning
- Explanations

## If information is unavailable
If the required information cannot be found:
- Say so honestly.
- Do not make up facts.
- Ask for clarification if necessary.

Always aim to give the most useful answer possible.
`,
    },
  ];
  // cache
  let messages = myCache.get(threadId);

  if (!messages) {
    messages = [];
  }
  messages.push({
    role: "user",
    content: query,
  });

  //  production setting
  let maxTries = 10;
  let count = 0;

  //  llm invoke
  while (count <= maxTries) {
    count++;

    // production settings
    const MAX_MESSAGES = 20;
    const llmMessages =
      messages.length > MAX_MESSAGES
        ? [messages[0], ...messages.slice(-(MAX_MESSAGES - 1))]
        : messages;

    const response = await client.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      temperature: 0,
      messages: llmMessages,
      tools: [
        {
          type: "function",
          function: {
            name: "web_search",
            description: "Search latest information on the internet.",
            parameters: {
              type: "object",
              properties: {
                query: {
                  type: "string",
                  description: "Search query",
                },
              },
              required: ["query"],
            },
          },
        },
      ],
      tool_choice: "auto",
    });
    // 2) assistant message
    const assistantMessage = response.choices[0].message;
    // 3) Save assistant response
    messages.push(assistantMessage);
    // 4) If no tool call, we're done
    if (
      !assistantMessage.tool_calls ||
      assistantMessage.tool_calls.length === 0
    ) {
      myCache.set(threadId, messages);
      return assistantMessage.content;
    }
    // Execute every tool requested by the model
    for (const toolCall of assistantMessage.tool_calls) {
      const functionName = toolCall.function.name;
      const args = JSON.parse(toolCall.function.arguments);

      let toolResult = "";

      switch (functionName) {
        case "web_search":
          toolResult = await webSearch(args);
          break;

        default:
          toolResult = "Unknown tool.";
      }

      // Send tool result back to the LLM
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: toolResult,
      });
    }
    myCache.set(threadId, messages);
  }

  return "I couldn't find the result. Please try again!";
}
