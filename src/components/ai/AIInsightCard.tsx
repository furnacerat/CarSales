import React from 'react';
import { Sparkles } from 'lucide-react';
import { Card } from '@/components/ui';

interface AIInsightCardProps {
    title?: string;
    insights: string[];
}

export function AIInsightCard({ title = "AI Sales Brief", insights }: AIInsightCardProps) {
    if (!insights || insights.length === 0) return null;

    return (
        <Card className="relative overflow-hidden border-[#a78bfa]/30 bg-[#1a1a24]/80">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <Sparkles size={100} className="text-[#a78bfa]" />
            </div>
            <div className="relative p-5">
                <div className="flex items-center gap-2 mb-4">
                    <div className="p-2 bg-[#a78bfa]/20 rounded-lg text-[#a78bfa] glow-accent">
                        <Sparkles size={18} />
                    </div>
                    <h3 className="text-sm font-semibold text-white tracking-wide">{title}</h3>
                </div>
                <ul className="space-y-3">
                    {insights.map((insight, idx) => (
                        <li key={idx} className="flex gap-3 text-sm text-gray-300">
                            <span className="text-[#a78bfa] mt-0.5">•</span>
                            <span className="leading-relaxed">{insight}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </Card>
    );
}
