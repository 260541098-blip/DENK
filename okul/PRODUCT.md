# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- Primary: students aged 6–14 (ilkokul and ortaokul) using a tablet in the classroom on the school network. Their job: see what the teacher sent, do homework, practise questions with hints, run 3D experiments, ask the teacher for help. Includes blind students (screen reader or the built-in "Sesli rehber") and deaf students (captions, transcripts, visual alerts). (Confirmed by user, 19 Dec 2026.)
- Secondary: the teacher on a computer (class list, assignments, reports, support suggestions) and parents (child's homework and teacher notes).
- Evaluators: BİLTAG Hackathon 2026 jury, shown on a laptop + projector. (Confirmed.)

## Product Purpose
Denk ("Eşit Sınıf") gives every child in one classroom the same lesson in the form they can use: read aloud, captioned, larger, simpler. Success: a student who cannot see or hear completes the same homework as classmates without help from another person.

## Positioning
Accessibility is the default path, not a settings page: the guide, captions and visual alerts are offered on the first screen, and teacher-approved "Sana özel destek" adapts follow-up work per student without grading or ranking.

## Operating Context
Works offline on the school network (service worker, local three.js, local TTS). Classroom tablets and a projector. Teacher opens/closes the class; announcements and help requests flow live.

## Capabilities and Constraints
- Node 22 single server (`server.js`), static `public/` ES modules; `/ders/` is a separate app.
- Student sections: Ödevlerim, Soru çöz (MEB question bank + 3-step hints), Deney yap (2D + 3D labs), Diğer (Çalışma planım, Keşfet). Animated lessons (anlatım) inside videos.
- Must keep every element id and JS behavior; tests: `npm run build`, `npm test`, `npm run dom`, `npm run visual`.
- Preferences: `html.dark`, `html.hc`, `html.calm`, `html.big`, `prefers-reduced-motion`. No ranking or comparison between students.
- Never touch real `data/`; test with a copy.

## Brand Commitments
- Name: Denk. Language: Turkish, plain, short sentences, addressed to the child as "sen".
- Typeface Lexend (local files) for readability.
- Existing illustrated portraits (`/ders/people.svg`) and classroom illustration (`img/sinif-*.webp`, AI-generated, credited).

## Evidence on Hand
Demo accounts and fictional class data only (all names fictional). No real usage numbers, testimonials or school partnerships: do not invent them.

## Product Principles
1. One screen, one clear next step for the child.
2. Every visual cue has a text and sound equivalent.
3. Help is always one tap away and never punished.
4. Show the child's own progress, never others'.

## Accessibility & Inclusion
WCAG 2.2 AA minimum; touch targets ≥ 44 px (≥ 60 px for primary student actions); motion off under reduced motion and "calm"; high-contrast mode owns its own colours.
