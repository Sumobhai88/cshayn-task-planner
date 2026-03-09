# Cshyan Task Planner

A beautiful, fully-functional task management application with reminders, calendar view, and mobile-responsive design. Built with React, Django, and modern web technologies.

**Live Features:**
✅ Task creation with priorities & dates  
✅ Calendar view with date selection & task management  
✅ Reminders with browser notifications  
✅ Dark theme with animations & gradients  
✅ Mobile responsive (phones, tablets, desktops)  
✅ Time-based task sorting  
✅ Delete confirmation with 8-second undo window  
✅ Professional English interface

---

## 🚀 Quick Start (Local Development)

### Windows One-Command Startup
```powershell
# From project root:
.\start-dev.bat
# OR
powershell -ExecutionPolicy Bypass -File .\start-dev.ps1
```

Both servers start automatically:
- **Backend**: http://127.0.0.1:8000
- **Frontend**: http://localhost:5173+ (auto-shifts if port busy)

### Manual Setup

**Backend (Django)**
```powershell
cd backend/smarttask
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

**Frontend (React)**
```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

---

## 📱 Features Overview

### Dashboard
- **Today/Tomorrow/Upcoming** buckets with real-time auto-refresh (10 sec)
- **Pending tasks counter** at a glance
- **Completed tasks** grouped by date
- **Priority-based color coding** (Red: High, Orange: Medium, Blue: Low)

### Calendar View
- **Interactive monthly calendar** - click any date to select
- **Task count badges** on each day
- **Inline task editing** - rename & change time
- **Delete with confirmation** + 8-second undo window
- **Time-sorted task list** - chronological order

### Add Task
- Manual task creation form
- Date & time picker
- Priority selection (High/Medium/Low)
- Optional notes
- Reminder toggle (bell icon)

### Settings
- Browser notifications preferences
- Audio alerts settings
- Email reminders option
- App information & pro tips

---

## 🏗 Tech Stack

| Component | Technology |
|-----------|------------|
| **Frontend Framework** | React 18.3 + React Router 7 |
| **Frontend Build** | Vite 6.4 |
| **Styling** | Tailwind CSS 3.4 + DaisyUI 4.12 |
| **Frontend API** | Axios |
| **Backend Framework** | Django 5.1 + DRF 3.15 |
| **Task Scheduler** | Celery + Beat |
| **Database (Local)** | SQLite |
| **Database (Production)** | PostgreSQL |
| **Deployment** | Vercel (Frontend) + Render (Backend) + Neon (Database) |

---

## 📁 Project Structure

```
Smart Task Planner/
├── backend/
│   └── smarttask/
│       ├── manage.py
│       ├── requirements.txt
│       ├── .env.example
│       └── planner/
│           ├── models.py         # Task, Reminder, VoiceCommand
│           ├── views.py          # REST API ViewSets
│           ├── urls.py           # API routes
│           ├── serializers.py    # DRF serializers
│           ├── services.py       # business logic
│           └── voice_parser.py   # Hinglish parser
│
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   ├── public/
│   │   ├── favicon.svg
│   │   └── manifest.webmanifest
│   └── src/
│       ├── App.jsx               # Root layout
│       ├── index.css             # Global styles & animations
│       ├── services.js           # API helpers
│       ├── pages/
│       │   ├── DashboardPage.jsx
│       │   ├── AddTaskPage.jsx
│       │   ├── CalendarPage.jsx
│       │   └── SettingsPage.jsx
│       └── components/
│           ├── TaskColumn.jsx
│           ├── PermissionSetup.jsx
│           └── NotificationHandler.jsx
│
├── start-dev.bat               # Windows auto-launch script
├── start-dev.ps1               # PowerShell launcher
└── README.md                   # This file
```

---

## 🔗 API Routes

### Task Management
- `GET /api/tasks/` - List all tasks
- `POST /api/tasks/` - Create new task
- `PATCH /api/tasks/{id}/` - Update task (name, time, status)
- `DELETE /api/tasks/{id}/` - Delete task
- `GET /api/tasks/dashboard/?user_id=1` - Get today/tomorrow/upcoming grouped

### Reminders
- `GET /api/reminders/` - List all reminders
- `POST /api/reminders/` - Create reminder
- `PATCH /api/reminders/{id}/` - Toggle reminder on/off
- `GET /api/notifications/pending/?user_id=1` - Get due unsent notifications

