# Aula Viva — Setup

## Tech stack
- **Frontend**: React 18 · TypeScript · Vite · Tailwind CSS · tRPC client
- **Backend**: Node.js · Express · tRPC · Prisma ORM
- **Database**: PostgreSQL

## Quick start

### 1. Install dependencies
```bash
npm install          # root (installs all workspaces)
```

### 2. Set up the database
Create a PostgreSQL database and update `backend/.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/aulaviva"
JWT_SECRET="your-secret-key"
PORT=3001
```

### 3. Run migrations & seed
```bash
cd backend
npx prisma migrate dev --name init
npx tsx prisma/seed.ts
```

### 4. Start dev servers
```bash
npm run dev          # starts both backend (:3001) and frontend (:3000)
```

## Test accounts (after seed)
| Role | Username | Password |
|------|----------|----------|
| 🎻 Teacher | `marta.ruiz` | `teacher123` |
| 👪 Family | `klara.meyer` | `family123` |

## Project structure
```
/
├── frontend/              React + Vite + Tailwind
│   └── src/
│       ├── pages/
│       │   ├── teacher/   8 teacher screens
│       │   └── family/    5 family screens
│       ├── components/    Shared UI components
│       └── trpc.ts        tRPC client (shares types with backend)
└── backend/               Express + tRPC
    ├── prisma/
    │   ├── schema.prisma  Database schema
    │   └── seed.ts        Sample data
    └── src/routers/       API routes (auth, teacher, family, rooms, bookings, requests, auditions)
```
