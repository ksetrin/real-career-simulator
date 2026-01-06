import type { NarrativeScene } from '../../shared/types';

export const NARRATIVE_SCENES: NarrativeScene[] = [
  {
    level: 5,
    id: 'first-steps',
    messages: [
      {
        role: 'mentor',
        text: 'Ты только что сдал свой первый ≥ 90. Это редкий момент — запомни его. Сейчас ловушка — почивать на лаврах. Один хороший ответ не делает тебя готовым. Он показывает — ты можешь. Продолжай.',
      },
      { role: 'player', text: 'Понял. Двигаюсь дальше.' },
    ],
  },
  {
    level: 10,
    id: 'first-failure',
    messages: [
      {
        role: 'mentor',
        text: 'Тебя завалили на live-code. Это нормально. Каждый senior был там. Failure — это не результат, это сигнал, где копать. Посмотри на свои слабые категории в Mainframe. Это твой следующий фокус.',
      },
      { role: 'player', text: 'Зайду в Mainframe, посмотрю на радар.' },
    ],
  },
  {
    level: 15,
    id: 'quality-shift',
    messages: [
      {
        role: 'mentor',
        text: 'Ты заметил? Ответы стали глубже. Это не уровень — это качественный сдвиг. Senior, который не считает себя senior — это хорошо. Значит, ты продолжаешь расти. Пора целиться выше. Google Tech Lead. BigTech.',
      },
      { role: 'player', text: 'Готов к следующему уровню.' },
    ],
  },
  {
    level: 20,
    id: 'imposter',
    messages: [
      {
        role: 'mentor',
        text: 'Imposter syndrome на этом уровне — это норма. Ты смотришь на тех кто выше и думаешь: «я не дотягиваю». Но посмотри вниз — сколько людей смотрят на тебя снизу. L20 — это уже не junior territory. Это настоящий middle.',
      },
      { role: 'player', text: 'Да, ты прав. Продолжаю.' },
    ],
  },
  {
    level: 25,
    id: 'ready',
    messages: [
      {
        role: 'mentor',
        text: 'L25. Большинство людей никогда сюда не доходят. Не потому что неспособны — потому что сдаются раньше. Ты не сдался. Твой профиль сейчас — это конкурентное преимущество. Выходи на рынок. Ты готов.',
      },
      { role: 'player', text: 'Спасибо. Пора на реальное интервью.' },
    ],
  },
];
