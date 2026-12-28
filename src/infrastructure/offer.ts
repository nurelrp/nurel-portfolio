import type { Offer } from "@/domain/portfolio";

export const offer: Offer = {
  services: [
    {
      id: "app",
      title: "Приложение",
      text: "Для Android и браузера, на Flutter. Вход по почте, сохранение данных в облаке, работа без интернета, несколько языков.",
      example: {
        project: "lingiraf",
        title: "Лингираф",
        shot: { src: "/projects/shots/lingiraf-1.webp", video: "/projects/video/lingiraf.mp4", from: 1.7, caption: "Лингираф: уроки кыргызского", width: 722, height: 1300 },
      },
    },
    {
      id: "site",
      title: "Сайт",
      text: "Страница для бизнеса, магазин, запись клиентов или личный кабинет.",
      example: { project: "demo", title: "демо магазина", shot: { src: "/projects/shots/demo-2.webp", caption: "Демо магазина для походов", width: 1280, height: 818 } },
    },
    {
      id: "game",
      title: "Игра",
      text: "Головоломка или 3D. Можно играть по ссылке в браузере или установить на Android. На айфон добавляется иконкой.",
      example: { project: "dvoika", title: "Двойка", shot: { src: "/projects/phone/dvoika.webp", caption: "Меню игры «Двойка»", width: 1688, height: 780 } },
    },
  ],
  steps: [
    { title: "Вы пишете", text: "Пары предложений хватит: что нужно и для кого." },
    { title: "Договариваемся", text: "Задаю вопросы, вместе решаем, что войдёт в работу, сколько стоит и когда будет готово." },
    { title: "Показываю", text: "Вы видите черновик по ссылке и говорите, что поменять." },
    { title: "Запускаем", text: "Публикую готовую работу и отдаю вам ссылку." },
  ],
};
