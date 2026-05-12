# ISP-CRM Monorepo

This repository contains the **frontend** (React + Vite) and **backend** (NestJS) applications for the ISP-CRM system.

## Structure
```
/                 # repository root
├── apps/
│   ├── frontend/   # React SPA
│   └── backend/    # NestJS API
├── docker/         # Dockerfiles and compose
├── docs/           # Documentation (PRD, task list, etc.)
└── .github/        # CI/CD workflows
```

## Getting Started

1. Install dependencies: `npm install`
2. Run development environment (Local): `npm run dev`
3. Run with Docker: `docker compose up -d`

## Development Scripts

- `npm run build`: Build both apps
- `npm run lint`: Run ESLint on both apps
- `npm run test`: Run tests on the backend

## CI/CD

This project uses **GitHub Actions** for CI/CD. The workflow is defined in `.github/workflows/ci.yml` and performs:
1. Linting and Testing
2. Docker Image Building
3. Pushing images to **GitHub Container Registry (GHCR)**

The project follows the guidelines defined in `docs/rules.md`.

