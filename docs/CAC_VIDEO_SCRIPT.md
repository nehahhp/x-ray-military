# Congressional App Challenge — 3-Minute Video Script
## Life Path Financial X-Ray

**Total runtime target: ~3:00**

---

### OPENING — Story & Problem (0:00 – 0:35)

**[Screen: App homepage, hero stats visible]**

> Hi, I'm [Name], and I built **Life Path Financial X-Ray** for the Congressional App Challenge.
>
> Military pay can feel steady — but that doesn't mean the future is simple. One car payment, a PCS move, a spouse leaving work, or retiring at 20 years all change what your family can afford decades later.
>
> Most budget apps show this month. Most retirement calculators skip the messy middle — marriage, kids, emergencies, and military retirement. I wanted one tool that connects those choices across an entire life.

---

### DEMO — How It Works (0:35 – 2:00)

**[Screen: Setup panel — enlisted career, income $2,400, expenses $1,000]**

> Let's start as an enlisted service member at age 18. Income is about twenty-four hundred a month; base living expenses are about a thousand.
>
> Notice the **cashflow breakdown** — net cash isn't fourteen hundred because five percent TSP is deducted visibly. Nothing hidden: income minus TSP minus expenses equals net cash.

**[Screen: Drag college or car onto timeline; cost modal]**

> Life choices work like real decisions. Drag an event — a car, a house, marriage — onto the timeline and pick a cost. Marriage can include spouse income; divorce or loss of spouse removes it.

**[Screen: Spouse events palette; timeline updating]**

> Spouse work is flexible: start work, pause after a child, return later, or stop entirely. The graph updates household income and expenses together.

**[Screen: Challenge mode card — e.g., medical emergency]**

> **Challenge mode** presents realistic scenarios — housing shocks, childcare, deployment stress — and you choose how to respond. The app shows the long-term impact, not just this month.

**[Screen: Timeline through age 38–67; pension, civilian job, Social Security]**

> The model runs to **age 80**. After 20 years of service, military pension starts — enlisted at 38, officer at 42 by default. You can add civilian work, Social Security around 67, and Medicare premiums around 65.

**[Screen: Monte Carlo panel — conservative / expected / optimistic]**

> Instead of one fake-precise net worth number, **Monte Carlo simulation** runs five hundred paths with market volatility and shows a range — conservative, expected, and optimistic — by age 80.

**[Screen: Financial X-Ray + risk score]**

> The **Financial X-Ray** summarizes pressure points, first warning age, and actionable recommendations — so users see *why* a path is risky and what to try next.

---

### TECHNICAL — How I Built It (2:00 – 3:00)

**[Screen: Brief code editor — file tree: financialModel.ts, monteCarlo.ts, components]**

> Technically, this is a **React and TypeScript** app built with Vite and Tailwind — deployed as a static frontend, no login required.
>
> All financial logic lives in pure functions in **`financialModel.ts`**: age-based income, pension after 20 years of service, spouse income events, TSP deductions, Medicare costs, and net worth with investment growth.
>
> **`monteCarlo.ts`** runs five hundred simulations with about eight percent average return and fifteen percent volatility to produce percentile outcomes.
>
> **Risk scoring** and **recommendations** use transparent rules — not black-box AI — so educators and counselors can explain every result.
>
> Scenarios save in **localStorage**; users can compare two paths side by side. The chart uses Recharts; drag-and-drop life events update the model in real time.
>
> I wrote the architecture to be production-minded: centralized constants, typed scenarios, small components, and responsive layout with sticky desktop navigation and mobile top tabs.
>
> This app is original work designed to help young service members and military families **think ahead** — because predictable pay doesn't remove hard choices. It just gives you a clearer runway to plan them.
>
> Thank you.

---

### B-ROLL / SHOT CHECKLIST

- [ ] Cashflow breakdown showing TSP deduction (2400 → 1280 explained)
- [ ] Drag-and-drop animation helper
- [ ] Challenge mode selection
- [ ] Full-life view to age 80
- [ ] Monte Carlo three-column range
- [ ] Scenario save + compare
- [ ] Mobile responsive layout (optional 5 sec)
