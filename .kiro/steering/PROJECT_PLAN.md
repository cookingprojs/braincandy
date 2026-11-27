---
inclusion: manual
---
# Kiroween 2026 Project Plan

## Kiroween Winning Strategy (Based on Last Year's Winners)
1. **Useful or thoughtful ideas win** - Not revolutionary, but solve recognizable problems
2. **Halloween is the theme, not the product** - Build useful first, add spooky personality
3. **Functional demo, not commercial product** - Real working features, not simulated buttons

## Current Project Status
- **Project Name:** BrainCandy
- **Category:** Frankenstein (Combining social media algorithms + Netflix experience + Kindle reader + Audio + Interactive reading)
- **Start Date:** November 20, 2026
- **Submission Deadline:** October 30 to December 4, 2026 (verified on kiroween.devpost.com)
- **Important Rule:** Only NEW projects. You must build during the Submission Period. Projects started before October 30, 2026 are NOT eligible.
- **Open Source Requirement:** Public repository with OSI-approved license clearly visible. Source: dev.to article.

## The Product (Useful First, Halloween Personality Second)

### Core Value Proposition
A reading platform that makes reading fun again for modern attention spans, while respecting authors' work.

### Halloween Integration (Not the Product Itself)
- Visual identity: Spooky but not overwhelming
- "Books for Treats" theme (kid-friendly books on Halloween)
- Interactive word styling for genre-appropriate moods
- Optional Halloween soundscapes and themes

## Technical Stack (Choose One Category)

### Option A: Resurrection - Bring Old Tech to Life
- **Frontend:** React/Vue (modern UI for legacy concepts)
- **Backend:** Node.js/Python (API layer)
- **Database:** PostgreSQL/SQLite
- **Hosting:** Vercel/Netlify (frontend) + Railway/Fly.io (backend)
- **Additional:** WebAssembly for running old binaries

### Option B: Frankenstein - Combine Incompatible Tech
- **Frontend:** Svelte (fast, lightweight)
- **Backend:** Rust (performance) + Python (AI/machine learning)
- **Database:** MongoDB (flexible) + Redis (caching)
- **Hosting:** Vercel (frontend) + Render (backend)
- **Additional:** WebSockets for real-time communication

### Option C: Skeleton Crew - Flexible Template
- **Frontend:** Next.js (full-stack framework)
- **Backend:** Express/FastAPI
- **Database:** Prisma with PostgreSQL
- **Hosting:** Vercel/Render
- **Additional:** Docker for containerization

### Option D: Costume Contest - Haunting UI
- **Frontend:** Three.js/Canvas API (interactive visuals)
- **Backend:** Firebase/Auth0 (simple auth)
- **Database:** Firestore/Supabase
- **Hosting:** Netlify (supports static sites with serverless functions)
- **Additional:** GSAP for animations

## Tools & Services We Need Access To

### Required Access:
1. **GitHub** - Version control, repository hosting
2. **Vercel/Netlify** - Frontend deployment
3. **Railway/Render/Fly.io** - Backend deployment
4. **Supabase/Firebase** - Backend services (optional)
5. **Devpost** - Submission platform

### Optional Tools (MCP):
- **PostgreSQL** - Database server
- **GitHub CLI** - Git operations
- **Browser automation** - Testing and screenshots
- **Playwright** - End-to-end testing

## Security Requirements
- Environment variables for API keys
- HTTPS for all communications
- Input validation on all endpoints
- Rate limiting for API endpoints
- Secure storage of user data

## Deployment Strategy
1. Frontend: Vercel (automatic deployments from Git)
2. Backend: Railway/Render (simple setup, free tier)
3. Database: Supabase (free tier, built-in auth)
4. Custom Domain: Configure in hosting platform

## Success Criteria
- **Working application deployed online** - Functional demo, not commercial product
- **Solves recognizable problem** - Modern attention spans, book discovery for new authors
- **Clean, modular code structure** - Easy to understand, well-organized
- **Documentation of Kiro features used** - Specs, hooks, steering, MCP, PBT documented
- **Demo video showing core functionality** - Real working features, not simulated
- **Halloween personality** - Spooky UI elements, but not the main product
- **Submission to Devpost** - Complete with all required materials

## What We Will NOT Implement (Commercial Product Things)
- User accounts (use localStorage for demo)
- Subscriptions or payments
- Production-grade security
- Scalability infrastructure
- Customer support systems

## Notes
- This document will be updated as we plan
- All decisions should be recorded here
- Tech stack can be changed but should be documented
- Focus on functional demo, not commercial product infrastructure
