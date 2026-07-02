import { useState } from 'react';
import { useCloudSync } from '../hooks/useCloudSync';

export const CloudSyncManager = () => {
  const {
    syncCode,
    isConnected,
    generateCode,
    connectSync,
    disconnectSync,
    pushImmediately
  } = useCloudSync();

  const [inputCode, setInputCode] = useState('');
  const [copyStatus, setCopyStatus] = useState('Скопировать код');
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'done'>('idle');
  const [isLinking, setIsLinking] = useState(false);

  const handleCopy = () => {
    if (!syncCode) return;
    navigator.clipboard.writeText(syncCode);
    setCopyStatus('Скопировано!');
    setTimeout(() => setCopyStatus('Скопировать код'), 2000);
  };

  const handleManualPush = async () => {
    setSyncStatus('syncing');
    await pushImmediately();
    setSyncStatus('done');
    setTimeout(() => setSyncStatus('idle'), 2000);
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim() || inputCode.trim().length < 4) return;
    
    setIsLinking(true);
    try {
      const success = await connectSync(inputCode);
      if (success) {
        setInputCode('');
      } else {
        alert('Не удалось подключиться. Проверь код синхронизации и сеть.');
      }
    } catch (err) {
      console.error(err);
      alert('Ошибка подключения устройства.');
    } finally {
      setIsLinking(false);
    }
  };

  return (
    <div style={{
      border: '1px solid var(--line-soft)', borderRadius: 'var(--r-xl)',
      background: 'var(--bg-02)', padding: 20, display: 'flex', flexDirection: 'column',
      gap: 16, position: 'relative', overflow: 'hidden'
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid var(--line-soft)', paddingBottom: 12, position: 'relative', zIndex: 10
      }}>
        <div>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 800,
            color: 'var(--ink-03)', textTransform: 'uppercase', letterSpacing: '0.15em', display: 'block'
          }}>Облачная синхронизация</span>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-04)',
            textTransform: 'uppercase', letterSpacing: '0.15em'
          }}>Протокол Nomad Link (опционально)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{
            width: 8, height: 8, borderRadius: 4,
            background: isConnected ? 'var(--teal)' : 'var(--bg-04)',
            animation: isConnected ? 'blink 2s ease-in-out infinite' : 'none'
          }} />
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
            color: isConnected ? 'var(--teal)' : 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.1em'
          }}>
            {isConnected ? 'Подключено' : 'Офлайн режим'}
          </span>
        </div>
      </div>

      <div style={{ position: 'relative', zIndex: 10 }}>
        {isConnected ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{
              fontFamily: 'var(--font-sans)', fontSize: 10, color: 'var(--ink-03)', lineHeight: 1.6
            }}>
              Твоё сохранение привязано к облаку. Скопируй код ниже, чтобы привязать другие устройства и автоматически делиться прогрессом.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'center' }}>
              <div style={{
                background: 'var(--bg-03)', border: '1px solid var(--line-soft)',
                borderRadius: 'var(--r-md)', padding: '10px 16px', textAlign: 'center',
                fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 800, letterSpacing: '0.15em',
                color: 'var(--blue)', userSelect: 'all'
              }}>
                {syncCode}
              </div>
              <button
                onClick={handleCopy}
                className="btn btn-ghost"
                style={{ padding: '10px 0', fontSize: 9, justifyContent: 'center' }}
              >
                {copyStatus === 'Скопировано!' ? '[СКОПИРОВАНО] ✦' : 'Скопировать код ›'}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, paddingTop: 8 }}>
              <button
                onClick={handleManualPush}
                disabled={syncStatus !== 'idle'}
                className="btn btn-blue"
                style={{
                  padding: '10px 0', fontSize: 9, justifyContent: 'center',
                  opacity: syncStatus !== 'idle' ? 0.5 : 1
                }}
              >
                {syncStatus === 'syncing' ? 'Синхронизация... ✦' : syncStatus === 'done' ? '✓ Синхронизировано' : 'Отправить прогресс ›'}
              </button>

              <button
                onClick={disconnectSync}
                className="btn btn-ghost"
                style={{
                  padding: '10px 0', fontSize: 9, justifyContent: 'center',
                  color: 'var(--rust)', border: '1px solid var(--rust)'
                }}
              >
                断 Отключить связь
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{
              fontFamily: 'var(--font-sans)', fontSize: 10, color: 'var(--ink-04)', lineHeight: 1.6
            }}>
              Сгенерируй уникальный код синхронизации, чтобы загрузить прогресс, или введи код с другого устройства для синхронизации.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Generate Trigger */}
              <button
                onClick={generateCode}
                className="btn btn-blue"
                style={{ width: '100%', padding: '12px 0', fontSize: 10, justifyContent: 'center' }}
              >
                Создать новую комнату синхронизации ›
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
                <div style={{ height: 1, background: 'var(--line-soft)', flex: 1 }} />
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 8, fontWeight: 800, color: 'var(--ink-04)',
                  textTransform: 'uppercase', letterSpacing: '0.15em'
                }}>Или привязать существующую</span>
                <div style={{ height: 1, background: 'var(--line-soft)', flex: 1 }} />
              </div>

              {/* Link Input Form */}
              <form onSubmit={handleConnect} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                  placeholder="ВВЕДИ КОД СИНХРОНИЗАЦИИ..."
                  maxLength={6}
                  className="v-input"
                  style={{
                    flex: 1, textAlign: 'center', letterSpacing: '0.15em', textTransform: 'uppercase',
                    fontSize: 11
                  }}
                />
                <button
                  type="submit"
                  disabled={isLinking || !inputCode.trim() || inputCode.trim().length < 4}
                  className="btn btn-ghost"
                  style={{
                    padding: '10px 16px', fontSize: 9, flexShrink: 0,
                    opacity: isLinking || !inputCode.trim() || inputCode.trim().length < 4 ? 0.3 : 1
                  }}
                >
                  {isLinking ? 'Подключение...' : 'Привязать устройство'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
