import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is not configured.' }, { status: 500 });
    }

    const { problem, language = 'Python 3' } = await req.json();

    if (!problem) {
      return NextResponse.json({ error: 'Problem description is required.' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const prompt = `
      You are an expert algorithms instructor.
      A user has provided the following Data Structures and Algorithms (DSA) problem:
      "${problem}"

      Your task is to analyze this problem (focusing on algorithms that break down into subproblems like Merge Sort, Quick Sort, or recursive functions) and return a JSON object with three fields:
      1. "solutions": An object containing three string fields: "bruteForce", "better", and "optimal". Each field must contain the pure ${language} code for that algorithmic approach. If a "better" approach doesn't exist, just provide a slightly optimized brute force or repeat optimal. DO NOT INCLUDE A SINGLE COMMENT (NO // OR # OR block comments) IN ANY OF THE CODE.
      2. "explanation": An array of strings, where each string is a clear, step-by-step explanation of the optimal algorithm's logic.
      3. "trees": An object containing three fields: "bruteForce", "better", and "optimal". Each field MUST be a nested JSON object representing the execution/recursion tree of that specific algorithm. If an approach does not have a recursive tree (e.g. iterative), provide a linear tree representing its execution state over time.

      Each execution tree MUST have the following recursive schema:
      {
        "state": "String representing the current state (e.g. '[5, 2, 9, 1, 5, 6]' or 'fib(5)')",
        "description": "Short explanation of what happens in this node",
        "children": [
          // Array of child nodes with the exact same structure (state, description, children).
          // If this is a leaf node, children should be an empty array [].
        ]
      }

      Ensure the JSON is perfectly valid and accurately reflects a tree structure.
    `;

    let result;
    let retries = 3;
    while (retries > 0) {
      try {
        result = await model.generateContent(prompt);
        break;
      } catch (error: any) {
        if (error.status === 503 && retries > 1) {
          retries--;
          console.warn(`Gemini API 503 error. Retrying in 5 seconds... (${retries} retries left)`);
          await new Promise(res => setTimeout(res, 5000));
        } else if (error.status === 429) {
          throw new Error("API Rate Limit Exceeded (429 Too Many Requests). Please wait 60 seconds and try again.");
        } else {
          throw error;
        }
      }
    }
    
    if (!result) {
        throw new Error("Failed to generate content after retries.");
    }
    const response = await result.response;
    const text = response.text();
    
    // Strip out markdown code blocks if the model adds them
    let jsonStr = text;
    if (jsonStr.startsWith('\`\`\`json')) {
      jsonStr = jsonStr.replace(/^\`\`\`json\n/, '').replace(/\n\`\`\`$/, '');
    } else if (jsonStr.startsWith('\`\`\`')) {
      jsonStr = jsonStr.replace(/^\`\`\`\n/, '').replace(/\n\`\`\`$/, '');
    }
    
    const parsedData = JSON.parse(jsonStr);

    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error('Error generating visualization data:', error);
    const message = error.message || 'Failed to generate visualization. Check server logs.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
