export const WORLD = {
  width: 720,
  height: 1560,
} as const;

export const COLORS = {
  ink: '#07050c',
  bone: '#f1eaff',
  accent: '#c9a7ff',
  accentHot: '#eadcff',
  mist: '#9b84b8',
} as const;

// Свои mp3/ogg/wav кладите в public/audio/ и указывайте здесь путь от корня.
// Например: click: '/audio/click.mp3'. null означает встроенный звук.
export const AUDIO: {
  click: string | null;
  hover: string | null;
  word: string | null;
} = {
  click: null,
  hover: null,
  word: null,
};

export const MENU = {
  title: 'THE HOLLOW ONES',
  kicker: 'A TALE FROM THE HOLLOW GROVE',
  subtitle: 'Держи свет. Не дай тьме войти.',
  playLabel: 'ИГРАТЬ',
  version: 'PROTOTYPE 0.5',
} as const;

export const ROOM = {
  background: '/images/roomgirl.png',
  girlNeutral: '/images/girlroom2.png',
  girlHappy: '/images/girlroom1.png',
  backgroundFocusX: 0.74,
  dialogueOpacity: 0.93,
  heading: "Hey! I'm Eva!",
  body: "I'm 12 years old, and I live in Seattle with my family. I love playing tennis, listening to music, and drawing. Oh, and there's someone else I'd like you to meet!",
} as const;

export const SCENE1_DICTIONARY: Record<string, string> = {
  '12 years old': '12 лет',
  'live': 'жить',
  'family': 'семья',
  'love': 'обожать',
  'playing tennis': 'играть в теннис',
  'listening to music': 'слушать музыку',
  'drawing': 'рисовать',
  "there's": 'есть',
  'someone else': 'кое-кто ещё',
  "I'd like": 'я хотела бы',
  'meet': 'познакомиться',
  "I'd like you to meet": 'с кем я хочу вас познакомить',
};

export const CAT_SCENE = {
  heading: 'This is my cat, Grumpy!',
  body: 'He likes waking me up in the middle of the night for absolutely no reason. Seriously, does he ever sleep?\n\nBut I love him anyway!',
  nextLabel: 'ДАЛЕЕ',
  nextDelay: 2,
} as const;

export const FINAL_SCENE = {
  colorTop: '#d8c7f4',
  colorMid: '#bba3e2',
  colorBottom: '#987dc4',
} as const;

export const SCENE3_DICTIONARY: Record<string, string> = {
  'these are': 'это',
  'parents': 'родители',
  'pretty cool': 'довольно классные',
  'pretty': 'довольно',
  'Well': 'ну',
  'most of the time': 'большую часть времени',
};

export const SCENE4_DICTIONARY: Record<string, string> = {
  'software developer': 'разработчик программного обеспечения',
  'software': 'программное обеспечение',
  'developer': 'разработчик',
  'spends': 'проводит',
  'a lot of time': 'много времени',
  'writing code': 'написание кода',
  'making': 'создание',
  'all kinds of': 'всевозможные',
  'apps': 'приложения',
  'even': 'даже',
  'made': 'создал',
  'a little app': 'небольшое приложение',
  'just for me': 'специально для меня',
  'birthday': 'день рождения',
  'for my birthday': 'на мой день рождения',
  "I'll show you": 'я покажу вам',
  'later': 'позже',
};

export const SCENE5_DICTIONARY: Record<string, string> = {
  'airline': 'авиакомпания',
  'airline pilot': 'пилот авиакомпании',
  'flies': 'управляет самолётом',
  'passenger planes': 'пассажирские самолёты',
  'absolutely': 'очень',
  'loves flying': 'обожает летать',
  "We've got": 'у нас есть',
  'model planes': 'модели самолётов',
  'all over': 'повсюду',
  'all over our house': 'по всему нашему дому',
  'shelves': 'полки',
  'desks': 'письменные столы',
  'I guess': 'мне кажется',
  'a little': 'немного',
  'obsessed': 'сильно увлечена',
  "she's a little obsessed": 'она немного помешана на этом',
};

export interface AlbumCard {
  sign: string;
  wish: string;
  signature: string;
}

export interface AlbumPage {
  image?: string;
  heading?: string;
  body: string;
  nextLabel: string;
  nextDelay: number;
  dictionary: Record<string, string>;
  card?: AlbumCard;
}

