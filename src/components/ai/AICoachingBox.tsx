import React from 'react';
import { Target, TrendingUp, AlertCircle } from 'lucide-react';
import { Card, Button } from '@/components/ui';
import { AILoadingState } from './AILoadingState';

interface AICoachingBoxProps {
    insights?: string[];
    isLoading?: boolean;
    onRefresh?: () => void;
}

export function AICoachingBox({ insights, isLoading, onRefresh }: AICoachingBoxProps) {
    return (
        <Card className="border-[#f59e0b]/30 bg-[#1a1a24]/80 p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
                <Target size={120} className="text-[#f59e0b]" />
            </div>

            <div className="relative">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-[#f59e0b]/20 rounded-lg text-[#f59e0b] glow-warning">
                            <TrendingUp size={18} />
                        </div>
                        <h3 className="text-sm font-semibold text-white tracking-wide">AI Performance Coach</h3>
                    </div>
                    {onRefresh && (
                        <Button variant="ghost" size="sm" onClick={onRefresh} disabled={isLoading} className="text-[#f59e0b] hover:text-[#f59e0b] hover:bg-[#f59e0b]/10">
                            Refresh Analysis
                        </Button>
                    )}
                </div>

                {isLoading ? (
                    <AILoadingState text="Analyzing your scoreboard data..." />
                ) : (
                    <div className="space-y-3 mt-4 animate-fade-in">
                        {insights && insights.length > 0 ? (
                            insights.map((insight, idx) => (
                                <div key={idx} className="flex gap-3 p-3 bg-[#1a1a22] border border-white/5 rounded-xl text-sm text-gray-300">
                                    <span className="text-[#f59e0b] mt-0.5"><AlertCircle size={16} /></span>
                                    <span className="leading-relaxed">{insight}</span>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-gray-500">No coaching insights available.</p>
                        )}
                    </div>
                )}
            </div>
        </Card>
    );
}
