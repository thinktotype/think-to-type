# Think to Type — Visual Design System (`v2.1`)

## 1. Aesthetic Direction: Tactile Keycap Studio

Think to Type should feel like a precision mechanical desk instrument — warm ceramic keycaps on dark anodized slate, high legibility for focused typing, and zero neon-cyber clichés.

### Anti-Slop Principles
- **No generic neon-on-black templates:** Replace `#12110E` + glowing `#D8FF3E` + `40px` cyber grids + dark stock photos.
- **Tonal elevation over nested boxes:** Use calm surface layering (`--bg` -> `--bg-2` -> `--surf` -> `--surf-2`) and generous spacing instead of putting bordered icon boxes inside bordered cards.
- **Consistent tactile geometry:** Sculpted `rounded-xl` / `rounded-2xl` panels and physical keycap relief (`border-b-[3px]`) across every route.
- **Human copy:** Clear, grounded language (`Practice`, `Lessons`, `Leaderboard`, `Profile`, `Your Progress`) instead of `"SYSTEM ARCHITECTURE"`, `"Operative"`, or `"PROPRIETARY ENGINE"`.

---

## 2. Color Tokens

| Role | Token | Hex / Value | Usage |
|---|---|---|---|
| Canvas | `--bg` | `#0E0F12` | Primary dark anodized slate background |
| Elevated Band | `--bg-2` | `#14161B` | Alternating sections, footer, cards |
| Tactile Surface | `--surf` | `#1A1D24` | Interactive cards, keycap resting face, inputs |
| Active Surface | `--surf-2` | `#232730` | Hover state, secondary buttons, depressed keys |
| Accent Signal | `--sig` | `#F26430` | Tactile vermilion-orange accent keycap (CTAs, active cursor, active chart curve, F/J locator accent) |
| Signal Foreground | `--sig-fg` | `#0E0F12` / `#FFFFFF` | High-contrast ink on accent buttons |
| Precision Telemetry | `--water` | `#4ECDC4` | Muted teal for live accuracy/secondary indicators |
| Ink Primary | `--text` | `#F2EFE9` | Warm ceramic off-white text |
| Ink Muted | `--muted` | `#9196A1` | Metadata, labels, inactive upcoming text |
| Hairline Border | `--line` | `rgba(242, 239, 233, 0.09)` | Subtle crisp separators |
| Verified / Safe | `--safe` | `#4ADE80` | Verified scores & completed drills |
| Warning | `--warn` | `#FBBF24` | Notices & preview state |
| Error | `--crit` | `#F87171` | Mistyped characters & alerts |

---

## 3. Typography

- **Display & Body:** `Space Grotesk` (`@fontsource/space-grotesk`, normal/medium/semibold) — tight headlines (`tracking-tight`), natural mixed-case descriptions instead of all-caps walls everywhere.
- **Mono Telemetry & Typing Stream:** `IBM Plex Mono` (`@fontsource/ibm-plex-mono`) — fixed-pitch typing prompts, live WPM/accuracy readouts, keycap legends.

---

## 4. Hero & Core Surfaces

- **Hero Showcase:** Asymmetric split layout pairing clear headline typography with a **live interactive mechanical keyboard animation** (`HeroKeyboardStage`) that cycles realistic typing phrases in real time while allowing instant keyboard or pointer take-over.
- **Practice & Lesson Surfaces:** Wide, breathable keystroke stage with clean tabular HUD (`WPM`, `Accuracy`, `Time`), responsive wrap controls, and sculpted keycaps highlighting `F` and `J` tactile bumps.
