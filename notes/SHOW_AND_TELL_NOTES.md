# Mission 4 Show and Tell Presentation Notes
## Turners Insurance Recommendation System with Docker

**Time: 5 minutes | Format: Demo + Storytelling**

---

## 1. OPENING - The Challenge (30 seconds)

### What to Say:
> "For Mission 4, we were tasked with building an AI-powered insurance recommendation system for Turners Car Insurance. But here's the thing - we already had a working AI interview application from Mission 3. So the question became: How do we transform what we've built into something completely different, while keeping the good parts?"

### Key Points:
- Mission 3: AI Mock Interview app
- Mission 4: AI Insurance Consultant app
- **Challenge**: Evolve, don't rebuild from scratch

---

## 2. THE TRANSFORMATION - What Changed and Why (1 minute)

### What to Say:
> "Let me show you what we changed. We kept the foundation - the React frontend, Express backend, and Gemini AI integration - but transformed the purpose entirely."

### Side-by-Side Comparison:

| Mission 3: Interview App | Mission 4: Insurance App |
|-------------------------|-------------------------|
| Job title input | Removed (not needed) |
| 6 fixed questions | Dynamic discovery questions |
| "Tell me about yourself" | "May I ask you personal questions?" (opt-in) |
| Interview feedback | Insurance recommendations |
| Question counter (3 of 6) | Removed (dynamic flow) |
| Hard-coded flow | AI-driven conversation |

### What to Say:
> "The key difference? **Fixed vs Dynamic**. Mission 3 had a rigid 6-question structure. Mission 4 is conversational - Tina asks questions based on your answers, just like a real insurance consultant would."

### Technical Changes Made:
1. **Backend Persona**: Interviewer → Tina (insurance consultant)
2. **System Prompt**: Added 3 insurance products with business rules
3. **API Endpoints**: `/api/interview/*` → `/api/insurance/*`
4. **Completion Logic**: Question count → Recommendation detection
5. **Frontend Labels**: All interview terminology → insurance terminology

---

## 3. THE INTELLIGENCE - Business Rules & AI Safeguards (1 minute)

### What to Say:
> "Tina isn't just chatting randomly. She has business rules and safeguards built in."

### Business Rules:
```
1. MBI (Mechanical Breakdown Insurance)
   - NOT available for trucks and racing cars

2. Comprehensive Car Insurance
   - ONLY for vehicles less than 10 years old

3. Third Party Car Insurance
   - Available for all vehicles (most affordable)
```

### What to Say:
> "But here's a problem we discovered: What if someone keeps giving vague answers? Or tries to chat forever? We needed safeguards."

### Safeguards Implemented:
1. **System Prompt**: "Aim for 3-5 discovery questions maximum"
2. **Soft Reminder**: At 7 messages, encourage Tina to recommend
3. **Hard Limit**: At 10 messages, FORCE a recommendation

### What to Say:
> "This is defense in depth. Under normal conditions, Tina recommends after 3-5 questions. But we have safety nets to prevent infinite loops."

---

## 4. THE TECH STACK - Docker Containerisation (1.5 minutes)

### What to Say:
> "For the advanced challenge, we containerised the entire application with Docker Compose. Let me show you how it works from absolute scratch."

### Live Demo Script:

#### Step 1: Show the Structure
```bash
# Show project structure
ls -la

# Key files:
# - backend/Dockerfile (Node 18)
# - frontend/Dockerfile (Node 20 - required for Vite 7)
# - docker-compose.yml (orchestration)
```

**What to Say:**
> "We have two Dockerfiles - one for backend, one for frontend. The frontend needs Node 20 because Vite 7 requires it. Docker Compose orchestrates both."

#### Step 2: Show docker-compose.yml
```bash
cat docker-compose.yml
```

**What to Say:**
> "Notice the custom network called 'turners-network'. This allows the frontend and backend containers to communicate with each other. The backend exposes port 4000, frontend exposes 5173."

#### Step 3: Start from Scratch
```bash
# Stop any existing containers
docker-compose down

# Export API key (required)
export GEMINI_API_KEY="your_key_here"

# Build and start containers
docker-compose up --build
```

**What to Say:**
> "Notice I'm exporting the API key as an environment variable. This is important - we support two ways to run the app: locally with `npm start` using a .env file, or containerized with Docker using environment variables. This follows 12-Factor App principles where configuration is kept separate from code. The same Docker image can be deployed anywhere with different API keys."

> "Watch what happens: Docker downloads the Node images, installs dependencies, and starts both containers. You'll see the backend start on port 4000 and frontend on 5173."

#### Step 4: Verify Running Containers
```bash
# In a new terminal
docker-compose ps
```

**What to Say:**
> "Both containers are up. They're isolated but networked together. This makes the app portable - it runs identically on any machine with Docker."