### Voice Commands
- `POST /api/voice-commands/parse-and-create/` - Parse Hinglish text & create task

---

## 🌐 FREE Deployment Guide (Vercel + Render + Neon)

Deploy your app for **FREE** using industry-standard platforms. Total cost: **$0/month** (with paid upgrade path when you need it).

### Architecture Overview
```
GitHub Repository
        ↓
   ┌────┴────┐
   ↓         ↓
Vercel    Render
Frontend   Backend API
   ↓         ↓
   └────┬────┘
        ↓
    Neon PostgreSQL
    (Free Database)
```

---

### Step 1: Prepare Code for Production

#### 1.1 Add Production Dependencies

Ensure your `backend/smarttask/requirements.txt` includes:

```
gunicorn==21.2.0
whitenoise==6.6.0
dj-database-url==2.1.0
psycopg2-binary==2.9.9
python-decouple==3.8
```

If missing, install and update:
```powershell
cd backend/smarttask
pip install gunicorn whitenoise dj-database-url psycopg2-binary python-decouple
pip freeze > requirements.txt
```

#### 1.2 Update Django Settings

Edit `backend/smarttask/smarttask/settings.py`:

```python
import os
from pathlib import Path
import dj_database_url

# Allow environment variable for DEBUG
DEBUG = os.getenv("DEBUG", "False") == "True"

# Allowed hosts from environment
ALLOWED_HOSTS = os.getenv("ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")

# Database from environment (Neon in production, SQLite locally)
DATABASES = {
    "default": dj_database_url.config(
        default=os.getenv("DATABASE_URL", "sqlite:///db.sqlite3"),
        conn_max_age=600,
    )
}

# CORS for frontend
CORS_ALLOWED_ORIGINS = os.getenv(
    "CORS_ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:8000"
).split(",")

CSRF_TRUSTED_ORIGINS = os.getenv(
    "CSRF_TRUSTED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:8000"
).split(",")

# Middleware - add WhiteNoise for static files
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",  # ADD THIS
    "django.contrib.sessions.middleware.SessionMiddleware",
    # ... rest of middleware
]

# Static files
STATIC_URL = "/static/"
STATIC_ROOT = os.path.join(BASE_DIR, "staticfiles")
STATICFILES_STORAGE = "whitenoise.storage.CompressedManifestStaticFilesStorage"
```

#### 1.3 Configure Frontend Environment

Create/update `frontend/.env.production`:

```
VITE_API_BASE_URL=https://YOUR_RENDER_BACKEND_URL/api
```

You'll fill in the exact Render URL after Step 3.

#### 1.4 Push to GitHub

```powershell
# Initialize repo if new
git init
git add .
git commit -m "Prepare for deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/smart-task-planner.git
git push -u origin main
```

---

### Step 2: Create Free Database (Neon PostgreSQL)

1. **Go to**: https://neon.tech/
2. **Sign up** with email or GitHub account
3. **Create new project**
4. **View connection details**
5. **Copy the full connection string**:
   ```
   postgresql://user:password@ep-abc123.us-east-1.neon.tech/dbname?sslmode=require
   ```
6. **Save this URL** - you need it for Render

**Note**: Free tier includes 3 GB storage + 300 compute hours/month. Suitable for personal projects.

---

### Step 3: Deploy Backend (Render)

1. **Go to**: https://render.com/
2. **Sign up** with GitHub account
3. **Click**: New + → Web Service
4. **Connect GitHub repo** with your code
5. **Fill deployment form**:

| Field | Value |
|-------|-------|
| Name | `cshyan-task-api` |
| Environment | `Python 3` |
| Region | `US East` |
| Branch | `main` |
| Root Directory | `backend/smarttask` |
| Build Command | `pip install -r requirements.txt && python manage.py migrate && python manage.py collectstatic --noinput` |
| Start Command | `gunicorn smarttask.wsgi:application --bind 0.0.0.0:$PORT` |

6. **Add Environment Variables** (click Add for each):

| Key | Value |
|-----|-------|
| `SECRET_KEY` | Generate: Open Python → `from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())` |
| `DEBUG` | `False` |
| `DATABASE_URL` | Paste from Step 2 (your Neon connection string) |
| `ALLOWED_HOSTS` | `cshyan-task-api.onrender.com,localhost` |
| `CORS_ALLOWED_ORIGINS` | `https://cshyan-task-planner.vercel.app` |
| `CSRF_TRUSTED_ORIGINS` | `https://cshyan-task-planner.vercel.app` |

