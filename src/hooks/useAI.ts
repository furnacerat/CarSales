"use client";

import { useState, useCallback } from 'react';

export function useAI() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const execute = useCallback(async <T,>(action: () => Promise<T>): Promise<T | null> => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await action();
            return result;
        } catch (err: any) {
            setError(err.message || 'An error occurred while calling AI.');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    return {
        isLoading,
        error,
        execute
    };
}
