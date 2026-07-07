import OpenAI from "openai";
import "dotenv/config";

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// Conversation history
const messages = [
  {
    role: "system",
    content: `You are a smart personal AI assistant.
You have access to the following tool:

1. web_search(query) - Search the latest and realtime information on the internet.`,
  },
  {
    role: "user",
    content: "When was iPhone 16 launched?",
  },
];

// ---------------- First API Call ----------------

const response = await client.chat.completions.create({
  model: "meta-llama/llama-4-scout-17b-16e-instruct",
  temperature: 0,
  messages,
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

const assistantMessage = response.choices[0].message;

// Tool call nahi hua
if (!assistantMessage.tool_calls) {
  console.log(assistantMessage.content);
  process.exit(0);
}

// Assistant message ko history me add karo
messages.push(assistantMessage);

// ---------------- Execute Tool ----------------

for (const toolCall of assistantMessage.tool_calls) {
  const functionName = toolCall.function.name;
  const args = JSON.parse(toolCall.function.arguments);

  if (functionName === "web_search") {
    const toolResult = await webSearch(args);

    // Tool response ko history me add karo
    messages.push({
      role: "tool",
      tool_call_id: toolCall.id,
      content: toolResult,
    });
  }
}

// ---------------- Second API Call ----------------

const finalResponse = await client.chat.completions.create({
  model: "llama-3.3-70b-versatile",
  temperature: 0,
  messages,
});

console.log(finalResponse.choices[0].message.content);

// ---------------- Tool ----------------

async function webSearch({ query }) {
  console.log("Searching:", query);

  return "The iPhone 16 was officially launched on 20 September 2024.";
}

// invoke llm , learn llm seetings , structure output
// const response = await client.chat.completions.create({
//   temperature: 0.8,
//   // stop:"",     // where we stop
//   // max_completion_tokens:,
//   // max_tokens:,
//   // frequency_penalty:,    // repeative word per penality
//   // presence_penalty:,
//   model: "openai/gpt-oss-20b",
//   messages: [
//     // role : assistant , user , system
//     {
//       role: "system",
//       content: `You are Jarvis , a smart review grader. Your task is to analyze the given review and return the sentiment. Classify the review as positive , negative , neutral. You must return the output in valid JSON Structure : {"Sentiment" : "positive"}`,
//     },
//     {
//       role: "user",
//       content: `Review : These headphones arrived quickly and look great, but the left earcup stopped working after a week.
//                 Sentinment : `,
//     },
//   ],
//   response_format: { type: "json_object" },
// });

// console.log(response.choices[0].message.content);

// new way of llm invoke but not stable for chatbot like reply
// import OpenAI from "openai";
// import "dotenv/config";

// const client = new OpenAI({
//   apiKey: process.env.GROQ_API_KEY,
//   baseURL: "https://api.groq.com/openai/v1",
// });

// const response = await client.responses.create({
//   model: "openai/gpt-oss-20b",
//   input: "What is AI?",
// });

// console.log(response.output_text);
