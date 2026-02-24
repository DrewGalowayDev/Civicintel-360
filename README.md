# CivicIntel Kenya 🇰🇪

**AI-Powered Civic Intelligence Platform for Kenya**

A production-grade, enterprise-level civic intelligence platform serving Kenyan citizens across all 47 counties. CivicIntel Kenya enables citizens to submit and track civic reports, provides governance officers with powerful analytics dashboards, delivers real-time security monitoring, and leverages AI-driven risk assessment for proactive governance.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React 18 + Vite)           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │
│  │ Citizens  │  │Governance│  │ Security │  │ Admin  │ │
│  │  Portal   │  │Dashboard │  │ Command  │  │ Panel  │ │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘ │
├─────────────────────────────────────────────────────────┤
│                API Gateway (Express.js + Socket.io)     │
│  ┌──────┐ ┌──────┐ ┌────────┐ ┌──────────┐ ┌────────┐ │
│  │ Auth │ │ RBAC │ │  Rate  │ │  Audit   │ │ Upload │ │
│  │  JWT │ │6roles│ │ Limit  │ │  Logger  │ │ Multer │ │
│  └──────┘ └──────┘ └────────┘ └──────────┘ └────────┘ │
├─────────────────────────────────────────────────────────┤
│             Services & AI Engine                        │
│  ┌──────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │  AI  │ │Analytics │ │Geospatial│ │ Notification │  │
│  │Score │ │ Service  │ │ Service  │ │   Service    │  │
│  └──────┘ └──────────┘ └──────────┘ └──────────────┘  │
├─────────────────────────────────────────────────────────┤
│                  MySQL 8.0 Database                     │
│  12+ Tables · Stored Procedures · Triggers · Views     │
└─────────────────────────────────────────────────────────┘
```

## ✨ Features

### For Citizens
- **Submit Reports** — Multi-step form with category selection, geolocation, file uploads, anonymous submission
- **Track Reports** — Real-time status updates with timeline view and reference code tracking
- **Public Alerts** — View security alerts with threat-level filtering
- **Profile Management** — Update personal info and change password

### For Governance Officers
- **Governance Dashboard** — National overview with KPIs, trends, and category breakdowns
- **Risk Index** — AI-computed risk scores for all 47 counties with 4-component breakdown
- **County Analytics** — Deep-dive per county with recent reports, risk visualization
- **Budget Tracker** — Monitor public spending, project allocation, utilization rates
- **Department Scores** — Performance ranking with resolution time and score metrics

### For Security Teams
- **Security Command Center** — Real-time threat monitoring with distribution analysis
- **Conflict Map** — Geographic threat visualization with Leaflet maps
- **Threat Alert Management** — Create, filter, and manage security alerts

### For Administrators
- **Admin Dashboard** — System health, quick actions, recent audit activity
- **User Management** — CRUD operations, role assignment, activate/deactivate, password reset
- **System Settings** — Configurable platform parameters
- **Audit Logs** — Complete activity trail with filtering

### AI & Intelligence
- **Risk Scoring** — Composite 0-100 score based on category, severity, recency, upvotes
- **County Risk Index** — 4 pillars: Civic Issues, Service Delivery, Financial Health, Security
- **Pattern Detection** — Category spikes, geographic clustering, repeat location analysis
- **Sentiment Analysis** — Keyword-based urgency detection

### Real-Time
- **Socket.io Events** — Live notifications for new reports, status changes, alerts
- **Auto-Refresh** — React Query invalidation on WebSocket events
- **Toast Notifications** — Instant feedback on platform events

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion |
| **State** | Zustand (persist), TanStack React Query |
| **Forms** | React Hook Form + Zod validation |
| **Maps** | Leaflet.js with dark CartoDB tiles |
| **Charts** | Recharts (Area, Bar, Pie, Line) |
| **Backend** | Express.js, Socket.io |
| **Database** | MySQL 8.0 with stored procedures, triggers, views |
| **Auth** | JWT (15min access + 7-day refresh), bcryptjs |
| **Security** | Helmet, CORS, rate limiting, AES-256 encryption |
| **Logging** | Winston with file rotation |
| **Uploads** | Multer with UUID naming, MIME filtering |
| **Real-time** | Socket.io with room-based subscriptions |
| **Scheduling** | node-cron (risk recalc, auto-escalation, cleanup) |

---

## 📁 Project Structure

```
Civicintel-kenya/
├── client/                     # Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── charts/         # Recharts wrappers
│   │   │   ├── layout/         # Sidebar, TopBar
│   │   │   ├── maps/           # Leaflet KenyaMap
│   │   │   ├── realtime/       # Socket.io provider
│   │   │   └── ui/             # Reusable UI components
│   │   ├── hooks/              # React Query hooks
│   │   ├── layouts/            # PublicLayout, DashboardLayout
│   │   ├── lib/                # API, Socket, Utils, Constants
│   │   ├── pages/
│   │   │   ├── auth/           # Login, Register, ForgotPassword
│   │   │   ├── citizen/        # Dashboard, SubmitReport, MyReports, etc.
│   │   │   ├── governance/     # GovDashboard, RiskIndex, County, Budget
│   │   │   ├── security/       # SecurityDashboard, ConflictMap, Alerts
│   │   │   └── admin/          # AdminDashboard, Users, Settings, Audit
│   │   ├── stores/             # Zustand stores
│   │   ├── App.jsx             # Routing & ProtectedRoute
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Design system
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── server/                     # Backend
│   ├── config/                 # DB, Socket, Mailer
│   ├── controllers/            # 9 controllers
│   ├── middleware/              # 7 middleware
│   ├── models/                 # 6 models
│   ├── routes/                 # 9 route files
│   ├── services/               # 6 services (AI, Analytics, Geo, etc.)
│   ├── sql/                    # Schema, Seed, Procedures, Triggers, Views
│   ├── utils/                  # Logger, Response, Encryption, Validators
│   ├── app.js
│   ├── server.js
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** >= 18.x
- **MySQL** 8.0+
- **npm** or **yarn**

