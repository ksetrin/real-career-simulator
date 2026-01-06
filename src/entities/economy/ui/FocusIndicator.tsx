import { useGameStore } from '../../../shared/store/useGameStore';
import { CRYPTO_FOCUS_RESTORE_ONE, CRYPTO_FOCUS_RESTORE_ALL, MAX_FOCUS_CAPACITY } from '../../../shared/constants/economy';

interface FocusIndicatorProps {
  description: string;
  onVisitTavern?: () => void;
  onBack?: () => void;
}

export const FocusIndicator = ({ description, onVisitTavern, onBack }: FocusIndicatorProps) => {
  const crypto = useGameStore(s => s.crypto);
  const buyFocus = useGameStore(s => s.actions.buyFocus);

  return (
    <div className="text-center py-10 md:py-12 px-6 md:px-8 bg-white border border-dashed border-slate-200 rounded-3xl w-full shadow-sm">
      <div className="text-4xl mb-4">🪫</div>
      <h3 className="text-lg font-bold text-slate-800 mb-2">Out of Focus Capacity</h3>
      <p className="text-sm text-slate-500 mb-6 font-medium">{description}</p>
      
      <div className="flex flex-col gap-3 max-w-sm mx-auto">
        <button
          onClick={() => buyFocus(1, CRYPTO_FOCUS_RESTORE_ONE)}
          disabled={crypto < CRYPTO_FOCUS_RESTORE_ONE}
          className="px-6 py-3 bg-white border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 disabled:opacity-50 transition-all text-sm cursor-pointer w-full flex justify-between items-center"
        >
          <span>Restore 1 Focus</span>
          <span className="text-amber-600 font-mono font-bold">- {CRYPTO_FOCUS_RESTORE_ONE} ₿</span>
        </button>
        
        <button
          onClick={() => buyFocus(MAX_FOCUS_CAPACITY, CRYPTO_FOCUS_RESTORE_ALL)}
          disabled={crypto < CRYPTO_FOCUS_RESTORE_ALL}
          className="px-6 py-3 bg-white border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 disabled:opacity-50 transition-all text-sm cursor-pointer w-full flex justify-between items-center"
        >
          <span>Restore All Focus</span>
          <span className="text-amber-600 font-mono font-bold">- {CRYPTO_FOCUS_RESTORE_ALL} ₿</span>
        </button>
        
        <div className="flex justify-center gap-4 mt-2">
          {onBack && (
            <button
              onClick={onBack}
              className="px-6 py-2 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all uppercase text-[10px] tracking-wider cursor-pointer"
            >
              Back
            </button>
          )}
          {onVisitTavern && (
            <button
              onClick={onVisitTavern}
              className="px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl uppercase text-[10px] tracking-widest cursor-pointer transition-colors shadow-sm"
            >
              Visit Tavern
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
