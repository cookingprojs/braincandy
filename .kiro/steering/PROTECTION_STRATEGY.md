---
inclusion: manual
---
# BrainCandy Protection & Open Source Strategy

**Status:** Draft  
**Last Updated:** November 20, 2026  
**Kiroween Requirement:** Public repository with OSI-approved license

---

## 1. Kiroween Winning Insights

Based on analysis of last year's winning submissions:

### 1. Useful or Thoughtful Ideas
- **Focus on solving recognizable problems** - Not revolutionary, but genuinely useful
- **Make existing activities easier** - Or create experiences people genuinely enjoy
- **Idea matters more than technical complexity** - Judges value thoughtful solutions

### 2. Halloween is the Theme, Not the Product
- **Build useful products first** - Then add Halloween creative elements
- **Examples from winners:**
  - Developer toolkit with Halloween-themed game
  - Design platform with spooky visual identity  
  - Rental experience transformed into horror adventure
- **Halloween gives personality** - It doesn't restrict what the product can be

### 3. Functional Demonstrations, Not Commercial Products
- **Difference:**
  - ✅ Functional demo: Anyone can visit and experience main functionality
  - ❌ Commercial product: Accounts, subscriptions, billing, production security
- **Hackathon = excellent demo** - No need for all commercial infrastructure
- **Core functionality must work** - Not simulated buttons, but real working features

### 4. What Judges Actually Care About
| Criteria | What It Means | How We Win |
|----------|---------------|------------|
| Potential Value | Useful, accessible, impactful | Solve a real problem people have |
| Implementation | Effectively leveraged Kiro's capabilities | Showspecs, hooks, steering, MCP, PBT |
| Quality and Design | Creative, original, polished | Halloween personality + clean UX |

---

## 2. Open Source Rules (What We Must Do)

### Required by Kiroween 2026
| Rule | Our Plan |
|------|----------|
| Public repository | Host on GitHub |
| OSI-approved license | MIT (permissive, common for web apps) |
| `.kiro` directory | We're already creating it with specs, hooks, steering docs |
| Working app URL | Deploy to Vercel/Netlify for frontend + Railway/Render for backend |

### What "Open Source" Means for BrainCandy
- **Source code must be public.** No hidden backend services or proprietary algorithms.
- **License must be clear.** We'll use MIT license, visible in `LICENSE` file.
- **Dependencies must be open.** All third-party libraries need compatible licenses (MIT, Apache 2.0, BSD, etc.).

### What We Can Keep Private
- **Deployment configs with secrets.** `.env` files with API keys stay out of GitHub (use environment variables).
- **Third-party paid services.** Stripe, Auth0, or other paid APIs can be called from the public app without exposing the service config.
- **Author-only assets.** Author profile photos, cover images can be uploaded to cloud storage.

---

## 2. Protection Strategy (What We Must Avoid)

### Copyright & Legal Risks
| Risk | Our Protection Plan |
|------|---------------------|
| **Book text copyright** | Only use public-domain books for launch (Project Gutenberg, LibriVox). Verify each book's copyright status in your country. |
| **Audio copyright** | Only use LibriVox recordings (public domain). Never upload copyrighted audio. |
| **Images/Icons** | Use CC0 or CC-BY assets from Freesound, Pixabay, Undraw, Heroicons. Credit as required. |
| **Trained AI models** | Never train on copyrighted books. Only use open-source models (Llama, Mistral) or APIs that don't store training data. |
| **Patent risks** | Avoid unique algorithms. Use standard recommender approaches (collaborative filtering, content-based). |

### Data Privacy
| Risk | Our Protection Plan |
|------|---------------------|
| **User data** | Don't collect more than needed. No cookies for tracking (use localStorage for user preferences). |
| **Reading habits** | Anonymize data before analysis. Don't link reading history to real identity. |
| **Children's data** | If kids mode is added, follow COPPA: no personal data collection, parental consent required. |

---

## 3. Web Scraping Policy

### What We Can Do
| Action | Permission |
|--------|------------|
| Scrape public-domain books from Project Gutenberg | ✅ Allowed |
| Scrape public-domain audio from LibriVox | ✅ Allowed |
| Use public APIs (GitHub, Devpost) | ✅ Allowed with rate limits |

### What We Cannot Do
| Action | Reason |
|--------|--------|
| Scrape copyrighted books | Copyright violation |
| Scrape modern books from Amazon/Barnes & Noble | Terms of service violation + copyright |
| Scrape user data from other apps | Privacy violation + illegal |
| Bypass rate limits or captchas | Terms of service violation |

### Scraping Rules for BrainCandy
1. **Respect robots.txt.** Check every site's `robots.txt` before scraping.
2. **Use official APIs when available.** Project Gutenberg has an API. LibriVox has an API.
3. **Add rate limiting.** No more than 1 request per second unless API says otherwise.
4. **Cache aggressively.** Download once, store locally, reuse.
5. **No scraping during peak hours.** Between 9am-5pm local time of the target server.

