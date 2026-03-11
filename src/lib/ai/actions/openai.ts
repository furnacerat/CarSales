"use server";

import OpenAI from 'openai';
import { AIPrompts } from '../prompts';

// Initialize the OpenAI client. It will automatically pick up process.env.OPENAI_API_KEY
const openai = new OpenAI();

export async function askOpenAI(
    systemPrompt: string,
    userPrompt: string,
    maxTokens: number = 300
) {
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini", // fast and accurate for typical text generation
            temperature: 0.7,
            max_tokens: maxTokens,
            messages: [
                { role: "system", content: systemPrompt },
                { role: "system", content: AIPrompts.generalTone },
                { role: "user", content: userPrompt }
            ],
        });

        return response.choices[0]?.message?.content?.trim() || "I'm sorry, I couldn't generate a response.";
    } catch (error: any) {
        console.error("OpenAI Server Action Error:", error);
        throw new Error(error.message || "Failed to communicate with AI.");
    }
}
