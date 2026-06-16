# Improve Homepage UI with Framer Motion Animations

Add polished fade-in, slide-up, and stagger animations to the BeliBiji homepage using **Framer Motion**. This will make the page feel alive and premium on load and scroll.

## User Review Required

> [!IMPORTANT]
> **Library choice**: I'm recommending **Framer Motion only** (no shadcn/Aceternity) for this task. Here's why:
> - **shadcn/ui** requires a full setup (`components.json`, Radix primitives, `cn()` utility, etc.) that would conflict with the existing Tailwind v4 + CSS module architecture throughout the app. Retrofitting it across the entire project is a large effort.
> - **Aceternity UI** components are essentially copy-paste snippets that depend on Framer Motion under the hood anyway.
> - **Framer Motion** is a single `npm install` with zero config, works perfectly with the existing setup, and gives us all the animations we need.

> [!WARNING]
> This plan focuses on the **homepage** (`app/page.tsx`) only. If you want animations on other pages (marketplace, campaign, profile, etc.) we can do that as a follow-up.

## Proposed Changes

### Dependency

#### Install Framer Motion
```bash
npm install framer-motion
```

---

### Homepage Animations (`app/page.tsx`)

#### [MODIFY] [page.tsx](file:///c:/BeliBiji/BeliBIji/belibiji-app/app/page.tsx)

Add the following animations to each section:

| Section | Animation | Details |
|---------|-----------|---------|
| **Hero** (BeliBiji title + slogan) | Fade-in + scale up | Title fades in first, slogan follows 0.2s later |
| **Benih Populer** | Fade-up on scroll | Cards stagger in one by one (0.1s delay each) |
| **Kampanye Aktif** | Fade-up on scroll | Cards stagger in (0.15s delay each) |
| **Misi Kami (SDG 2.5)** | Slide-in from sides | SDG badge from left, text content from right |
| **Mengapa Memilih BeliBiji?** | Fade-up on scroll | Feature cards stagger in (0.1s delay each) |
| **Jelajahi Benih** | Fade-up on scroll | Layout animation on category tab switch |
| **Cara Kerja** | Fade-up on scroll | Steps stagger in sequentially (0.15s delay) |

**Implementation approach:**
1. Import `motion` and `useInView` from `framer-motion`
2. Create a reusable `FadeIn` wrapper component inside the file for cleaner code
3. Wrap each section's content with appropriate `motion.div` elements
4. Use `whileInView` with `viewport={{ once: true }}` so animations only play once (not on every scroll pass)
5. Add `AnimatePresence` + `layout` for the category tab switching in the seed browser section

---

### Reusable Animation Component

#### [NEW] [FadeIn.tsx](file:///c:/BeliBiji/BeliBIji/belibiji-app/app/components/FadeIn.tsx)

A small reusable wrapper:
```tsx
"use client";
import { motion } from "framer-motion";

// Wraps children with fade-up-on-scroll animation
// direction: "up" | "down" | "left" | "right"
// delay: stagger delay in seconds
```

This keeps the main `page.tsx` clean — instead of writing `motion.div` everywhere, sections just wrap with `<FadeIn>`.

## Verification Plan

### Manual Verification
- Open `http://localhost:3000` and verify:
  - Hero title + slogan fade in on page load
  - Each section animates in as you scroll down
  - Category tab switching has smooth layout animation
  - No janky layout shifts or CLS issues
  - Dark mode still works correctly
  - Mobile responsiveness is preserved
