interface FocusIndicatorProps {
  description: string;
  onVisitTavern: () => void;
  onBack?: () => void;
}

export const FocusIndicator = ({ description, onVisitTavern, onBack }: FocusIndicatorProps) => (
  <div className="text-center py-10 md:py-12 px-6 md:px-8 bg-white border border-dashed border-slate-200 rounded-3xl w-full shadow-sm">
    <div className="text-4xl mb-4">🪫</div>
    <h3 className="text-lg font-bold text-slate-800 mb-2">Out of Focus Capacity</h3>
    <p className="text-sm text-slate-500 mb-6 font-medium">{description}</p>
    <div className="flex justify-center gap-4">
      {onBack && (
        <button
          onClick={onBack}
          className="px-6 py-3 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all uppercase text-sm tracking-wider cursor-pointer"
        >
          Back
        </button>
      )}
      <button
        onClick={onVisitTavern}
        className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl uppercase text-[10px] tracking-widest cursor-pointer transition-colors shadow-sm"
      >
        {onBack ? 'Go to Tavern' : 'Visit Tavern'}
      </button>
    </div>
  </div>
);
