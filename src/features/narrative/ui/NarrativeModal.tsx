import type { NarrativeScene } from '../../../shared/types';

interface NarrativeModalProps {
  scene: NarrativeScene;
  currentMsgIndex: number;
  advance: () => void;
  close: () => void;
  interpolate: (text: string) => string;
}

export const NarrativeModal = ({
  scene,
  currentMsgIndex,
  advance,
  close,
  interpolate,
}: NarrativeModalProps) => {
  const visibleMessages = scene.messages.slice(0, currentMsgIndex + 1);
  const isLast = currentMsgIndex >= scene.messages.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={close}
    >
      <div
        className="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">💬</span>
            <span className="text-xs font-black text-slate-700 uppercase tracking-widest">
              Разговор с ментором
            </span>
          </div>
          <button
            onClick={close}
            className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer leading-none"
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>

        {/* Chat messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 max-h-96">
          {visibleMessages.map((msg, i) => {
            const isMentor = msg.role === 'mentor';
            return (
              <div
                key={i}
                className={`flex items-end gap-2 ${isMentor ? 'justify-start' : 'justify-end'} animate-in fade-in duration-300`}
              >
                {isMentor && (
                  <div className="shrink-0 w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-sm">
                    🧑‍💼
                  </div>
                )}
                <div
                  className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    isMentor
                      ? 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                      : 'bg-indigo-600 text-white rounded-br-sm'
                  }`}
                >
                  {interpolate(msg.text)}
                </div>
                {!isMentor && (
                  <div className="shrink-0 w-8 h-8 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-sm">
                    👤
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action button */}
        <div className="px-4 py-4 border-t border-slate-100">
          {isLast ? (
            <button
              onClick={close}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-widest rounded-xl cursor-pointer transition-all"
            >
              Закрыть
            </button>
          ) : (
            <button
              onClick={advance}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest rounded-xl cursor-pointer transition-all"
            >
              Далее →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
