# Protected Universe - Private Personal Cloud Storage System

[![Live Web App](https://img.shields.io/badge/Live_App-Protected_Universe-0c94eb?style=for-the-badge&logo=vercel)](https://protected-universe.vercel.app)
**Live Web Application**: [https://protected-universe.vercel.app](https://protected-universe.vercel.app)

A production-quality personal cloud storage web application built with **Next.js**, **TypeScript**, **Tailwind CSS**, **PostgreSQL** (via Prisma ORM), and **S3-compatible Object Storage abstraction**.

---

## 🌟 Key Architecture & Security Features

1. **Strict Separation of Concerns**:
   - **PostgreSQL**: Stores normalized metadata (`users`, `files`, `notes`, `folders`, `sessions`, `password_reset_tokens`, `audit_logs`).
   - **Private Object Storage**: Binary file payloads (Images, PDFs, Documents, Archives) stored exclusively in S3-compatible object storage. Binary files are **never** stored in PostgreSQL.
2. **Multi-User Data Isolation & IDOR Protection**:
   - Every database query strictly enforces owner validation (`where: { id, userId }`).
   - Server-side helpers (`requireUser`, `requireFileOwner`, `requireNoteOwner`, `requireFolderOwner`) verify authorization before serving any action.
3. **Argon2id Password Security**:
   - Modern Argon2id password hashing with unique salt per NIST and OWASP specifications.
4. **HttpOnly Secure Session Cookies**:
   - Sessions are signed via JWT using `jose` and persisted in PostgreSQL.
   - Mitigates XSS and session hijacking.
5. **Direct-to-Storage Uploads**:
   - Client requests short-lived presigned upload URLs from the application server.
   - Large binary payloads upload directly to object storage without choking Node.js application server memory.
6. **Circular Folder Dependency Prevention**:
   - Server-side recursive parent checks prevent moving a folder into itself or one of its descendants.

---

## 🛠️ Technology Stack

- **Frontend**: Next.js 14+ (App Router), React 18, TypeScript (Strict Mode), Tailwind CSS, Lucide React
- **Backend**: Next.js Server Actions & API Routes, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Argon2id password hashing + JWT HttpOnly session cookies
- **Object Storage**: AWS SDK v3 (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`)
- **Validation**: Zod schema validation
- **Testing**: Vitest for unit & multi-user security tests, Playwright for E2E user flows

---

## 🚀 Local Development Setup

### 1. Prerequisites
- **Node.js**: v18.x or v20.x
- **Docker & Docker Compose** (Recommended for PostgreSQL + MinIO)

### 2. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

### 3. Start PostgreSQL and MinIO via Docker
```bash
docker-compose up -d
```
This spins up:
- **PostgreSQL** on `localhost:5432` (`cloudstorage` database)
- **MinIO S3** on `http://127.0.0.1:9000` (Console on `http://127.0.0.1:9001`)
- Automatic creation of private S3 bucket `personal-cloud-vault`.

### 4. Database Setup & Prisma Client Generation
```bash
npx prisma generate
npx prisma db push
```

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing

### Run Unit & Multi-User Security Tests
```bash
npm run test
```
Runs Vitest test suite including **IDOR protection & multi-tenant isolation tests** verifying User A cannot access User B's files, notes, or folders.

### Run End-to-End Tests
```bash
npm run test:e2e
```
Runs Playwright automated flows covering Registration, Login, Note creation, File Upload, Folder navigation, and Logout.

### Type Checking & Linting
```bash
npm run type-check
npm run lint
```

---

## 💾 Production Backup & Restoration Strategy

### 1. PostgreSQL Database Backup
To perform an automated daily backup of PostgreSQL database metadata:

**Backup Command:**
```bash
pg_dump -h <DB_HOST> -U clouduser -d cloudstorage -F c -b -v -f /backups/cloudstorage_$(date +%Y%m%d_%H%M%S).dump
```

**Restoration Procedure:**
```bash
# 1. Create a fresh target database if necessary
createdb -h <DB_HOST> -U clouduser cloudstorage_restored

# 2. Restore PostgreSQL schema and data from dump
pg_restore -h <DB_HOST> -U clouduser -d cloudstorage_restored -v /backups/cloudstorage_20260824_120000.dump
```

### 2. Object Storage Replication & Backup
- **S3 Bucket Versioning**: Enable versioning on the private object storage bucket to prevent accidental overwrite or data deletion.
- **Cross-Region Replication**: Configure S3 Cross-Region Replication (CRR) or MinIO bucket mirroring (`mc mirror`) to duplicate object payloads to a secondary backup region/bucket.
- **MinIO Backup Command**:
  ```bash
  mc mirror myminio/personal-cloud-vault backupminio/personal-cloud-vault-backup
  ```

---

## 🌐 Production Deployment Guide

1. **Environment Variables**: Populate production secrets for `DATABASE_URL`, `AUTH_SECRET` (min 64 chars), `STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`, and `NEXT_PUBLIC_APP_URL`.
2. **Database Migration**:
   ```bash
   npx prisma migrate deploy
   ```
3. **Build & Start**:
   ```bash
   npm run build
   npm run start
   ```
