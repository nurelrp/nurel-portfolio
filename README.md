# Портфолио Нурэла Мамытова

Next.js (React), Supabase, Resend, Vercel.

## Слои

- `src/domain`: проекты, резюме, заявка и её проверка. Ни от чего не зависит.
- `src/application`: сценарий «отправить заявку» и интерфейсы хранилища и писем.
- `src/infrastructure`: Supabase, Resend и тексты сайта (`profile.ts`, `projects.ts`).
- `src/presentation`: компоненты экрана. О Supabase и Resend не знают.
- `src/app`: страницы, действие формы и `composition.ts`, где слои соединяются.

Форма открывает WhatsApp с готовым текстом, посетитель нажимает там «Отправить».
Копия идёт на сервер сайта: таблица `messages` в Supabase и письмо через Resend.
Копия включается, когда заданы ключи Supabase. Без них форма тоже работает.

## Запуск

```
npm install
npm run dev
npm test
```

Для копии заявок нужны ключи: скопируй `.env.example` в `.env.local` и заполни.
Таблица создаётся файлом из `supabase/migrations`.
