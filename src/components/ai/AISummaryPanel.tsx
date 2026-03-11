import React from 'react';
import { Brain } from 'lucide-react';
import { Card } from '@/components/ui';
import { AILoadingState } from './AILoadingState';

interface AISummaryPanelProps {
    summary?: string;
    nextMove?: string;
    isLoading?: boolean;
}

export function AISummaryPanel({ summary, nextMove, isLoading }: AISummaryPanelProps) {
    if (isLoading) {
        return (
            <Card className="border-[#a78bfa]/30 bg-[#1a1a24]/80 p-5">
                <AILoadingState text="Generating customer insights..." />
            </Card>
        );
    }

    if (!summary && !nextMove) return null;

    return (
        <Card className="border-[#a78bfa]/30 bg-[#1a1a24]/80 p-5 relative overflow-hidden">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-[#a78bfa]/20 rounded-lg text-[#a78bfa]">
                    <Brain size={18} />
                </div>
                <h3 className="text-sm font-semibold text-white tracking-wide">AI Customer Analyst</h3>
            </div>
            <div className="space-y-4">
                {summary && (
                    <div>
                        <h4 className="text-xs uppercase tracking-wider text-gray-500 mb-1">Summary</h4>
                        <p className="text-sm text-gray-300 leading-relaxed">{summary}</p>
                    </div>
                )}
                {nextMove && (
                    <div>
                        <h4 className="text-xs uppercase tracking-wider text-gray-500 mb-1">Recommended Next Move</h4>
                        <div className="p-3 bg-[#a78bfa]/10 border border-[#a78bfa]/20 rounded-xl text-sm text-[#a78bfa]">
                            {nextMove}
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
}
