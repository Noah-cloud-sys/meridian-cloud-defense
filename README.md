# Meridian Cloud Defense

Multi-page static website for **Meridian Cloud Defense** — Co-Managed Microsoft 365 & Google Workspace Security & Cyber-Insurance Readiness.

## Structure
- `index.html` — Home page with interactive 3D hero & overview cards
- `microsoft-365.html` — Microsoft 365 & Entra ID security, 30-day phased onboarding, and interactive 3D ITDR + HITL flow
- `google-workspace.html` — Google Workspace security, Gmail/Drive/OAuth hardening, and interactive 3D Workspace view
- `readiness.html` — Interactive Cyber-Insurance Readiness & Tier Calculator (`?platform=m365|gws`)
- `pricing.html` — Unified flat-rate pricing (`Microsoft 365` | `Google Workspace` | `Compare Side-by-Side`, `?platform=m365|gws|compare`)
- `faq.html` — FAQ accordion & onboarding details
- `assets/tailwind-config.js` — Shared Tailwind theme configuration
- `assets/hero-3d.js` — Interactive Canvas 3D engine (zero external 3D libs)
- `assets/site.js` — Shared mobile nav, footer year, Lucide icons, and Formspree consultation modal

## Hosting
Deployed as a static site via GitHub Pages from the `main` branch root.
