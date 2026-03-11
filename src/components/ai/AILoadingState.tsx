import React from 'react';
import { Brain } from 'lucide-react';

export function AILoadingState({ text = "AI is thinking..." }: { text?: string }) {
    return (
        <div className="flex items-center gap-3 p-4 text-[#a78bfa] animate-pulse">
            <Brain className="animate-float" size={20} />
            <span className="text-sm font-medium">{text}</span>
        </div>
    );
}