7. **Click**: Create Web Service
8. **Wait 3-5 minutes** for build and deployment
9. **Copy your backend URL** from the dashboard: `https://cshyan-task-api.onrender.com`

**⚠️ Important**: Free Render tier starts sleeping after 15 minutes of inactivity. First request after sleep takes ~10 seconds. Consider upgrading to Pro ($7/month) for always-on if needed.

---

### Step 4: Deploy Frontend (Vercel)

1. **Go to**: https://vercel.com/
2. **Sign up** with GitHub account
3. **Click**: New Project
4. **Select your GitHub repository**
5. **Configure settings**:

| Field | Value |
|-------|-------|
| Framework Preset | `Vite` |
| Root Directory | `frontend` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

6. **Add Environment Variable**:
   - Key: `VITE_API_BASE_URL`
   - Value: `https://cshyan-task-api.onrender.com/api` (use your Render URL from Step 3)

7. **Click**: Deploy
8. **Wait 2-3 minutes** for build
9. **Get frontend URL** from dashboard: `https://cshyan-task-planner.vercel.app` (example)

---

### Step 5: Update Backend CORS Configuration

Now that you have both URLs, sync them:

1. **Go back to Render dashboard**
2. **Select your backend service**
3. **Click Settings** (left sidebar)
4. **Scroll to Environment**
5. **Update these variables**:
   - `CORS_ALLOWED_ORIGINS` = `https://cshyan-task-planner.vercel.app`
   - `CSRF_TRUSTED_ORIGINS` = `https://cshyan-task-planner.vercel.app`
   - `ALLOWED_HOSTS` = `cshyan-task-api.onrender.com`

6. **Save** - automatic redeploy starts
7. **Wait 2-3 minutes** for backend to redeploy

---

## ✅ Test Your Deployment

1. **Open** frontend URL in browser
2. **Create a test task**
3. **Verify these work**:
   - ✅ Task appears on Dashboard
   - ✅ Calendar view loads
   - ✅ No CORS errors (press F12 → Console)
   - ✅ Add Task form submits
   - ✅ Delete with undo works

**If errors**: 
- Check browser console (F12) for exact error
- Verify `VITE_API_BASE_URL` on Vercel matches Render URL exactly
- Check `CORS_ALLOWED_ORIGINS` on Render matches Vercel URL exactly

---

## 📊 API Examples

### Create a Task
```bash
POST /api/tasks/
Content-Type: application/json

{
  "user": 1,
  "title": "Meeting with coach",
  "date": "2026-03-15",
  "time": "14:30",
  "priority": "high",
  "notes": "Project discussion",
  "reminder_minutes": 30
}
```

### Get Dashboard
```bash
GET /api/tasks/dashboard/?user_id=1
```

### Update Task
```bash
PATCH /api/tasks/1/
{
  "title": "Updated title",
  "time": "15:00"
}
```

### Delete Task
```bash
DELETE /api/tasks/1/
```

---

## 🛠 Local Development

### Both Servers at Once
```powershell
# Windows
.\start-dev.bat

# Or Terminal 1 (Backend)
cd backend/smarttask
python manage.py runserver

# Terminal 2 (Frontend)
cd frontend
npm run dev
```

### Database Management
```powershell
cd backend/smarttask

# Make migrations after model changes
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create admin user
python manage.py createsuperuser
# Then visit: http://127.0.0.1:8000/admin
```

### Build for Production
```powershell
cd frontend
npm run build
# Output: frontend/dist/
```

---

## 🐛 Troubleshooting

### CORS Errors
**Error**: "Access to XMLHttpRequest blocked by CORS policy"

**Fix**:
1. Go to Render dashboard
2. Find your backend service
3. Check `CORS_ALLOWED_ORIGINS` equals your Vercel URL exactly
4. Example: `https://cshyan-task-planner.vercel.app` (no trailing slash)
5. Save and wait for automatic redeploy

### Tasks Not Loading
**Error**: "Failed to fetch tasks"

**Fix**:
1. Press F12 in browser → Console tab
2. Note the exact error message
3. Verify `VITE_API_BASE_URL` in Vercel environment settings
4. Confirm Render backend is running (free tier might be sleeping - wait 15 sec, then refresh)
5. Check Network tab in F12 to see failed request URL

