# Портфолио Нурэла Мамытова

Next.js (React), Telegram, Supabase, Resend, Vercel.

## Слои

- `src/domain`: проекты, резюме, заявка и её проверка. Ни от чего не зависит.
- `src/application`: сценарий «отправить заявку» и интерфейсы хранилища и уведомлений.
- `src/infrastructure`: Telegram, Supabase, Resend и тексты сайта (`profile.ts`, `projects.ts`).
- `src/presentation`: компоненты экрана. О Supabase и Resend не знают.
- `src/app`: страницы, действие формы и `composition.ts`, где слои соединяются.

Заявка приходит владельцу в Telegram через его бота. Supabase (копия) и Resend (письмо) по желанию:
каждый сервис включается сам, когда есть его ключ. Если заявка не дошла, форма предлагает отправить её в WhatsApp.

## Запуск

```
npm install
npm run dev
npm test
```

Telegram: скопируй `.env.example` в `.env.local`, нажми у бота «Старт»,
скопируй сообщение @BotFather с ключом, запусти `npm run telegram:key` и перезапусти сайт.
Таблица создаётся файлом из `supabase/migrations`.
