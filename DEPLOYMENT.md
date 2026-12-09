# HireSmart AI — Complete Deployment Guide

> **Java-only stack** — React.js frontend · Java 21 Spring Boot backend · MySQL 8.x · Cloudflare R2 storage  
> No Python services or dependencies.

---

## Architecture

```
React Frontend (Vercel)
        │  HTTPS REST API calls
        ▼
Spring Boot Backend (Render / Docker)
        │
        ├── MySQL 8.x (TiDB Cloud / PlanetScale / Any managed MySQL)
        ├── Cloudflare R2 (Private resume and community media — S3-compatible)
        ├── Brevo Email API (OTP, notifications)
        └── Java Resume Processing Engine
                ├── Apache PDFBox 3.x  → PDF text extraction
                ├── Apache POI 5.x     → DOCX / DOC extraction
```

---

## 1. Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Java JDK | 21 | Build & run Spring Boot |
| Maven | 3.9+ | Backend build |
| Node.js | 20+ | Frontend build |
| Docker | 24+ | Local integration testing |
| Git | Any | Version control |

---

## 2. Local Development (Without Docker)

### Backend

```bash
cd backend
cp ../env.example .env.local   # fill in secrets

# Run with local profile (H2 in-memory DB, no MySQL needed)
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev

# Or run against TiDB Cloud MySQL
./mvnw spring-boot:run -Dspring-boot.run.profiles=prod
```

The `dev` profile uses an isolated in-memory H2 database. Production database
settings are read only from environment variables and are never substituted
when running locally.

Backend starts on `http://localhost:8080`

### Frontend

```bash
cd frontend
cp ../.env.example .env.local
# Set: VITE_API_URL=http://localhost:8080/api

npm install
npm run dev
```

Frontend starts on `http://localhost:5173`

---

## 3. Local Docker Compose (Full Integration Test)

```bash
# 1. Copy and fill env
cp .env.example .env

# 2. Build and start all services
docker-compose up --build

# Services:
#   Frontend: http://localhost:3000
#   Backend:  http://localhost:8080
#   MySQL:    localhost:3306

# 3. Stop and clean up
docker-compose down -v
```

---

## 4. Backend Production Deployment (Render)

### One-time Setup

