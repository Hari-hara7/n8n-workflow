# PrepPulse 🚀

> **Placement Preparation Tracker with n8n Automation**

A full-stack T3 application for tracking your placement preparation with automated daily accountability reminders and weekly performance reports powered by n8n workflows.

![PrepPulse Dashboard](app/public/{8A8A41B3-C3F6-4A2B-90D2-FF026FD72779}.png)

---

## 🔄 n8n Workflow Architecture

### Workflow Diagrams

![n8n Workflows](app/public/{97E1CAA5-AC75-410C-A411-24D3812F50BF}.png)

---

## 🛠 Tech Stack

| Technology | Purpose |
|------------|---------|
| **Next.js 15** | App Router, React Server Components |
| **TypeScript** | Type safety |
| **Tailwind CSS** | Styling with glassmorphism design |
| **Prisma** | ORM for PostgreSQL |
| **PostgreSQL** | Database (Neon) |
| **tRPC** | End-to-end typesafe APIs |
| **n8n** | Workflow automation |

---

## 📁 Project Structure

```
n8n-workflow/
├── README.md                 # This file
├── app/                      # Next.js T3 Application
│   ├── prisma/
│   │   └── schema.prisma     # Database schema
│   ├── public/
│   │   └── workflows/        # n8n workflow diagrams
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx      # Dashboard page
│   │   │   ├── layout.tsx    # Root layout
│   │   │   ├── api/
│   │   │   │   └── weekly-report/
│   │   │   │       └── route.ts  # Weekly report API
│   │   │   └── _components/
│   │   │       ├── dashboard-stats.tsx
│   │   │       ├── study-log-form.tsx
│   │   │       └── ui/
│   │   │           ├── button.tsx
│   │   │           ├── card.tsx
│   │   │           └── toast.tsx
│   │   ├── lib/
│   │   │   └── streak.ts     # Streak calculation utility
│   │   ├── server/
│   │   │   ├── db.ts         # Prisma client
│   │   │   └── api/
│   │   │       ├── root.ts   # tRPC root router
│   │   │       ├── trpc.ts   # tRPC setup
│   │   │       └── routers/
│   │   │           └── studyLog.ts  # Study log router
│   │   └── trpc/
│   │       ├── react.tsx     # Client-side tRPC
│   │       ├── server.ts     # Server-side tRPC
│   │       └── query-client.ts
│   └── .env                  # Environment variables
```

---

## 🗄 Database Schema

```prisma
model User {
  id        String     @id @default(cuid())
  email     String     @unique
  studyLogs StudyLog[]
  createdAt DateTime   @default(now())
}

model StudyLog {
  id        String   @id @default(cuid())
  userId    String
  topic     String   // DSA, DBMS, OS, Aptitude
  hours     Float
  completed Boolean
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id])
}
```

---

## 🔄 n8n Workflow Architecture

### Overview

PrepPulse integrates with two n8n workflows for automation:

1. **Daily Accountability Reminder** - Sends reminder if task incomplete
2. **Weekly Performance Report** - Sends weekly summary every Sunday

---

### 🔥 Workflow 1: Daily Accountability Reminder

**Purpose:** If a user logs a study task but doesn't complete it, send a reminder email at 9 PM.

#### Workflow Diagram

```
┌─────────────────┐
│    Webhook      │
│   (POST)        │
│                 │
│ Receives:       │
│ • userId        │
│ • topic         │
│ • completed     │
│ • email         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│    IF Node      │
│                 │
│ Condition:      │
│ completed ==    │
│ false           │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
   TRUE     FALSE
    │         │
    ▼         ▼
┌─────────┐  ┌─────────┐
│  Wait   │  │   End   │
│  Node   │  │         │
│         │  └─────────┘
│ Until   │
│ 9 PM    │
└────┬────┘
     │
     ▼
┌─────────────────┐
│   Gmail Node    │
│                 │
│ Subject:        │
│ "Stay           │
│ Consistent 💪"  │
│                 │
│ Body:           │
│ Reminder about  │
│ incomplete task │
└─────────────────┘
```

#### n8n Node Configuration

**1. Webhook Node**
```
Method: POST
Response Mode: On Received
Path: /daily-accountability
```

**2. IF Node**
```javascript
Condition: {{ $json["completed"] }} equals false
True Branch → Continue to Wait
False Branch → End
```

**3. Wait Node**
```javascript
Mode: Wait until specific time
Time: {{ new Date().setHours(21, 0, 0, 0) }}
```

