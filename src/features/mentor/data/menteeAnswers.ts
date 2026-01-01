export interface MenteeSubmission {
  id: string;
  question: string;
  category: string;
  menteeAnswer: string;
  difficulty: 'junior' | 'middle';
}

export const MENTEE_ANSWERS: MenteeSubmission[] = [
  {
    id: 'ma1',
    question: 'Что такое замыкание в JavaScript?',
    category: 'javascript',
    menteeAnswer: 'Замыкание — это когда функция запоминает переменные из внешней области видимости. Типа функция внутри функции может использовать переменные снаружи.',
    difficulty: 'junior',
  },
  {
    id: 'ma2',
    question: 'В чём разница между == и === в JavaScript?',
    category: 'javascript',
    menteeAnswer: '=== это строгое сравнение, оно проверяет и тип и значение. А == только значение. Например 0 == false это true, но 0 === false это false.',
    difficulty: 'junior',
  },
  {
    id: 'ma3',
    question: 'Что такое event loop в JavaScript?',
    category: 'javascript',
    menteeAnswer: 'Event loop это такая штука которая следит за очередью задач. Когда стек вызовов пустой, он берёт задачи из очереди и выполняет их. Поэтому setTimeout 0 выполняется после синхронного кода.',
    difficulty: 'junior',
  },
  {
    id: 'ma4',
    question: 'Объясни разницу между var, let и const.',
    category: 'javascript',
    menteeAnswer: 'var это старый способ, у него функциональная область видимости и он поднимается наверх. let и const блочные. const нельзя переназначить, но объект изменить можно. let можно переназначить. Ещё var в глобальном scope становится свойством window.',
    difficulty: 'junior',
  },
  {
    id: 'ma5',
    question: 'Что такое Virtual DOM в React и зачем он нужен?',
    category: 'react',
    menteeAnswer: 'Virtual DOM это копия реального DOM в памяти. React обновляет сначала Virtual DOM, потом сравнивает с реальным и обновляет только те части которые изменились. Это быстрее чем каждый раз перерисовывать всё.',
    difficulty: 'junior',
  },
  {
    id: 'ma6',
    question: 'Что такое хук useEffect и когда его использовать?',
    category: 'react',
    menteeAnswer: 'useEffect это для side effects. Например запросы на сервер, подписки, работа с DOM. Он запускается после рендера. Если передать массив зависимостей пустой — запустится только один раз при монтировании. Если не передать — каждый рендер. Если передать зависимости — когда они меняются.',
    difficulty: 'middle',
  },
  {
    id: 'ma7',
    question: 'Что такое Promise и как работает цепочка then?',
    category: 'javascript',
    menteeAnswer: 'Promise это обещание что когда-то вернёт результат. Он может быть в трёх состояниях: pending, fulfilled, rejected. then принимает коллбэк который вызывается когда промис выполнился. Можно цепочкой вызывать несколько then. catch ловит ошибки.',
    difficulty: 'junior',
  },
  {
    id: 'ma8',
    question: 'Что такое box model в CSS?',
    category: 'css',
    menteeAnswer: 'Box model это как браузер считает размеры элемента. У элемента есть content, потом padding, потом border, потом margin. По умолчанию width это только content, поэтому надо добавлять padding к ширине. С box-sizing: border-box ширина включает padding и border.',
    difficulty: 'junior',
  },
  {
    id: 'ma9',
    question: 'Что такое TypeScript и зачем он нужен?',
    category: 'typescript',
    menteeAnswer: 'TypeScript это JavaScript с типами. Он позволяет писать типизированный код и находить ошибки ещё до запуска. Компилируется в обычный JS. Помогает в больших проектах когда много людей работают вместе.',
    difficulty: 'junior',
  },
  {
    id: 'ma10',
    question: 'Что такое Big O нотация и зачем она нужна?',
    category: 'algorithms',
    menteeAnswer: 'Big O это способ описать как быстро работает алгоритм. O(1) это константное время, O(n) это линейное — чем больше данных тем дольше. O(n²) это квадратичное — вложенные циклы. Помогает понять насколько алгоритм масштабируется.',
    difficulty: 'junior',
  },
  {
    id: 'ma11',
    question: 'Объясни паттерн Observer.',
    category: 'patterns',
    menteeAnswer: 'Observer это когда есть один объект который за чем-то следит, и другие объекты которые хотят знать об изменениях. Первый называется subject или publisher, вторые — observers или subscribers. Когда что-то меняется в subject, он уведомляет всех observers. Это как addEventListener в JavaScript.',
    difficulty: 'middle',
  },
  {
    id: 'ma12',
    question: 'Что такое flexbox и как работает justify-content?',
    category: 'css',
    menteeAnswer: 'Flexbox это система расположения элементов в одном направлении. justify-content управляет расположением по главной оси. flex-start это в начале, flex-end в конце, center по центру, space-between с пространством между элементами, space-around с пространством вокруг каждого.',
    difficulty: 'junior',
  },
  {
    id: 'ma13',
    question: 'Что такое async/await и как это связано с Promise?',
    category: 'javascript',
    menteeAnswer: 'async/await это синтаксический сахар над Promise. async функция всегда возвращает Promise. await ждёт пока Promise выполнится и возвращает результат. Это делает асинхронный код похожим на синхронный. Ошибки ловим через try/catch вместо .catch().',
    difficulty: 'middle',
  },
  {
    id: 'ma14',
    question: 'Что такое REST API и какие основные принципы?',
    category: 'backend',
    menteeAnswer: 'REST это стиль архитектуры для API. Основные принципы: stateless — сервер не хранит состояние клиента, uniform interface — стандартные HTTP методы GET POST PUT DELETE, ресурсы идентифицируются через URL. Ответы обычно в JSON.',
    difficulty: 'middle',
  },
  {
    id: 'ma15',
    question: 'В чём разница между мутацией и иммутабельностью в React?',
    category: 'react',
    menteeAnswer: 'Мутация это когда напрямую изменяешь объект. В React так нельзя делать с state потому что React не увидит изменений и не перерисует компонент. Надо создавать новые объекты через spread оператор или map/filter. Это иммутабельный подход.',
    difficulty: 'middle',
  },
];