1. Create a **Web Service** on [Render](https://render.com)
2. Connect repo: `https://github.com/Shravank9/HireSmart-AI---backend`
3. Settings:
   - **Runtime**: Docker
   - **Branch**: `main`
   - **Dockerfile path**: `Dockerfile` (in repo root)
   - **Instance Type**: Free (or Starter for always-on)

### Environment Variables (Render Dashboard)

Set these in **Render → Service → Environment**:

```
PORT=8080
SPRING_PROFILES_ACTIVE=prod
FRONTEND_URL=https://hiresmartai.vercel.app
CORS_ALLOWED_ORIGINS=https://hiresmartai.vercel.app

# Database
DB_URL=jdbc:mysql://gateway01.ap-southeast-1.prod.aws.tidbcloud.com:4000/hiresmart_db?sslMode=REQUIRED&serverTimezone=UTC
DB_USERNAME=<your_tidb_username>
DB_PASSWORD=<your_tidb_password>

# Back up the existing database before deploying schema changes.
# The production profile applies additive entity changes with Hibernate.

# JWT (generate with: openssl rand -base64 32)
JWT_SECRET=<strong_base64_256_bit_secret>

# Brevo email (required for registration verification and OTP delivery)
BREVO_API_KEY=<your_brevo_api_key>
BREVO_SENDER_EMAIL=<verified_sender_email>
BREVO_SENDER_NAME=HireSmart AI

# Google Identity Services (Google OAuth Web client ID)
GOOGLE_CLIENT_ID=<your_google_oauth_client_id>

# Production frontend origin
CORS_ALLOWED_ORIGINS=https://<your-vercel-domain>
FRONTEND_URL=https://<your-vercel-domain>

# Cloudflare R2 (required for resume and community image uploads)
R2_ENDPOINT=https://<account_id>.r2.cloudflarestorage.com
R2_ACCESS_KEY=<r2_access_key>
R2_SECRET_KEY=<r2_secret_key>
R2_BUCKET_NAME=hiresmart-resumes

# AI (optional)
GEMINI_API_KEY=<your_gemini_key>
```

For the frontend, set `VITE_GOOGLE_CLIENT_ID` to the same Google OAuth Web client ID in **Vercel → Project → Settings → Environment Variables**, then redeploy the frontend.

### Deploy Backend from Local

```bash
# Push backend subtree to backend-only repo (Render source)
cd "ai recruitment"
git subtree push --prefix backend backend-repo main
```

### Health Check

```bash
# The API's health response is served at /
curl https://hiresmart-ai-backend-ygdi.onrender.com/
# Expected JSON includes "status":"RUNNING"
```

---

## 5. Frontend Production Deployment (Vercel)

### One-time Setup

1. Import project on [Vercel](https://vercel.com)
2. Connect repo: `https://github.com/Shravank9/HireSmart-AI`
3. Settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

### Environment Variables (Vercel Dashboard)

```
VITE_API_URL=https://hiresmart-ai-backend-ygdi.onrender.com/api
```

> `vercel.json` at repo root handles SPA routing and API proxy automatically.

### Deploy Frontend from Local

```bash
cd "ai recruitment"
# Build
npm --prefix frontend run build
# Commit and push (Vercel auto-deploys on push to main)
git add -A
git commit -m "feat: your change"
git push origin main
```

---

## 6. Database Setup (TiDB Cloud)

1. Create a free cluster at [TiDB Cloud](https://tidbcloud.com)
2. Create database: `hiresmart_db`
3. Schema auto-created by Hibernate (`spring.jpa.hibernate.ddl-auto=update`)
4. Seed data: `backend/src/main/resources/data.sql` runs on startup

### Key Tables

| Table | Purpose |
|-------|---------|
| `users` | Authentication (email, role, password hash) |
| `candidates` | Candidate profiles (skills JSON, education JSON) |
| `recruiters` | Recruiter profiles linked to company |
| `companies` | Company registry |
| `jobs` | Job postings (approval_status, status) |
| `applications` | Candidate job applications |
| `resumes` | Resume metadata + storage URL |
| `resume_analyses` | NLP/AI analysis results (skills, ATS score) |
| `email_verifications` | OTP records (hashed, TTL 15 min) |
| `interviews` | AI mock interview sessions |

---

## 7. Cloudflare R2 Setup (Private Resume and Community Storage)

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → R2
2. Create bucket: `hiresmart-resumes`
3. Keep the bucket private; files are served through authenticated application endpoints
4. Create API token with **Object Read & Write** permission
5. Set `R2_ENDPOINT`, `R2_ACCESS_KEY`, `R2_SECRET_KEY`, and `R2_BUCKET_NAME` in Render

> Resume and community uploads fail with HTTP 503 when private object storage is not configured. New uploads are not saved as Base64 in MySQL or to local disk.

---

## 8. Java Resume Processing

Implemented entirely in Java — **no Python**:

### Library Chain

```
File Upload (PDF / DOCX / DOC / TXT / ODT)
    │
    ▼
ResumeExtractionService.extractText()
    ├── PDF  → Apache PDFBox 3.0.3 (PDFTextStripper, sort by position)
    ├── DOCX → Apache POI 5.3.0 poi-ooxml (XWPFWordExtractor)
    ├── DOC  → Apache POI 5.3.0 poi-scratchpad (HWPFDocument / WordExtractor)
    └── Other→ Apache Tika 2.9.2 AutoDetectParser (ODT, RTF, HTML, TXT)
    │
    ▼
ResumeExtractionService.extractDynamicSkills()
    ├── Dictionary scan: 150+ known technologies (Java, React, AWS, etc.)
    └── Section pattern scan: "Skills: X, Y" / "Technologies: A | B"
    │
    ▼
AiResumeAnalysisService.analyzeResumeText()
    ├── If GEMINI_API_KEY set → Gemini API LLM analysis
    └── Else → Java NLP engine (regex + pattern matching, guaranteed)
    │
    ▼
MySQL: resume_analyses table (skills JSON, ATS score, suggestions)
```

### ATS Scoring Weights

| Metric | Weight |
|--------|--------|
| Skills match | 40% |
| Experience level | 25% |
| Projects relevance | 20% |
| Education match | 15% |

---

## 9. Email System

**All application emails are sent through Brevo** using `BREVO_API_KEY` and a sender verified in Brevo.

| Trigger | Email Sent |
|---------|-----------|
| Registration OTP | 6-digit OTP, 15-min TTL |
| Login OTP | 6-digit OTP per login |
| Email verified | Welcome email with dashboard link |
| Login success | Security alert (device, browser, IP) |
| Profile updated | Change notification email |
| Job submitted | Recruiter confirmation |
| Job approved | Recruiter notification |
| Job rejected | Recruiter notification with reason |
| New job posted | Broadcast to all candidates (admin-triggered) |
| Application received | Recruiter alert |

---

## 10. Verification Checklist

After deployment, verify each feature:

```bash
BASE=https://hiresmart-ai-backend-ygdi.onrender.com

# 1. Health check
curl $BASE/

# 2. Register candidate (triggers OTP email)
curl -X POST $BASE/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"test@example.com","password":"Test@1234","role":"CANDIDATE"}'

# 3. Verify OTP (use OTP from email)
curl -X POST $BASE/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","otp":"123456","purpose":"REGISTRATION"}'

# 4. Login (triggers login OTP)
curl -X POST $BASE/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test@1234"}'

# 5. List approved jobs (public)
curl $BASE/api/jobs

# 6. Backend version info
curl $BASE/actuator/info
```

---

## 11. Security Hardening

- JWT tokens: 24-hour expiry, RS256-equivalent HMAC-SHA256
- OTP: 6-digit, 15-minute TTL, one-time use, stored hashed
- Passwords: BCrypt hashed (strength 10)
- CORS: Restricted to Vercel frontend origin in production
- Resume URLs: Cloudflare R2 (can be made private with signed URLs)
- No credentials in frontend code
- Environment variables for all secrets

---

## 12. Troubleshooting

| Issue | Cause | Fix |
|-------|-------|-----|
| Build fails: lambda variable error | Non-final var in lambda | Use `final` capture variable |
| Build fails: Tika ClassNotFound | Missing tika-parsers dependency | Ensure `tika-parsers-standard-package` in pom.xml |
| Email not sending | Brevo sender or API key misconfigured | Check `BREVO_API_KEY` and verify `BREVO_SENDER_EMAIL` in Brevo |
| R2 upload fails | Wrong endpoint/credentials | Check account ID matches endpoint |
| DB connection refused | TiDB Cloud IP allow-list | Add Render IP or use `0.0.0.0/0` for free tier |
| Render free tier cold start | Instance spins down after 15 min | Upgrade to Starter, or use UptimeRobot ping |
| CORS error on frontend | Origin not configured | Set `CORS_ALLOWED_ORIGINS` to the frontend origin |