// Словарь для страницы с историей про чат
export const SCENE6_DICTIONARY: Record<string, string> = {
  'When I was little': 'когда я была маленькой',
  'little': 'маленькая',
  'got distracted': 'отвлёкся',
  'for a minute': 'на минутку',
  'decided': 'решила',
  'send': 'отправлять',
  'a few': 'несколько',
  'messages': 'сообщения',
  'work chat': 'рабочий чат',
  'typed': 'напечатала',
  'a bunch of': 'куча, множество',
  'random': 'случайные',
  'letters': 'буквы',
  'random letters': 'случайные буквы',
  'emojis': 'смайлики',
  'bosses': 'начальники',
  'too': 'тоже',
  'got kicked out': 'выгнали',
  'got kicked out of the chat': 'выгнали из чата',
  'for a while': 'на некоторое время',
  'Oops': 'упс',
};

export const BIRTHDAY_DICTIONARY: Record<string, string> = {
  'Happy Birthday': 'с днём рождения',
  'Happy 12th Birthday': 'с 12-летием',
  'keep dreaming': 'продолжай мечтать',
  'dreaming': 'мечтать',
  'smiling': 'улыбаться',
  'being yourself': 'оставаться собой',
  'May your life be full of': 'пусть твоя жизнь будет полна',
  'life': 'жизнь',
  'full of': 'полна',
  'happiness': 'счастье',
  'adventures': 'приключения',
  'magic': 'волшебство',
  'proud': 'гордый',
  'proud of you': 'гордимся тобой',
  'We are so proud of you': 'мы так гордимся тобой',
  'Wishing you': 'желаем тебе',
  'lots of': 'много',
  'bright ideas': 'яркие идеи',
  'new adventures': 'новые приключения',
  'dreams': 'мечты',
  'With love': 'с любовью',
  'your mom and dad': 'твои мама и папа',
  'Mom and Dad': 'мама и папа',
};

export const PARENTS_SCENE: AlbumPage = {
  image: '/images/albomparents/albomparents.png',
  heading: 'And these are my parents!',
  body: "They're pretty cool. Well, most of the time.",
  nextLabel: 'ДАЛЕЕ',
  nextDelay: 2,
  dictionary: SCENE3_DICTIONARY,
};

export const FATHER_SCENE: AlbumPage = {
  image: '/images/albomparents/albomfather.png',
  heading: 'My dad is a software developer.',
  body: 'He spends a lot of time writing code and making all kinds of apps.',
  nextLabel: 'ДАЛЕЕ',
  nextDelay: 2,
  dictionary: SCENE4_DICTIONARY,
};

// Картинка ещё в работе: когда файл появится в public/images/albomparents/,
// достаточно указать здесь путь в поле image.
export const CHAT_SCENE: AlbumPage = {
  image: '/images/albomparents/dadlaptop.png',
  heading: '',
  body: 'When I was little, my dad got distracted for a minute. So I decided to send a few messages in his work chat.\n\nI typed a bunch of random letters and emojis. His bosses were in that chat, too...\n\nUm... Dad got kicked out of the chat for a while.\n\nOops!',
  nextLabel: 'ДАЛЕЕ',
  nextDelay: 2,
  dictionary: SCENE6_DICTIONARY,
};

export const BIRTHDAY_SCENE: AlbumPage = {
  image: '/images/albomparents/HB.png',
  body: '',
  nextLabel: 'ДАЛЕЕ',
  nextDelay: 2,
  dictionary: BIRTHDAY_DICTIONARY,
  card: {
    sign: 'Happy 12th Birthday, Eva!',
    wish: 'Keep dreaming, smiling, and being yourself!\nMay your life be full of happiness, adventures, and magic.\n\nWe are so proud of you!',
    signature: 'With love,\nMom and Dad ❤️',
  },
};

export const ALBUM_PAGES: readonly AlbumPage[] = [
  PARENTS_SCENE,
  FATHER_SCENE,
  CHAT_SCENE,
  BIRTHDAY_SCENE,
];

export const CAT_FRAMES = Array.from(
  { length: 8 },
  (_, index) => `/images/animationcat/cat_${index + 1}.png`,
);

export const SCENE2_DICTIONARY: Record<string, string> = {
  'He likes': 'ему нравится',
  'waking me up': 'будить меня',
  'middle of the night': 'середина ночи',
  'for absolutely no reason': 'без всякой причины',
  'Seriously': 'Серьёзно',
  'does he ever sleep': 'он вообще когда-нибудь спит?',
  'love': 'любить',
  'anyway': 'всё равно',
};
