import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

export async function POST(req: Request) {
  try {
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: 'GROQ_API_KEY is not configured.' }, { status: 500 });
    }

    const { problem, language = 'Python 3', approach = 'Optimal' } = await req.json();

    if (!problem) {
      return NextResponse.json({ error: 'Problem description is required.' }, { status: 400 });
    }

    const prompt = `You are an expert algorithm designer and software engineer.
      I need you to generate a pure code solution and a recursive execution tree for a specific problem.

      Problem:
      "${problem}"

      Your task is to analyze this problem (focusing on algorithms that break down into subproblems like Merge Sort, Quick Sort, or recursive functions) and return a JSON object with three fields:
      1. "code": A string containing the pure ${language} code for the **${approach}** algorithmic approach to this problem. DO NOT INCLUDE A SINGLE COMMENT (NO // OR # OR block comments) IN THE CODE. You MUST preserve standard line breaks and proper indentation for readability.
      2. "explanation": An array of strings, where each string is a detailed, descriptive step-by-step explanation of the algorithm's logic.
      3. "executionTree": A nested JSON object representing the execution/recursion tree of the ${approach} algorithm. If the approach does not have a recursive tree (e.g. iterative), provide a linear tree representing its execution state over time.

      The "executionTree" MUST have the following recursive schema:
      {
        "state": "String representing the current state (e.g. '[5, 2]' or 'fib(5)')",
        "description": "ULTRA-SHORT explanation of what happens in this node (max 5 words)",
        "children": [
          // Array of child nodes with the exact same structure (state, description, children).
          // If this is a leaf node, children should be an empty array [].
        ]
      }

      Return ONLY a raw JSON object matching the schema: { "code": "", "explanation": [], "executionTree": {} }`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a specialized JSON-generating algorithmic API. Output ONLY raw JSON matching the exact schema provided.",
        },
        {
          role: "user",
          content: prompt,
        }
      ],
      model: "openai/gpt-oss-120b",
      response_format: { type: "json_object" },
      temperature: 0.1,
    });

    const responseText = chatCompletion.choices[0]?.message?.content || "";
    
    // Parse the generated JSON response
    const parsedData = JSON.parse(responseText);

    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error('Error generating visualization data:', error);
    const message = error.message || 'Failed to generate visualization. Check server logs.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
