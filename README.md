# Wypożyczalnia egzotycznych zwierząt

Projekt full-stack do oddania na zaliczenie:
- baza danych SQLite
- REST API w Express
- front w Vue 3 z Single-File Components
- Bootstrap 5
- podstrona logowania `/login`
- rejestracja usera z loginem, e-mailem i potwierdzeniem hasła
- odzyskiwanie hasła przez e-mail i podstronę resetu
- demo logowania Google i Facebook
- lista zwierząt na całą szerokość strony
- podstrona szczegółów `/animal/:id`
- admin może dodawać, edytować, usuwać i zmieniać dostępność zwierząt
- admin może wgrać obrazek kafelka zwierzęcia
- zwierzęta wypożyczone są szare i sortowane na koniec listy
- stopka z kontaktem

## Dane logowania testowe
- admin / Admin123!
- user / User123!

## API key
- `demo-key-123`

## Wymagania
- Node.js 18+
- npm 9+

## Uruchomienie

### Backend
W terminalu:
```bash
cd backend
npm install
copy .env.example .env
npm run dev
```
Backend działa na:
`http://localhost:4000`

### Frontend
W drugim terminalu:
```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```
Frontend działa na:
`http://localhost:5173`

## Co widzisz na stronie
- `/animals` – lista zwierząt
- `/login` – logowanie i rejestracja
- `/forgot-password` – odzyskiwanie hasła
- `/reset-password?token=...` – ustawienie nowego hasła
- `/animal/:id` – szczegóły zwierzęcia

## Ważne
Przy pierwszym uruchomieniu SQLite sam tworzy bazę w:
`backend/data/app.db`

Google/Facebook w tym projekcie są zrobione jako działające przyciski demo.
Do prawdziwego wysyłania maili przy odzyskiwaniu hasła podaj dane SMTP w `backend/.env`.
Jeśli SMTP nie jest ustawione, aplikacja pokaże link resetujący w odpowiedzi jako tryb demonstracyjny.
