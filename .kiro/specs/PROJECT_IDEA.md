# Project: BrainCandy - Books for Treats Edition

**Category:** Frankenstein (Combining TikTok/Insta algorithms + Netflix experiences + Kindle reading + Audio + Interactive elements)  
**Start Date:** November 20, 2026  
**Goal:** Kiroween 2026 - Frankenstein Category

---

## 1. Core Mission

**Problem Statement:**
- Children receive candy at Halloween (harmful, causes cavities)
- Readers' attention spans are shrinking due to social media
- Authors earn pennies despite years of work
- Book discovery is broken - new authors get lost in the noise

**Solution:**
A free platform where:
- Readers get "brain candy" - books that engage with dopamine-inducing experiences
- Authors publish for free and reach new readers organically
- Halloween tradition shifts to "Books for Treats" - giving books instead of candy

**Motto:** "Feed kids' minds, not their cavities. Give them brain candy."

---

## 2. The Frankenstein Tech Stack

### What We're Combining:
| Existing Solution | What We're Taking | Why |
|-------------------|-------------------|-----|
| TikTok/Instagram | Algorithm for recommendations | Keeps users engaged, discovers new authors |
| Netflix | Book trailers by authors, auto-scrolling | Makes reading fun and accessible |
| Kindle | Reading modes (scroll vs PDF) | Familiar reading experience |
| Audible | Audio narration with ambient sounds | Multi-sensory reading experience |
| Apple/Google Design | Ultra-simple, aesthetic UI | Reduces confusion, focuses on content |

---

## 3. Core Features

### For Readers

#### Discovery & Engagement
1. **Algorithmic Recommendations**
   - TikTok-style infinite scroll
   - Personalized book feeds
   - "For You" page learning from behavior

2. **Book Trailers**
   - Uploaded by authors
   - Approved by authors
   - Short previews (60-120 seconds)

3. **Smart Recommendations**
   - AI-powered but privacy-conscious
   - Never uses copyrighted data for training
   - Community-approved algorithms

#### Reading Experience
4. **Dual Reading Modes**
   - **Scroll Mode:** Auto-scrolling text (like TikTok)
   - **Read Mode:** PDF/Kindle style (page by page)

5. **Interactive Reading**
   - Contextual word styling (scary fonts for horror)
   - Hover for definitions/context
   - Highlight and save thoughts

6. **Audio Experience**
   - Author-approved narration
   - Community-nominated narrators
   - Ambient sounds (rain, fire, etc.)
   - Chapter-specific playlists

#### Accessibility
7. **Multiple Consumption Methods**
   - Read on web
   - Install as PWA (iOS/Android)
   - Download for offline
   - Text-to-speech options

---

### For Authors

#### Publishing
8. **Free Publishing Platform**
   - No listing fees
   - No platform commissions
   - Direct reader connection

9. **Book Trailer Creation**
   - Simple upload interface
   - Short video editor (basic)
   - Approval workflow

10. **Reader Insights**
    - anonymized analytics
    - What chapters get skipped
    - What books get finished

#### Community
11. **Community Approval System**
    - Readers can suggest ambient sounds
    - Community-nominated narrators
    - Author approval required

12. **Print-on-Demand (Future)**
    - Bulk ordering for multiple authors
    - Low per-book cost
    - Author-controlled pricing

---

## 4. Tech Stack Recommendation

### Frontend (Web + PWA)
| Layer | Choice | Why |
|-------|--------|-----|
| Framework | React + Vite | Fast, great PWA support, huge ecosystem |
| UI Library | ShadCN + Tailwind | Simple, aesthetic, Apple/Google-inspired |
| State | Zustand or Jotai | Lightweight, easy state management |
| Routing | React Router | Standard, well-documented |
| Database | Supabase (PostgreSQL) | Free tier, real-time, auth built-in |

### Backend
| Layer | Choice | Why |
|-------|--------|-----|
| API | Node.js + Fastify | Fast, lightweight, good for algorithms |
| Queue | Redis + BullMQ | Background jobs, recommendations |
| Auth | Supabase Auth | Free, secure, simple |

### AI/ML Layer
| Layer | Choice | Why |
|-------|--------|-----|
| Recommendations | Custom Python + FastAPI | Control over algorithm, no closed data |
| Text-to-Speech | OpenAI/Coqui TTS | Quality audio, ethical usage |
| Contextual Styling | Local NLP (spaCy) | Process on demand, no storage |

### Hosting & Deployment
| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | Vercel | Free, automatic SSL, PWA support |
| Backend | Railway | Free tier, easy scaling |
| Database | Supabase | Free PostgreSQL, auth included |
| Storage | Cloudflare R2 | Cheap storage, good CDN |

### DevOps
| Layer | Choice | Why |
|-------|--------|-----|
| CI/CD | GitHub Actions | Free, integrated |
| Monitoring | Sentry | Free tier, error tracking |
| Analytics | PostHog | Free, privacy-focused |

---

## 5. MVP Feature Priority

### Phase 1: Core Reading (Weeks 1-2)
1. Book listing and search
2. Read mode (PDF/Kindle style)
3. Basic recommendations (simple algorithm)
4. Simple UI (Apple-inspired clean)

### Phase 2: Engagement (Weeks 3-4)
1. Book trailers
2. Auto-scroll reading mode
3. Interactive word highlighting
4. Author profiles

### Phase 3: Audio & Polish (Weeks 5-6)
1. Audio narration
2. Ambient sounds
3. Playlists per chapter
4. PWA installation

### Phase 4: Algorithm (Weeks 7-8)
1. TikTok-style feed
2. Personalized recommendations
3. Reader behavior tracking
4. Community approval system

---

## 6. Ethical AI Guidelines

### What We Will NOT Do:
- ✖️ Train on copyrighted books without permission
- ✖️ Close books or restrict access
- ✖️ Sell user data
- ✖️ Use AI to generate book content

### What We Will Do:
- ✔️ Use open-source AI where possible
- ✔️ Keep algorithms transparent and auditable
- ✔️ Let authors opt-out of AI features
- ✔️ Focus on user privacy

---

## 7. Design Philosophy

### From Apple & Google:
1. **Simplicity** - Remove unnecessary steps
2. **Clarity** - Typography and spacing matter
3. **Deference** - Content is the hero, not the UI
4. **Consistency** - Familiar patterns reduce learning

### Visual Style:
- Clean, minimalist interface
- Ample white space
- High-contrast typography
- Subtle animations (not distracting)
- Dark mode support

---

## 8. Why Frankenstein Category?

We're combining:
- TikTok algorithm + Netflix experience + Kindle reader + Audible audio + Apple design

The result is something entirely new - a reading experience designed for modern attention spans while respecting the craft of writing.

---

## 9. Success Metrics

### For Kiroween 2026:
- [ ] Working web application
- [ ] PWA install capability
- [ ] At least 10 sample books
- [ ] Book trailers feature
- [ ] Simple recommendation algorithm
- [ ] Clean, aesthetic UI

### For Long-term:
- [ ] Authors publishing on platform
- [ ] Readers discovering new authors
- [ ] Halloween "Books for Treats" movement
- [ ] Physical print-on-demand integration

---

## 10. Current Status

**Status:** Phase 1 - Planning & Tech Stack Selection  
**Next:** Define exact MVP scope, start scaffolding

---

*This spec will evolve as we build. Keep it current!*