**What to Say (if explaining environment variable flow):**
> "Let me explain how the API key flows into the container. It's NOT in the Dockerfile - that would bake the secret into the image. Instead, docker-compose.yml passes it at runtime.

**Visual Flow:**
```
1. Host Machine
   ↓ export GEMINI_API_KEY="..."

2. docker-compose.yml
   environment:
     - GEMINI_API_KEY=${GEMINI_API_KEY}  ← Reads from host
   ↓

3. Backend Container
   ↓ Receives as environment variable

4. server.js
   process.env.GEMINI_API_KEY  ← Backend code reads it
```

> "The flow is: I export GEMINI_API_KEY on my host machine → docker-compose.yml reads it with ${GEMINI_API_KEY} syntax → passes it to the backend container via the 'environment:' section → the backend code reads it with process.env.GEMINI_API_KEY.
>
> This means the Docker image contains no secrets. The same image can be deployed to dev, staging, or production with different API keys. Security and flexibility."

#### Step 5: Show the Application
```bash
# Open browser
open http://localhost:5173
```

**What to Say:**
> "And here's Tina, our AI insurance consultant, running entirely in Docker containers."

---

## 5. THE DEMO - Live Interaction (1 minute)

### What to Say:
> "Let me show you Tina in action with a realistic scenario."

### Demo Script:
1. **Enter name**: "Alex"
2. **Click**: "Start Consultation"
3. **Tina asks**: Opt-in question
4. **You respond**: "Yes"
5. **Tina asks**: "What vehicle do you drive?"
6. **You respond**: "I have a 2015 Toyota Camry"
7. **Tina asks**: Follow-up about coverage needs
8. **You respond**: "I want full coverage"
9. **Tina recommends**: Comprehensive Car Insurance

### What to Say:
> "Notice how Tina:
> 1. Asked about my vehicle first
> 2. Discovered it's a 2015 (9 years old - within the 10-year limit)
> 3. Understood I wanted full coverage
> 4. Recommended Comprehensive with clear reasoning"

### Show the Backend Logs:
```bash
# In terminal running docker-compose
# Point to the logs showing:
[Session xyz] Message count: 1
[Session xyz] Message count: 2
[Session xyz] Message count: 3
```

**What to Say:**
> "And in the backend logs, you can see our safeguards tracking message count. This prevents infinite conversations."

---

## 6. CLOSING - The Impact (30 seconds)

### What to Say:
> "So what did we accomplish?
>
> **For Turners**: An AI consultant that can handle thousands of customers simultaneously, making smart recommendations based on real business rules.
>
> **For the Team**: We learned how to transform existing code, implement business logic in AI prompts, and containerise applications for production deployment.
>
> **For Me**: This taught me that good code is code that evolves. We didn't throw away Mission 3 - we built on it. That's how real software development works."

---

## BACKUP SLIDES - If You Have Extra Time

### Edge Case Testing - Token Limit Discovery
> "During testing, we discovered an edge case: when the hard limit forced a comprehensive recommendation at 10 messages, responses were getting truncated mid-sentence. The issue was the maxOutputTokens limit - 800 tokens wasn't enough for detailed multi-product recommendations. We increased it to 1200 tokens. This kind of boundary condition testing is what separates demos from production-ready software."

### Retry Logic with Exponential Backoff
> "We also built in resilience. If the Gemini API is overloaded, we retry with exponential backoff: 2 seconds, 4 seconds, 8 seconds. This handles transient failures gracefully."

### Why Docker?
> "Docker solves the 'it works on my machine' problem. My teammate can run `docker-compose up` and get exactly the same environment. No dependency conflicts, no setup headaches."

---

## TECHNICAL TALKING POINTS

### If Asked About Challenges:
- **Node Version Conflicts**: Frontend needed Node 20 for Vite 7, backend runs on Node 18
- **Environment Variables**: Had to use `export GEMINI_API_KEY` instead of baking secrets into images
- **.dockerignore**: Preventing .env from being copied maintains security best practices

### If Asked About Environment Variables / Configuration:
**Q: "Why do you have both backend/.env and exported environment variables?"**

**A:** "That's actually intentional - we're supporting two deployment methods:

**Method 1 - Local Development:**
- Developers run `npm start` in the backend folder
- Uses `backend/.env` for convenience
- Fast iteration, no Docker overhead

**Method 2 - Containerized/Production:**
- Run `docker-compose up` with environment variables
- Follows 12-Factor App principles (config separate from code)
- Environment variables don't get baked into Docker images
- Same image can be deployed to dev, staging, production with different keys

This demonstrates production-ready thinking. Many real-world applications support both approaches - `.env` files for developer convenience, environment variables for deployment flexibility and security. The same codebase works in multiple environments without code changes."

