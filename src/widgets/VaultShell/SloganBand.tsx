import { useState, useEffect } from 'react';
import { useGameStore } from '../../shared/store/useGameStore';
import { getCurrentEvent } from '../../entities/player/lib/weeklyEvent';

export const SloganBand = () => {
  const streak = useGameStore(s => s.streak);
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const event = getCurrentEvent();
  const dateStr = time.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }).toUpperCase();
  const timeStr = time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  const marqueeContent = (
    <>
      <b>Interview Defense Corp.</b>
      <span>·</span>
      {event && <><b>{event.name.toUpperCase()}</b> · {event.description}<span>·</span></>}
      {streak > 0 && <>Streak day {streak} — keep deploying<span>·</span></>}
      <b>«A better engineer, today.»</b>
      <span>·</span>
      <b>Interview Defense Corp.</b>
      <span>·</span>
      {event && <><b>{event.name.toUpperCase()}</b> · {event.description}<span>·</span></>}
      {streak > 0 && <>Streak day {streak} — keep deploying<span>·</span></>}
      <b>«A better engineer, today.»</b>
      <span>·</span>
    </>
  );

  return (
    <div className="slogan-band">
      <span className="marker">▼ VAULT · OS</span>
      <span>v 1.0 · career simulation terminal</span>
      <div className="grow">
        <div className="marquee">{marqueeContent}</div>
      </div>
      <span>{dateStr} · {timeStr}</span>
    </div>
  );
};