---

## 4. Open Source License Strategy

### Recommended License: MIT
```
MIT License

Copyright (c) 2026 BrainCandy Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Why MIT?
- Simple and clear
- Allows commercial use
- Allows modification and distribution
- No copyleft (no requirement to open-source derivatives)
- Compatible with almost all other licenses

### What Others Can Do With Our Code
- ✅ Use it for their own projects
- ✅ Modify and improve it
- ✅ Distribute their versions
- ✅ Sell products using it
- ❌ Hold us liable for problems
- ❌ Use our name to endorse their projects

---

## 5. Dependencies & Licenses Check

### Frontend Frameworks
| Tool | License | Compatible with MIT? |
|------|---------|---------------------|
| React | MIT | ✅ Yes |
| Next.js | MIT | ✅ Yes |
| Vite | MIT | ✅ Yes |
| Tailwind CSS | MIT | ✅ Yes |
| ShadCN UI | MIT | ✅ Yes |
| Zustand | MIT | ✅ Yes |
| React Router | MIT | ✅ Yes |

### Backend Frameworks
| Tool | License | Compatible with MIT? |
|------|---------|---------------------|
| Node.js | MIT | ✅ Yes |
| Fastify | MIT | ✅ Yes |
| Express | MIT | ✅ Yes |
| Python (Flask/FastAPI) | MIT | ✅ Yes |

### Databases
| Tool | License | Compatible with MIT? |
|------|---------|---------------------|
| Supabase (PostgreSQL) | Apache 2.0 | ✅ Yes |
| PostgreSQL | PostgreSQL License | ✅ Yes |
| MongoDB | SSPL (not MIT-compatible) | ❌ Not for public release |

### AI/ML Tools
| Tool | License | Compatible with MIT? |
|------|---------|---------------------|
| spaCy | MIT | ✅ Yes |
| OpenAI API | API-only, no code distribution | ✅ Yes (client code is MIT) |
| Coqui TTS | MPL 2.0 | ✅ Yes |
| Hugging Face Transformers | Apache 2.0 | ✅ Yes |

### Hosting & Infrastructure
| Tool | License | Compatible with MIT? |
|------|---------|---------------------|
| Vercel | SaaS (no code license) | ✅ Yes |
| Railway | SaaS | ✅ Yes |
| Supabase (Hosting) | Apache 2.0 | ✅ Yes |
| GitHub | SaaS | ✅ Yes |

---

## 6. Implementation Checklist

### Before First Commit
- [ ] Choose MIT license
- [ ] Create `LICENSE` file in root
- [ ] Set up GitHub repository as public
- [ ] Add `.gitignore` (exclude `.env`, `node_modules`, `dist/`, etc.)
- [ ] Add `README.md` with setup instructions
- [ ] Add `CONTRIBUTING.md` guidelines

### Every Commit
- [ ] No `.env` files committed
- [ ] No API keys in code
- [ ] No copyrighted books or audio
- [ ] All new dependencies checked for MIT compatibility

### Submission to Kiroween
- [ ] Repository is public
- [ ] LICENSE file is present
- [ ] `.kiro/` directory is included
- [ ] README documents all Kiro features used (specs, hooks, steering)
- [ ] Demo video shows the app
- [ ] Functional deployment URL is provided

---

## 7. Ongoing Protection Tasks

### Weekly
- [ ] Check for new dependencies and their licenses
- [ ] Review commits for accidental secret exposure
- [ ] Verify no copyrighted content was added

### Monthly
- [ ] Update dependencies to fix security vulnerabilities
- [ ] Review data collection practices
- [ ] Audit third-party service terms

### Before Launch
- [ ] Legal review of all assets (books, audio, images)
- [ ] Privacy policy written
- [ ] Terms of service written
- [ ] Copyright disclaimer on each page

---

## 8. Brainstorming: Web Scraping Use Cases

### Approved Scraping
1. **Project Gutenberg API**
   - Fetch public-domain books by category
   - Extract metadata (title, author, genre)
   - Store in local database

2. **LibriVox API**
   - Get public-domain audiobooks
   - Extract track list and duration
   - Link to text version

3. **Devpost API**
   - Scrape Kiroween entries for inspiration
   - Category distribution analysis

### Prohibited Scraping
1. **Amazon/Barnes & Noble**
   - Copyrighted books
   - Terms of service violation

2. **Goodreads/StoryGraph**
   - User reviews and ratings
   - Copyrighted content

3. **Modern book sites**
   - Any site with copyrighted books
   - Sites that block scraping in robots.txt

---

## 9. Next Steps

1. **User decision:** Which public-domain books to start with?
2. **Tech stack:** Lock in frameworks that are MIT-compatible
3. **First commit:** Initialize repository with MIT license
4. **Legal verification:** Double-check copyright status of each book

---

*This document will be updated as we learn more about Kiroween rules and decide on the tech stack.*