**Key Point:** This is a strength, not redundancy. It shows you understand that applications need to run in different contexts.

### If Asked About Improvements:
- Could add a database for session persistence (currently in-memory)
- Could implement authentication for real customer use
- Could add analytics to track which products are recommended most
- Could expand to more insurance types (home, life, etc.)

### If Asked About AI Prompt Engineering:
- The system prompt is 124 lines - very detailed
- Includes product descriptions, business rules, and conversation flow
- We learned that being specific with AI prevents unexpected behaviour
- The "RECOMMENDATION:" marker is a simple but effective completion signal

### If Asked About Testing / Edge Cases:
**Q: "Did you encounter any unexpected issues during development?"**

**A:** "Yes! We discovered an important edge case during testing. When the hard limit triggered at 10 messages and forced Tina to give a comprehensive recommendation, the response was getting truncated mid-sentence.

The issue was the `maxOutputTokens` limit in the Gemini API configuration. We had it set to 800 tokens, which was fine for normal 3-5 question flows, but when forced to give a detailed recommendation covering multiple insurance products with full reasoning, it exceeded the limit.

We increased it from 800 to 1200 tokens to ensure even the longest forced recommendations are complete. This demonstrates the importance of edge case testing - the difference between a working demo and production-ready software is testing the boundary conditions."

**Why this matters:** Shows thoroughness, problem-solving, and understanding that AI responses have token limits that need to be configured appropriately for your use case.

---

## DEMO CHECKLIST (Do Before Presenting)

- [ ] Docker Desktop is running
- [ ] Containers are stopped: `docker-compose down`
- [ ] GEMINI_API_KEY is exported in terminal
- [ ] Browser is open to http://localhost:5173
- [ ] Terminal window is visible for logs
- [ ] Presentation timer is set to 5 minutes
- [ ] Backup plan if internet/Docker fails: Screenshots ready

---

## TIME BREAKDOWN

| Section | Time | Purpose |
|---------|------|---------|
| Opening | 30s | Hook the audience |
| Transformation | 1min | Show technical evolution |
| Business Rules | 1min | Demonstrate AI intelligence |
| Docker Demo | 1.5min | Live technical demonstration |
| Application Demo | 1min | Show end result |
| Closing | 30s | Impact and learnings |
| **TOTAL** | **5min** | |

---

## STORYTELLING ELEMENTS

### The Hero's Journey Structure:
1. **Ordinary World**: Mission 3 interview app working
2. **Call to Adventure**: Mission 4 requirements - build insurance app
3. **Refusal of the Call**: Could rebuild from scratch (tempting but wasteful)
4. **Meeting the Mentor**: Realising we can transform existing code
5. **Crossing the Threshold**: Starting the transformation
6. **Tests & Challenges**: Node versions, infinite loops, business rules
7. **The Reward**: Working containerised insurance app
8. **The Return**: Presenting to the team with new knowledge

### Emotional Arc:
- **Start**: Excitement about new challenge
- **Middle**: Problem-solving (technical challenges)
- **End**: Pride in the result and learning

---

## Q&A PREPARATION

**Likely Questions:**

**Q: Why use Docker instead of just running npm start?**
A: Portability. Anyone can run `docker-compose up` without installing Node, configuring environments, or dealing with version conflicts. It's production-ready.

**Q: How does Tina know which insurance to recommend?**
A: The system prompt includes product descriptions and business rules. Gemini AI analyses the conversation and applies those rules to make recommendations.

**Q: What if the API key isn't set?**
A: The app will error immediately with "GEMINI_API_KEY not configured". We validate this at startup for fail-fast behaviour.

**Q: Can Tina recommend multiple products?**
A: Yes! The prompt says "recommend one or more suitable products". Tina can suggest combinations.

**Q: How do you prevent Tina from hallucinating fake insurance products?**
A: The system prompt explicitly lists the 3 available products. We instruct Tina to ONLY recommend from this list.

---

## SUCCESS METRICS

By the end of this presentation, the audience should:
- ✅ Understand how we evolved Mission 3 into Mission 4
- ✅ See Docker Compose in action
- ✅ Appreciate the business logic implementation
- ✅ Understand the safeguards against infinite conversations
- ✅ Be impressed by the live demo

---

## FINAL TIPS

1. **Practice the demo** - Run through it 3 times before presenting
2. **Time yourself** - Use a timer, stay under 5 minutes
3. **Have fun** - Show enthusiasm about what you built
4. **Be honest** - If something breaks, explain what should happen
5. **Focus on learning** - The story is about growth, not perfection

**Remember**: You're not just showing code. You're telling the story of how you solved a real business problem using AI, Docker, and smart architecture decisions.

Good luck! 🎯