### 1. Clone & Install

```bash
git clone <repo-url> Civicintel-kenya
cd Civicintel-kenya

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Environment Configuration

```bash
# From project root
cp .env.example .env
```

Edit `.env` with your values:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=civicintel_kenya

JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret

# Optional
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@email.com
SMTP_PASS=app-password
```

### 3. Database Setup

```bash
# Create database
mysql -u root -p -e "CREATE DATABASE civicintel_kenya;"

# Run schema
mysql -u root -p civicintel_kenya < server/sql/schema.sql

# Run stored procedures
mysql -u root -p civicintel_kenya < server/sql/procedures.sql

# Run triggers
mysql -u root -p civicintel_kenya < server/sql/triggers.sql

# Run views
mysql -u root -p civicintel_kenya < server/sql/views.sql

# Seed data (47 counties, sample users, reports, etc.)
mysql -u root -p civicintel_kenya < server/sql/seed.sql
```

### 4. Start Development

```bash
# Terminal 1: Start backend
cd server && npm run dev

# Terminal 2: Start frontend
cd client && npm run dev
```

The app will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Health**: http://localhost:5000/api/health

### Docker (Alternative)

```bash
docker-compose up -d
```

---

## 🔐 Demo Accounts

After running seed data:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@civicintel.ke | CivicIntel2024! |
| Admin | admin@civicintel.ke | CivicIntel2024! |
| Security Analyst | security@civicintel.ke | CivicIntel2024! |
| County Officer | officer@nairobi.go.ke | CivicIntel2024! |
| Citizen | citizen@email.co.ke | CivicIntel2024! |

---

## 📡 API Endpoints

### Authentication
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/refresh | Refresh access token |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/profile | Get current user |
| PUT | /api/auth/profile | Update profile |
| PUT | /api/auth/change-password | Change password |

### Reports
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/reports | List all reports (filtered) |
| POST | /api/reports | Create report (auth required) |
| POST | /api/reports/anonymous | Submit anonymous report |
| GET | /api/reports/my | Get current user's reports |
| GET | /api/reports/:id | Get report details |
| PUT | /api/reports/:id/status | Update report status |
| POST | /api/reports/:id/upvote | Upvote report |

### Governance & Analytics
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/governance/counties | List all counties |
| GET | /api/governance/risk | All counties risk indices |
| GET | /api/governance/risk/:id | Single county risk |
| GET | /api/analytics/dashboard | Dashboard summary |
| GET | /api/analytics/trends | Monthly trends |
| GET | /api/analytics/categories | Category breakdown |

### Security
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/security/public | Public alerts |
| GET | /api/security/alerts | All alerts (auth) |
| POST | /api/security/alerts | Create alert |
| GET | /api/security/conflict-map | Conflict zone data |

---

## 🎨 Design System — "Digital Savanna Intelligence"

- **Primary**: Kenya Green `#006600`
- **Secondary**: Kenya Red `#BB0000`
- **Accent**: Kenya Gold `#FFD700`
- **Dark Base**: `#0A0F0D`
- **Style**: Glassmorphism with backdrop blur, gradient borders
- **Fonts**: Clash Display (headings), Cabinet Grotesk (body) via Fontshare
- **Icons**: Lucide React
- **Animations**: Framer Motion with fadeIn, slideUp, glow effects

---

## 🔒 Security Features

- JWT with short-lived access tokens (15 min) + refresh rotation
- Role-Based Access Control (6 roles)
- Rate limiting (auth: 5/15min, reports: 10/hr, API: 100/15min)
- AES-256-CBC encryption for sensitive data
- Helmet security headers
- File upload MIME validation with size limits
- Audit logging on all non-GET operations
- Anonymous reporting with tracking tokens
- SQL injection prevention via parameterized queries

---

## 📊 Database

- **12+ Tables**: counties, users, departments, reports, report_updates, security_alerts, budget_projects, notifications, audit_logs, corruption_reports, rapid_responses, governance_risk_history, system_settings
- **7 Stored Procedures**: Dashboard summary, county analytics, category breakdown, department ranking, governance risk index, report search, county score recalculation
- **4 Triggers**: Auto-audit on report/alert status changes, user role changes
- **6 Views**: County report summary, department performance, active threats, budget overview, monthly trends, user activity

---

## 📄 License

This project is proprietary software built for civic governance in Kenya.

---

**Built with ❤️ for Kenya's 47 Counties**
