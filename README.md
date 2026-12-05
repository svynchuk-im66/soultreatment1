# SoulTreatment

Психологічні опитувальники з ШІ-інтерпретацією результатів.

**Технології:** React, Vite, TypeScript, Express, MongoDB, Mongoose, Ollama, Docker, вхід через Google.

## Запуск (крок за кроком)

1. Встановіть [Docker Desktop](https://www.docker.com/products/docker-desktop/) і запустіть його.
2. У [Google Cloud Console](https://console.cloud.google.com/) створіть проєкт, потім OAuth Client ID типу **Web application**.
   У **Authorized JavaScript origins** додайте `http://localhost` і `http://localhost:3000`.
3. Скопіюйте файл `.env.example`, назвіть копію `.env` і впишіть свої значення.
4. У терміналі в папці проєкту:

```bash
docker compose up -d --build
docker compose exec ollama ollama pull gemma3:4b
```

5. Відкрийте http://localhost:3000

Модель завантажується один раз і займає кілька гігабайтів.
Якщо комп'ютер слабкий, замініть `gemma3:4b` на `gemma3:1b` (у `.env` і в команді), потім знову виконайте `docker compose up -d`. Якість української буде гіршою.

## Корисні команди

| Дія | Команда |
|---|---|
| Подивитися помилки | `docker compose logs app` |
| Зупинити | `docker compose down` |
| Перезібрати після змін | `docker compose up -d --build` |

## Розробка з HMR (потрібен Node.js 22.12+)

```bash
npm install
docker compose up -d mongo ollama
npm run server   # термінал 1
npm run dev      # термінал 2, http://localhost:5173
```
Для цього режиму додайте `http://localhost:5173` в origins у Google.

## Структура

| Папка | Вміст |
|---|---|
| `src/` | Інтерфейс на React |
| `server/` | API, вхід, база, ШІ, промпти |
| `shared/` | Спільні типи |
| `server/seed/methods.json` | Початкові дані тестів, які один раз записуються в базу |
| `public/` | Фонові зображення |
