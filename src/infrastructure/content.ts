import type { Profile, Project } from "@/domain/portfolio";

export const projects: Project[] = [
  {
    id: "numo",
    title: "Numo",
    summary: "Головоломка с цифрами: 15 глав, 150 уровней, марафон и задача дня. Есть конструктор уровней и недельная лига.",
    tech: ["JavaScript", "Flutter", "Supabase"],
    active: true,
    url: "https://summa-ten.vercel.app",
    androidUrl: "https://github.com/nurelrp/summa/releases/latest",
  },
  {
    id: "moneta",
    title: "Moneta",
    summary: "Цели накоплений, учёт расходов и уроки финансовой грамотности по 2 минуты. На русском, кыргызском и английском.",
    tech: ["Next.js", "Flutter", "Supabase"],
    active: true,
    url: "https://savely-phi.vercel.app",
  },
  {
    id: "arithmetix",
    title: "Arithmetix",
    summary: "Сова Карэн учит считать в уме и на абакусе, по 5 минут в день. Есть серия дней и лига недели.",
    tech: ["Flutter", "Supabase"],
    active: true,
    url: "https://arithmetix-phi.vercel.app",
    androidUrl: "https://github.com/nurelrp/arithmetix/releases/latest",
  },
  {
    id: "lingiraf",
    title: "Лингираф",
    summary: "Жираф Тилли учит пяти языкам: английскому, кыргызскому, турецкому, корейскому и китайскому. Работает без интернета.",
    tech: ["Flutter"],
    active: true,
    url: "https://nurelrp.github.io/lingiraf/",
    androidUrl: "https://github.com/nurelrp/lingiraf/releases/latest",
  },
  {
    id: "kochoor",
    title: "KOCHOOR",
    summary: "Игра по кыргызским эпосам: короткие бои и книги-комиксы. Сейчас бета.",
    tech: ["JavaScript", "Three.js"],
  },
  {
    id: "dvoika",
    title: "Двойка",
    summary: "Хоррор-прятки в 3D: найди дневник, исправь оценку и не попадись маме. Можно играть с друзьями.",
    tech: ["JavaScript", "Three.js"],
  },
  {
    id: "gol",
    title: "Гол-Таблица",
    summary: "Футбольный сайт: новости, результаты и таблицы пяти лиг и Лиги чемпионов.",
    tech: ["Next.js"],
    url: "https://football-app-blush-eight.vercel.app",
  },
  {
    id: "ustat",
    title: "Ustat",
    summary: "Площадка, где заказчики находят веб-разработчиков: портфолио и заявки.",
    tech: ["Next.js", "Supabase"],
    url: "https://ustat-eight.vercel.app",
  },
  {
    id: "demo",
    title: "Сайты для бизнеса",
    summary: "Демо: доставка, магазин, клиника, автосервис и другие. Компании вымышленные.",
    tech: ["HTML", "CSS", "JavaScript"],
    url: "https://nurel-mamytov.vercel.app",
  },
  {
    id: "9b",
    title: "9 «Б»",
    summary: "Мини-сериал для Reels о школе. Анимация собрана кодом.",
    tech: ["Remotion"],
  },
];

export const profile: Profile = {
  firstName: "Нурэл",
  lastName: "Мамытов",
  intro: "Начинающий мобильный разработчик. Делаю сайты, приложения и игры.",
  resume: [
    {
      title: "Обо мне",
      text: "Мне 16 лет. Родом из Оша, живу в Бишкеке: приехал сюда учиться и работать. Сейчас учусь в колледже и работаю мобильным разработчиком.",
    },
    {
      title: "Опыт",
      text: "AI LAB. Мобильный разработчик: прохожу практику и работаю в компании.",
    },
    {
      title: "Учёба",
      text: "Колледж КНУ, Бишкек. Специальность: автоматизация систем и программирование. Поступил после 9 класса.",
    },
    {
      title: "Навыки",
      text: "Мобильные приложения: Flutter. Сайты: HTML, CSS, JavaScript, React, Next.js. Базы данных: Supabase. Знаю ИИ и его возможности: артефакты, плагины.",
    },
    {
      title: "Языки",
      text: "Кыргызский родной, русский знаю хорошо, английский учу.",
    },
    {
      title: "Интересы",
      text: "Мне нравится моя работа. Особенно люблю писать мобильные приложения, делать дизайн и игры.",
    },
  ],
  contacts: [
    { label: "WhatsApp", value: "0704 983 111", url: "https://wa.me/996704983111" },
    { label: "Telegram", value: "0704 983 111", url: "https://t.me/+996704983111" },
    { label: "Instagram", value: "@nurelmamytov_", url: "https://www.instagram.com/nurelmamytov_/" },
  ],
};