### Port Already in Use (Local Dev)
**Error**: "Port 5173 already in use"

**Fix**: Vite auto-shifts to 5174, 5175, etc. Check your terminal for actual URL. No action needed.

### Build Fails on Render
**Error**: Build logs show error

**Common causes**:
1. Missing `SECRET_KEY` in environment variables
2. Database migrations failed - check Render logs
3. Missing dependency in `requirements.txt`
4. Incorrect `DATABASE_URL` format

**Solution**: Fix locally first, test `python manage.py migrate`, then push to GitHub. Render will auto-redeploy.

### Render Backend Falls Asleep
**Symptom**: First request after 15 min inactivity is slow (~10 sec)

**Reason**: Free Render tier auto-suspends inactive services

**Solutions**:
- It's normal - subsequent requests are fast
- Or upgrade to Render Pro ($7/month) for always-on
- Or set up a monitor (UptimeRobot) to ping backend every 10 min

---

## 📝 User Guide

### Creating Tasks
1. Go to **Add Task** page
2. Enter title, select date & time
3. Set priority (High/Medium/Low)
4. Click **Save Task**
5. Toggle alarm with 🔔 button if desired

### Using Calendar
1. Click any date on the calendar
2. View/edit tasks in panel below
3. Click **Edit** to change name or time
4. Click **Delete** for confirmation
5. **Undo** available for 8 seconds after delete

### Dashboard View
- **Today column**: All tasks for today
- **Tomorrow column**: Tasks for tomorrow
- **Upcoming column**: Tasks further ahead
- **Auto-refreshes every 10 seconds**

### Get Notifications
1. Go to **Settings**
2. Enable: Browser Notifications
3. Allow when browser asks
4. You'll get desktop notification at task time

---

## 🔐 Security & Environment Variables

### Backend Variables (Secret)
```
SECRET_KEY                 # Django secret - generate fresh, never commit
DEBUG                      # False in production
DATABASE_URL               # PostgreSQL connection - never share
ALLOWED_HOSTS              # Your domain only
CORS_ALLOWED_ORIGINS       # Frontend domain only
CSRF_TRUSTED_ORIGINS       # Frontend domain only
```

### Frontend Variables (Public)
```
VITE_API_BASE_URL          # Backend API URL - visible in frontend code (safe)
```

**Best Practice**: Store all `.env` files ONLY locally. Never commit to git. Deploy platforms (Render, Vercel) have secure environment variable storage.

---

## 📈 Performance & Scaling

### Local Development
- SQLite database (instant, no setup)
- Frontend hot reload (Vite)
- Backend auto-reload

### Production (Free Tier)
| Service | Tier | Limits | Price |
|---------|------|--------|-------|
| **Render Backend** | Free | 550 hrs/month, sleeps after 15 min | $0 |
| **Neon Database** | Free | 3 GB storage, 300 compute hrs | $0 |
| **Vercel Frontend** | Hobby | Unlimited functions, fast CDN | $0 |
| **Total** | | | **$0/month** |

### Upgrade Path (When Traffic Grows)
- Render Pro: $7/month (always-on, 100 GB bandwidth)
- Neon Pro: $0.065/compute hour (auto-scale)
- Vercel Pro: $20/month (production support)

---

## 🚀 Improvements Made

✅ Professional English throughout UI  
✅ Mobile-responsive calendar design  
✅ Time-sorted task list (chronological)  
✅ 8-second undo window for deletions  
✅ Delete confirmation modal  
✅ Dark theme with gradients & animations  
✅ Completed tasks grouped by date  
✅ Permission setup banner for notifications  
✅ Inline task editing (name + time)  

---

## 🤝 Next Steps

1. **Deploy now** using the free deployment guide above (Step 1-5)
2. **Test thoroughly** on browser, mobile devices
3. **Collect user feedback** from real usage
4. **Iterate quickly** - redeploy takes seconds
5. **Upgrade tiers** when needed (paid options above)

---

## 📞 Support & Debugging

- **Local issue?** Run `python manage.py runserver`, `npm run dev` in separate terminals
- **Deployment issue?** Check Render logs: Dashboard → Your Service → Logs
- **API error?** Press F12 in browser → Network tab → see failed request
- **Database issue?** Check Neon dashboard for connection issues

---

**Built with ❤️ for Task Management | March 2026**
