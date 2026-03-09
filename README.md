# SalesPulse — Role-Based Sales Dashboard

A production-ready React dashboard with **Google Sheets as the data source**, **Supabase for auth & role management**, and **4-tier role-based access control**.

---

## Architecture

```
Google Sheet  →  Vercel API Route (/api/sheets)  →  React App
                     ↑ Service Account key               ↑
                   (server only, never frontend)    Supabase Auth
                                                    + RLS Policies
```

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18 + Vite + Tailwind CSS      |
| Auth & DB   | Supabase (Auth + PostgreSQL + RLS)  |
| Data Source | Google Sheets API v4                |
| Routing     | React Router v6                     |
| Data Fetch  | TanStack React Query v5             |
| Tables      | TanStack Table v8                   |
| Charts      | Recharts                            |
| Deploy      | Vercel                              |

---

## Role Access Matrix

| Role        | Data Access                                |
|-------------|--------------------------------------------|
| Admin       | All rows + User Management                 |
| Manager     | Rows where `manager` = their sheet name   |
| Team Leader | Rows where `team_leader` = their name     |
| Agent       | Rows where `sales_agent` = their name     |

---

## Setup Instructions

### 1. Clone & Install

```bash
git clone <your-repo>
cd dashboard
npm install
```

### 2. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run `supabase/migrations/001_user_profiles.sql`
3. Enable **Email/Password** auth in Authentication → Providers
4. Deploy Edge Functions:
   ```bash
   npm install -g supabase
   supabase login
   supabase link --project-ref <your-project-ref>
   supabase functions deploy create-user
   supabase functions deploy delete-user
   ```

### 3. Google Sheets Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable **Google Sheets API**
4. Create a **Service Account** → download JSON key
5. Copy the `client_email` and `private_key` from the JSON
6. **Share your Google Sheet** with the service account email (Viewer access)
7. Copy your Sheet ID from the URL:
   `https://docs.google.com/spreadsheets/d/**SHEET_ID**/edit`

### 4. Environment Variables

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Fill in:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
VITE_GOOGLE_SHEET_ID=1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms
```

### 5. Vercel Environment Variables (for production)

In Vercel Dashboard → Settings → Environment Variables, add:
```
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n
```

⚠️ **Never put `GOOGLE_PRIVATE_KEY` in frontend `.env` variables!**

### 6. Create Your First Admin User

In Supabase Dashboard → Authentication → Users → Add User, then in SQL Editor:
```sql
INSERT INTO public.user_profiles (id, email, full_name, role, sheet_name)
VALUES ('<auth_user_id>', 'admin@yourcompany.com', 'Admin User', 'admin', NULL);
```

After that, use the Admin panel in the dashboard to create all other users.

### 7. Run Locally

```bash
npm run dev
# Opens at http://localhost:3000
```

### 8. Deploy to Vercel

```bash
npm install -g vercel
vercel --prod
```

---

## Google Sheet Column Requirements

Your sheet's first row must have these exact headers (order doesn't matter):

```
SI NO | Date | Month | Company Name | Account Type | KAM's | SA Indore Name |
Sales Agent | Team Leader | Manager | Activity Number | Activity Type |
Currently Assigned | Order Status | Activation date | Activation Month |
BSCSCode | FBD | FBD_FMRC | FMD_GMRC | FBD_PMRC | FBD_R Bal | SBD |
SBD_FMRC | SBD_GMRC | SBD_PMRC | SBD_R Bal | 3BD | 3BD_GMRC | 3BD_PMRC |
3BD_R Bal | 4BD | 4BD_GMRC | 4BD_PMRC | 4BD_R Bal | Final FMRC |
Final GMRC | Final PMRC | Final_R Bal | Personal Remark | Sales Agent Remark
```

**Important:** The values in `Sales Agent`, `Team Leader`, and `Manager` columns
must exactly match the `sheet_name` field in your user profiles.

---

## Project Structure

```
dashboard/
├── api/
│   └── sheets.js              # Vercel serverless: Sheets API proxy
├── src/
│   ├── api/
│   │   ├── supabase.js        # Supabase client
│   │   ├── sheets.js          # Sheet data fetcher + mock data
│   │   └── auth.js            # Auth helpers + demo users
│   ├── context/
│   │   └── AuthContext.jsx    # Auth state + demo mode
│   ├── hooks/
│   │   ├── useSheetData.js    # React Query hook for sheet data
│   │   └── useUsers.js        # React Query hook for user management
│   ├── utils/
│   │   └── dataFilters.js     # Role filtering, KPIs, formatting
│   ├── components/
│   │   ├── ui/
│   │   │   ├── StatCard.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── DataTable.jsx  # TanStack Table
│   │   │   ├── FilterBar.jsx
│   │   │   └── Skeleton.jsx
│   │   ├── charts/
│   │   │   └── Charts.jsx     # Recharts components
│   │   └── layout/
│   │       ├── DashboardLayout.jsx
│   │       ├── Sidebar.jsx
│   │       ├── TopBar.jsx
│   │       └── PrivateRoute.jsx
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── OverviewPage.jsx   # KPIs + charts (all roles)
│   │   ├── DataPage.jsx       # Full data table (all roles)
│   │   ├── AnalyticsPage.jsx  # Deep analytics (all roles)
│   │   └── admin/
│   │       └── UsersPage.jsx  # User management (admin only)
│   ├── App.jsx                # Routes
│   └── main.jsx
├── supabase/
│   ├── migrations/
│   │   └── 001_user_profiles.sql   # Schema + RLS policies
│   └── functions/
│       ├── create-user/index.ts    # Edge Function
│       └── delete-user/index.ts    # Edge Function
├── vercel.json
└── .env.example
```

---

## Demo Mode

When `VITE_SUPABASE_URL` is not set, the app runs in **Demo Mode**:
- Pre-seeded users with all 4 roles
- 80 rows of realistic mock data
- Use the "Demo Quick Login" on the login page
- Any password works in demo mode

---

## Security Notes

- ✅ Google Service Account key lives only on the server (Vercel env)
- ✅ Supabase RLS enforces access at database level
- ✅ Frontend applies role-based filtering as a second layer
- ✅ Admin Edge Functions verify caller role before executing
- ✅ Agents cannot see other agents' data even if they manipulate URLs
