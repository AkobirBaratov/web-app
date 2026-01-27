# AI Chat App (Open-WebUI Style)

Ushbu loyiha Next.js, TypeScript va Tailwind CSS yordamida yaratilgan, Open-WebUI interfeysiga o'xshash zamonaviy AI chat interfeysidir.

## Xususiyatlari

- 🚀 **Tezkor va zamonaviy**: Next.js 15+ va Bun yordamida qurilgan.
- 💬 **Streaming xabarlar**: AI javoblari real vaqt rejimida (streaming) ko'rsatiladi.
- 📱 **Mobil moslashuvchanlik**: Har qanday qurilmada qulay foydalanish.
- 📜 **Chat tarixi**: Chatlar brauzerning `localStorage` xotirasida saqlanadi.
- 🌗 **Dark Mode**: Ko'zni charchatmaydigan qorong'u rejim qo'llab-quvvatlanadi.
- 🐳 **Docker**: Oson deployment uchun Docker va Docker Compose tayyor.

## Texnologiyalar

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Runtime**: [Bun](https://bun.sh/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Markdown**: [React Markdown](https://github.com/remarkjs/react-markdown)

## Qanday ishga tushirish kerak?

### Mahalliy muhitda (Local)

1. Bog'liqliklarni o'rnating:
   ```bash
   bun install
   ```

2. Dev-serverni ishga tushiring:
   ```bash
   bun dev
   ```

3. Brauzerda [http://localhost:3000](http://localhost:3000) manzilini oching.

### Docker orqali

```bash
docker-compose up --build
```

## AI Modelni ulash

Hozirda `src/app/api/chat/route.ts` faylida simulyatsiya qilingan (mock) javob ishlatilmoqda. Haqiqiy AI modelini (masalan, OpenAI, Claude yoki Ollama) ulash uchun ushbu faylni tahrirlashingiz mumkin.

## Loyiha tuzilishi

- `src/components`: UI komponentlari (Sidebar, ChatWindow, etc.)
- `src/hooks`: Custom hooklar (chat logikasi va persistence)
- `src/app/api/chat`: API route (streaming handle qilish uchun)
