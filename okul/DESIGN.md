# Denk · Design

World: **Ahşap oyuncak** (painted wooden learning blocks on a classroom shelf). Chosen 19 Dec 2026 via impeccable direction round (seed: assigned index 5, roll key 685772db…), user steer: "daha animasyonlu, basit ve sade". Replaces the earlier purple and "kareli defter" looks.

## Thesis
Each section is a block a child can pick up; the next task is the biggest block. Refuses the white-card edtech dashboard.

## Palette (light; dark and high-contrast keep their own tokens)
- Beech ground `#f2eadc`, block surface `#fbf7ef`, ink `#2a2118`, muted `#6b5d4f`.
- Paints: red `#c4473d`, blue `#2f62b0`, green `#2d6a56`, yellow `#f0be45`, walnut `#8a6234`. White text on paints ≥ 4.8:1; ink on yellow 9.2:1.
- Section paints: Ödevlerim red, Soru çöz blue, Deney yap green, Diğer walnut. Help = yellow.

## Material & depth
Matte blocks, radius 18–32 px, neutral soft shadows: `--rest`, `--lift`, `--press` (css/dil.css). Elevation is the only rank: the selected block rises. No hard offset shadows, no gradients, no one-sided bars.

## Type
Lexend (local). Display 700, tracking −0.03em; body 1.0625 rem for students.

## Motion (`--ease: cubic-bezier(.16,1,.3,1)`)
- Focal: on the student home, the next-task block settles and three toy blocks (square, circle, triangle) drop into its corner; finished homework drops onto the shelf one block at a time.
- Continuity: section content rises 8 px in 320 ms; a new question slides in from the right (340 ms).
- Feedback: press = block sinks 2 px; chosen answer turns blue and lifts; result icon pops.
- Reduced motion and `html.calm`: single still frame, colour changes kept.

## Files
`public/css/dil.css` (tokens, buttons, login), `public/css/cocuk.css` (student), `public/img/logo.svg` (three blocks). Decision sketches: `.impeccable/mocks/decision/`.

## Canlı katman (19 Dec 2026, 5th pass)
User asked for "göze hitap eden, bol animasyonlu, profesyonel". Added Higgsfield art (Nano Banana 2 + background remover, ~6 credits): mascot "Denk" (wooden peg doll, 3 poses: merhaba / düşünüyor / sevinç) and 4 wooden objects on the section blocks (book+pencil, puzzle, Earth–Moon, telescope). Files in `public/img/denk-*.webp`, `public/img/nesne-*.webp`; all decorative (`alt=""`).
Motion: objects pop out of their blocks and the active one floats; mascot pops in and sways slowly; correct answer = mascot jumps + 10 painted blocks burst. Springy overshoot easing is deliberate here (toy world, user brief); impeccable flags it as `bounce-easing`. Reduced motion and `html.calm` stop all of it.
Backup of the previous (plain wooden) state: `/home/user/esit-sinif-app-yedek-ahsap-2026-12-19` (no data/, no node_modules).
