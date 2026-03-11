import React, { useState } from 'react';
import { MessageSquare, Copy, Check } from 'lucide-react';
import { Card, Button, Tabs, TextArea } from '@/components/ui';
import { AILoadingState } from './AILoadingState';

interface AIMessageGeneratorProps {
    message?: string;
    isLoading?: boolean;
    onGenerate: (type: 'text' | 'email', tone: string) => void;
}

export function AIMessageGenerator({ message, isLoading, onGenerate }: AIMessageGeneratorProps) {
    const [type, setType] = useState('text');
    const [tone, setTone] = useState('professional');
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (message) {
            navigator.clipboard.writeText(message);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <Card className="border-[#00d4ff]/30 bg-[#1a1a24]/80 p-5">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-[#00d4ff]/20 rounded-lg text-[#00d4ff]">
                    <MessageSquare size={18} />
                </div>
                <h3 className="text-sm font-semibold text-white tracking-wide">AI Follow-Up Writer</h3>
            </div>

            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 border border-white/10 rounded-xl p-1 bg-[#1a1a22]">
                        <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mx-2 mt-1 mb-1">Type</label>
                        <Tabs
                            tabs={[
                                { id: 'text', label: 'Text' },
                                { id: 'email', label: 'Email' }
                            ]}
                            activeTab={type}
                            onChange={setType}
                        />
                    </div>
                    <div className="flex-[2] border border-white/10 rounded-xl p-1 bg-[#1a1a22] overflow-x-auto">
                        <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mx-2 mt-1 mb-1">Tone</label>
                        <Tabs
                            tabs={[
                                { id: 'professional', label: 'Pro' },
                                { id: 'warm', label: 'Warm' },
                                { id: 'casual', label: 'Casual' },
                                { id: 'urgent', label: 'Urgent' }
                            ]}
                            activeTab={tone}
                            onChange={setTone}
                        />
                    </div>
                </div>

                <Button
                    variant="secondary"
                    className="w-full bg-[#00d4ff]/10 hover:bg-[#00d4ff]/20 text-[#00d4ff] border-[#00d4ff]/30 transition-all font-semibold"
                    onClick={() => onGenerate(type as any, tone)}
                    disabled={isLoading}
                >
                    Generate Message
                </Button>

                {isLoading && <AILoadingState text="Drafting message..." />}

                {!isLoading && message && (
                    <div className="relative mt-4 animate-fade-in">
                        <TextArea
                            value={message}
                            readOnly
                            rows={type === 'email' ? 6 : 4}
                            className="pr-10 text-sm leading-relaxed"
                        />
                        <button
                            onClick={handleCopy}
                            className="absolute top-3 right-3 p-1.5 bg-[#1a1a22] rounded-md text-gray-400 hover:text-white border border-white/10"
                            title="Copy to clipboard"
                        >
                            {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                        </button>
                    </div>
                )}
            </div>
        </Card>
    );
}
