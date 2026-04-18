# SandyCX — AI-Powered Omnichannel CX Platform

> A production-ready customer experience platform with AI chatbot, sentiment analysis, intelligent routing, and unified agent inbox. Built for the InsurancePe demo (April 27, 2026).

## 🏗️ Tech Stack

| Layer | Technology | Free Tier |
|-------|-----------|-----------|
| Frontend | React (Vite) + Tailwind CSS | Vercel (Free) |
| Backend | Node.js + Fastify | Railway (Free $5/mo credit) |
| Database | Supabase (PostgreSQL) | Supabase Free Tier |
| AI | OpenAI GPT-4o-mini | Pay-as-you-go (~$0.15/1K requests) |
| Real-time | WebSocket (Fastify) | Included with Railway |

## 📁 Project Structure

```
sandycx-prototype/
├── backend/
│   ├── src/
│   │   ├── server.js              # Fastify entry point
│   │   ├── config/supabase.js     # Supabase client
│   │   ├── routes/
│   │   │   ├── conversations.js   # CRUD + AI routing
│   │   │   ├── messages.js        # Messaging + AI bot
│   │   │   └── customers.js       # Customers, Agents, AI, Analytics, Widget
│   │   ├── services/
│   │   │   ├── ai.js              # OpenAI: chatbot, sentiment, routing, copilot
│   │   │   └── websocket.js       # Real-time messaging
│   │   └── utils/mockData.js      # Full demo data (works without Supabase)
│   ├── supabase/schema.sql        # Complete DB schema + seed data
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/Layout.jsx      # Sidebar navigation
│   │   │   ├── inbox/InboxPage.jsx    # Agent inbox with messages + customer 360
│   │   │   ├── dashboard/DashboardPage.jsx  # Analytics with Recharts
│   │   │   └── chat/ChatWidgetDemo.jsx      # Embeddable chat widget
│   │   ├── services/api.js        # API client
│   │   ├── store/useStore.js      # Zustand state management
│   │   └── utils/helpers.js       # Utilities + config maps
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

## 🚀 Quick Start (Local Development)

### 1. Clone and install

```bash
# Backend
cd backend
cp .env.example .env
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment

Edit `backend/.env`:

```env
PORT=3001
FRONTEND_URL=http://localhost:5173

# Optional — app works without these using mock data
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key
OPENAI_API_KEY=sk-your-key
```

> **Demo mode**: The backend works fully without Supabase or OpenAI keys using built-in mock data and mock AI responses. Perfect for the initial demo.

### 3. Set up database (optional)

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to SQL Editor
3. Paste and run `backend/supabase/schema.sql`
4. Copy your project URL and keys to `.env`

### 4. Run locally

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

- **Agent Dashboard**: http://localhost:5173
- **Chat Widget**: http://localhost:5173/widget
- **API Health**: http://localhost:3001/health

## 🌐 Deployment

### Frontend → Vercel (Free)

1. Push `frontend/` to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → Import Project
3. Set root directory to `frontend`
4. Add environment variable:
   - `VITE_API_URL` = `https://your-backend.railway.app`
5. Deploy

### Backend → Railway (Free)

1. Push `backend/` to a GitHub repo
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Set root directory to `backend`
4. Add environment variables:
   - `PORT` = `3001`
   - `FRONTEND_URL` = `https://your-app.vercel.app`
   - `SUPABASE_URL` = your Supabase URL
   - `SUPABASE_ANON_KEY` = your anon key
   - `SUPABASE_SERVICE_KEY` = your service key
   - `OPENAI_API_KEY` = your OpenAI key
5. Railway auto-detects Node.js and deploys

### Alternative: Render.com (Free)

1. Create a new Web Service on [render.com](https://render.com)
2. Connect your backend repo
3. Build command: `npm install`
4. Start command: `npm start`
5. Add the same environment variables

## 🎯 Demo Walkthrough (April 27th)

### What to show Praveen:

1. **Chat Widget** (`/widget`)
   - Enter a name, start chatting
   - Ask about claims, salvage, policy renewal
   - AI bot responds contextually with InsurancePe knowledge
   - Quick reply buttons for common queries

2. **Agent Inbox** (`/inbox`)
   - 4 pre-loaded conversations across WhatsApp, Email, Chat
   - Click any conversation to see the full message thread
   - Customer 360 panel on the right with tags, sentiment, context
   - AI Copilot (✨ button) suggests responses
   - AI Route button auto-assigns to the right agent

3. **Analytics Dashboard** (`/dashboard`)
   - KPI cards: total conversations, CSAT, AI resolution rate
   - Sentiment trend over time
   - Channel distribution pie chart
   - Agent performance table
   - AI category classification (claim/policy/salvage)

4. **Insurance-Specific Features**
   - Salvage inquiry routing to specialist agents
   - Claim registration workflow
   - Policy renewal handling
   - Knowledge base answers for InsurancePe products

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/conversations` | List conversations (filterable) |
| GET | `/api/conversations/:id` | Get conversation with messages |
| PATCH | `/api/conversations/:id` | Update status/priority/agent |
| POST | `/api/conversations/:id/route` | AI auto-routing |
| GET | `/api/conversations/stats/overview` | Conversation stats |
| GET | `/api/messages/:conversationId` | Get messages |
| POST | `/api/messages` | Send a message |
| POST | `/api/messages/ai-respond` | Generate AI bot response |
| GET | `/api/customers` | List customers |
| GET | `/api/customers/:id/timeline` | Customer 360 timeline |
| POST | `/api/ai/suggest` | AI copilot suggestion |
| POST | `/api/ai/sentiment` | Analyze sentiment |
| GET | `/api/analytics/dashboard` | Dashboard data |
| POST | `/api/widget/init` | Initialize chat session |
| POST | `/api/widget/message` | Send widget message + get AI reply |

## 🗺️ Roadmap

- **Phase 1** (Now): Demo prototype — Chat widget, Agent inbox, AI bot, Analytics ✅
- **Phase 2** (May-Jul): Live WhatsApp + Email integration, Real AI routing, PostgreSQL backend
- **Phase 3** (Aug-Dec): Voice + SMS channels, Workflow builder, Multi-tenant SaaS

---

**Built by SandyTech Private Limited** | [sandytech.com](https://sandytech.com) | Hyderabad, India
