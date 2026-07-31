# Real-Time Sports Live-Score App

Next.js + Socket.io + MongoDB live-score platform with match feeds, subscriptions, and real-time push updates.

## Project structure

```
livescore-app/
├── src/
│   ├── app/            # Next.js pages (frontend + API routes)
│   ├── lib/
│   │   ├── mongodb.ts  # MongoDB connection helper
│   │   └── socket.ts   # Socket.io client connection helper
│   ├── models/
│   │   ├── Match.ts    # Match schema (sport, format, score, events)
│   │   └── User.ts     # User schema (auth + subscriptions)
│   └── types/
├── server/              # Standalone Socket.io + simulator server (deploy on Render)
│   ├── index.js
│   ├── package.json
│   └── .env.example
├── .env.local.example
└── README.md
```

## Why two separate servers?

Vercel (where the Next.js frontend deploys) is serverless — it can't hold a
persistent Socket.io connection open. So the real-time piece lives in its
own small server under `/server`, deployed to Render, which *can* stay
running continuously.

- **Frontend (Next.js)** → Vercel → pages, UI, REST API routes for reading match data
- **Real-time server (Socket.io + simulator)** → Render → pushes live score/event updates
- **MongoDB Atlas** → shared cloud database both sides connect to

## Setup steps

### 1. MongoDB Atlas
1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Create a database user + get your connection string
3. Add your IP (or 0.0.0.0/0 for development) to the network access list

### 2. Frontend (this folder)
```bash
cp .env.local.example .env.local
# fill in MONGODB_URI, NEXTAUTH_SECRET, NEXT_PUBLIC_SOCKET_URL
npm install
npm run dev
```
Runs at http://localhost:3000

### 3. Real-time server
```bash
cd server
cp .env.example .env
# fill in MONGODB_URI, CLIENT_URL
npm install
npm run dev
```
Runs at http://localhost:4000

## Deployment
- Frontend → Vercel (root directory: repo root)
- Socket server → Render (root directory: `server`, start command: `npm start`)
- Set the deployed Render URL as `NEXT_PUBLIC_SOCKET_URL` in Vercel's environment variables
- Set the deployed Vercel URL as `CLIENT_URL` in Render's environment variables