**4. Gmail Node**
```
To: {{ $json["email"] }}
Subject: Stay Consistent 💪
Body:
Hey {{ $json["userId"] }},

You still haven't completed today's {{ $json["topic"] }} practice.

Consistency > Motivation.

Keep pushing! 🔥
```

---

### 📊 Workflow 2: Weekly Performance Report

**Purpose:** Every Sunday at 8 PM, fetch weekly stats and send a performance summary email.

#### Workflow Diagram

```
┌─────────────────┐
│   Cron Node     │
│                 │
│ Schedule:       │
│ Every Sunday    │
│ at 20:00        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  HTTP Request   │
│     Node        │
│                 │
│ GET:            │
│ /api/weekly-    │
│ report          │
│                 │
│ Returns:        │
│ • totalHours    │
│ • completedDays │
│ • missedDays    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Function Node  │
│                 │
│ Formats email   │
│ message with    │
│ statistics      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Gmail Node    │
│                 │
│ Sends weekly    │
│ performance     │
│ report email    │
└─────────────────┘
```

#### n8n Node Configuration

**1. Cron Node**
```
Mode: Every Week
Day: Sunday
Hour: 20
Minute: 0
```

**2. HTTP Request Node**
```
Method: GET
URL: https://your-app.vercel.app/api/weekly-report
Authentication: None (or add API key if needed)
```

**Response:**
```json
{
  "totalHours": 12.5,
  "completedDays": 5,
  "missedDays": 2
}
```

**3. Function Node**
```javascript
return [{
  json: {
    message: `
📊 Weekly Placement Report

━━━━━━━━━━━━━━━━━━━━━━━━━━━
📚 Total Study Hours: ${$json.totalHours}
✅ Completed Days: ${$json.completedDays}
❌ Missed Days: ${$json.missedDays}
━━━━━━━━━━━━━━━━━━━━━━━━━━━

${$json.completedDays >= 5 ? "🏆 Great week! Keep it up!" : "💪 Let's do better next week!"}

Consistency Builds Careers 🚀
    `
  }
}];
```

**4. Gmail Node**
```
To: user@email.com
Subject: 📊 Your Weekly Placement Report
Body: {{ $json["message"] }}
```

---

## 🔗 Integration Points

### T3 App → n8n (Daily Reminder)

When a study log is created, the app sends a POST request to n8n:

```typescript
// src/server/api/routers/studyLog.ts

await fetch(env.N8N_WEBHOOK_URL, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    userId: studyLog.userId,
    topic: studyLog.topic,
    completed: studyLog.completed,
    email: studyLog.user.email,
  }),
});
```

### n8n → T3 App (Weekly Report)

n8n calls the weekly report API endpoint:

```typescript
// src/app/api/weekly-report/route.ts

GET /api/weekly-report

Response: {
  totalHours: number,
  completedDays: number,
  missedDays: number
}
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (Neon recommended)
- n8n instance (cloud or self-hosted)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd n8n-workflow/app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   # .env
   DATABASE_URL="postgresql://..."
   N8N_WEBHOOK_URL="https://your-n8n.cloud/webhook/..."
   ```

4. **Push database schema**
   ```bash
   npx prisma db push
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

6. **Open http://localhost:3000**

---

## 📸 Screenshots

### Dashboard
![Dashboard](app/public/screenshots/dashboard.png)

### Study Log Form
![Study Log Form](app/public/screenshots/form.png)

### Toast Notifications
![Toast](app/public/screenshots/toast.png)

---

## 🎨 Design System

| Element | Color |
|---------|-------|
| Primary Background | `#0F172A` |
| Card Background | `#1E293B` |
| Primary Accent | `#3B82F6` |
| Success Accent | `#22C55E` |
| Warning Accent | `#F59E0B` |
| Text Primary | `#F8FAFC` |
| Text Secondary | `#94A3B8` |

---

## 📄 API Reference

### POST /api/trpc/studyLog.create

Create a new study log entry.

**Request:**
```json
{
  "userId": "string",
  "topic": "DSA" | "DBMS" | "OS" | "Aptitude",
  "hours": 2.5,
  "completed": true
}
```

### GET /api/weekly-report

Get weekly performance statistics.

**Response:**
```json
{
  "totalHours": 12.5,
  "completedDays": 5,
  "missedDays": 2
}
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing`)
5. Open a Pull Request

---

## 📝 License

MIT License - see [LICENSE](LICENSE) for details.

---

<p align="center">
  Built with ❤️ using T3 Stack + n8n
</p>
