interface ProviderBadgeProps {
  status: 'idle' | 'loading' | 'fallback';
  provider?: string;
  failedProvider?: string;
  nextProvider?: string;
}

export const ProviderBadge = ({ status, provider, failedProvider, nextProvider }: ProviderBadgeProps) => {
  if (status === 'loading') {
    return (
      <span className="text-blue-600 font-bold flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping shrink-0" />
        Routing &rarr; {provider}
      </span>
    );
  }

  if (status === 'fallback') {
    return (
      <span className="text-rose-600 font-bold flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
        {failedProvider} ❌ &rarr; Rerouting &rarr; {nextProvider}
      </span>
    );
  }

  return (
    <span className="text-emerald-600 font-bold flex items-center gap-2">
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
      Network: Standby
    </span>
  );
};
