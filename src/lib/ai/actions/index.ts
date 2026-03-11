"use server";

import { askOpenAI } from './openai';
import { AIPrompts } from '../prompts';
import { Vehicle } from '@/types';

export async function generateDashboardBrief(): Promise<string[]> {
    const prompt = `Generate a daily outline of exactly 3 bullet points for my dashboard summary. Format as a pure JSON array of strings, e.g. ["Point 1", "Point 2", "Point 3"]. Do not include markdown formatting.
Context: I am a car salesperson checking my dashboard at the start of the day.
Make up realistic scenarios like one hot lead follow-up, one overdue task, and one coaching insight about my stats. Keep each entirely under 25 words.`;

    const response = await askOpenAI(AIPrompts.salesCoach, prompt, 200);
    try {
        const parsed = JSON.parse(response);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {
        // Fallback if AI didn't format perfectly as JSON
        return response.split('\n').filter(line => line.trim().length > 0).slice(0, 3).map(line => line.replace(/^-\s*/, '').replace(/^"|"$/g, ''));
    }
    return ["You have 2 overdue hot leads that need attention.", "Focus on firming up appointments today.", "Follow up with Marcus Reed about the Explorer."];
}

export async function generateCustomerSummary(customerData?: any): Promise<{ summary: string, nextMove: string }> {
    const dataStr = customerData ? JSON.stringify(customerData) : "No explicit data provided. Assume a generic scenario where the customer is looking at an SUV and cares about third-row seating but is worried about the payment.";
    const prompt = `Based on this customer data: ${dataStr}
Return a JSON object with two keys: "summary" (2-4 sentences summarizing buying intent, concerns, blockers) and "nextMove" (1 practically actionable sentence on what to do next). Do not include any outside formatting or markdown, just the JSON string.`;

    const response = await askOpenAI(AIPrompts.customerAnalyst, prompt, 300);
    try {
        const parsed = JSON.parse(response);
        return {
            summary: parsed.summary || "Customer values safety and family seating more than style.",
            nextMove: parsed.nextMove || "Strong next step: send payment options and invite them back."
        };
    } catch (e) {
        return {
            summary: response || "Customer values safety and family seating more than style.",
            nextMove: "Strong next step: send payment options and invite them back."
        };
    }
}

export type FollowUpTone = 'professional' | 'warm' | 'confident' | 'urgent' | 'casual';

export async function generateFollowUpMessage(customerData: any, type: 'text' | 'email' | 'call' | 'voicemail' = 'text', tone: FollowUpTone = 'professional'): Promise<string> {
    const dataStr = customerData ? JSON.stringify(customerData) : "Assume customer name is Mike and he looked at a black F-150 recently.";
    const prompt = `Draft a ${tone} ${type} message to follow up with this customer. Data: ${dataStr}.
Keep texts under 2 sentences. Keep emails under 4 short paragraphs. Keep it realistic for a real dealership. Address the customer directly.`;

    const response = await askOpenAI(AIPrompts.followUpWriter, prompt, 250);
    return response.replace(/^"|"$/g, ''); // Clean up stray quotes if AI includes them
}

export async function generateCarMatchExplanation(vehicle?: any, customerPreferences?: any): Promise<{ reason: string, alternative?: string }> {
    const vehStr = vehicle ? JSON.stringify(vehicle) : "2022 Honda Pilot EX-L";
    const prefStr = customerPreferences ? JSON.stringify(customerPreferences) : "Needs third row seating, payment around $600/mo, prefers reliable brands.";

    const prompt = `Compare this inventory vehicle: ${vehStr} against customer preferences: ${prefStr}.
Return a JSON object with exactly two keys: "reason" (1-2 sentences explaining why it's a match) and "alternative" (1 sentence suggesting a safer/backup option if budget is tight).
Do not include markdown tags, just return the JSON.`;

    const response = await askOpenAI(AIPrompts.inventoryMatcher, prompt, 250);
    try {
        const parsed = JSON.parse(response);
        return {
            reason: parsed.reason || `This vehicle is a strong fit based on the requested preferences.`,
            alternative: parsed.alternative || "Consider looking at a slightly older model year if payment is the primary concern."
        };
    } catch (e) {
        return {
            reason: `This vehicle is a strong fit based on the requested preferences.`,
            alternative: response
        };
    }
}

export async function generateScoreboardCoaching(stats?: any): Promise<string[]> {
    const statStr = stats ? JSON.stringify(stats) : "Appointments: okay. Follow-ups: slipping. Sold: exactly on track but heavy on phone leads.";
    const prompt = `Analyze these stats: ${statStr}. 
Provide 3 concise bullet points of coaching advice focused on what's going well, where deals are being lost, and what to focus on this week. 
Return exactly as a valid JSON array of strings, e.g. ["Point 1", "Point 2", "Point 3"]. Format nothing else.`;

    const response = await askOpenAI(AIPrompts.performanceCoach, prompt, 200);
    try {
        const parsed = JSON.parse(response);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {
        return response.split('\n').filter(line => line.trim().length > 0).slice(0, 3).map(line => line.replace(/^-\s*/, '').replace(/^"|"$/g, ''));
    }

    return ["Keep pushing for appointments.", "Ensure your follow-up consistency improves.", "Prioritize hot leads."];
}

export async function sendChatMessage(message: string, context?: any): Promise<string> {
    const ctxStr = context ? `Context of current app page: ${JSON.stringify(context)}` : "";
    const prompt = `${ctxStr}\n\nSalesperson question: "${message}"\nGive a concise, helpful, practical answer.`;

    const response = await askOpenAI(AIPrompts.salesCoach, prompt, 350);
    return response;
}

export async function scrapeInventoryFromUrl(url: string): Promise<Vehicle[]> {
    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch URL`);
        }

        let html = await response.text();

        // Lightweight HTML sanitization to reduce tokens
        html = html.replace(/<(script|style|svg|noscript)[^>]*>[\s\S]*?<\/\1>/gi, '');
        html = html.replace(/<[^>]+>/g, ' ');
        html = html.replace(/\s+/g, ' ').trim();

        if (html.length > 20000) {
            html = html.substring(0, 20000);
        }

        const prompt = `Extract all sensible vehicles from the following text buffer. Text: ${html}`;

        const aiResponse = await askOpenAI(AIPrompts.inventoryScraper, prompt, 2000);

        try {
            const match = aiResponse.match(/\[[\s\S]*\]/);
            const jsonStr = match ? match[0] : aiResponse;
            const parsed = JSON.parse(jsonStr);
            if (Array.isArray(parsed)) {
                return parsed as Vehicle[];
            }
        } catch (parseError) {
            console.error("AI returned invalid JSON array", aiResponse);
            throw new Error("AI failed to extract vehicles into the necessary JSON format.");
        }

        return [];
    } catch (e: any) {
        console.error("Scraping error:", e);
        throw new Error(`Unable to extract inventory from URL: ${e.message}`);
    }
}
