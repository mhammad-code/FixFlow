# FixFlow UI redesign

Each checkbox records implementation and basic checks. Visual approval is recorded separately before the next phase begins. Functional release checks remain in [PROJECT_ROADMAP.md](PROJECT_ROADMAP.md).

**Current review** — UI-01 through UI-15 have owner approval. Final QA is tracked separately in [HANDOVER.md](HANDOVER.md).

FF-402 verified homepage order, navigation, theme persistence and horizontal fit at 1440, 768, 390 and 360 px. See [browser QA results](PROGRESS.md#ff-402-browser-qa).

- [x] UI-01 — Global Design System
- [x] UI-02 — Navbar and Mobile Navigation
- [x] UI-03 — Hero Section and Marquee *(marquee removed 24 Dec 2026)*
- [x] UI-04 — Popular Services
- [x] UI-05 — Featured Professionals
- [x] UI-06 — How It Works
- [x] UI-07 — Become a Professional
- [x] UI-08 — Footer
- [x] UI-09 — Login and Registration Pages
- [x] UI-10 — Service Directory and Worker Profiles
- [x] UI-11 — Booking Pages
- [x] UI-12 — Customer Dashboard
- [x] UI-13 — Worker Dashboard
- [x] UI-14 — Admin Dashboard
- [x] UI-15 — Remaining Pages and Visual Consistency

## UI-15 previews

Navigation fix under UI-15: selecting a featured worker opens the profile at the top on desktop and mobile. See [verification](PROGRESS.md).

| Page | Theme | Desktop | Mobile |
| --- | --- | --- | --- |
| Account Profile (Worker) | Dark | [1440 px](docs/screenshots/ui15-profile-dark-1440.png) | — |
| Account Profile (Worker) | Warm Cream | [1440 px](docs/screenshots/ui15-profile-cream-1440.png) | [390 px](docs/screenshots/ui15-profile-cream-390.png) |
| 404 Not Found | Dark | [1440 px](docs/screenshots/ui15-404-dark-1440.png) | [390 px](docs/screenshots/ui15-404-dark-390.png) |
| 404 Not Found | Warm Cream | [1440 px](docs/screenshots/ui15-404-cream-1440.png) | — |

### Worker profile required fields

The form lists missing fields and focuses the first one when a worker tries to save or resubmit. These previews use fixture data.

| Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Dark | [1440 px](docs/screenshots/worker-required-dark-1440.png) | [768 px](docs/screenshots/worker-required-dark-768.png) | [390 px](docs/screenshots/worker-required-dark-390.png) |
| Warm Cream | [1440 px](docs/screenshots/worker-required-cream-1440.png) | [768 px](docs/screenshots/worker-required-cream-768.png) | [390 px](docs/screenshots/worker-required-cream-390.png) |

### Worker profile photo upload

The upload is required before saving work details, resubmitting or receiving approval. These previews use fixture data.

| Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Dark | [1440 px](docs/screenshots/worker-photo-dark-1440.png) | [768 px](docs/screenshots/worker-photo-dark-768.png) | [390 px](docs/screenshots/worker-photo-dark-390.png) |
| Warm Cream | [1440 px](docs/screenshots/worker-photo-cream-1440.png) | [768 px](docs/screenshots/worker-photo-cream-768.png) | [390 px](docs/screenshots/worker-photo-cream-390.png) |

### Modern home photo previews

| Section | Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- | --- |
| hero | dark | [1440 px](docs/screenshots/ui15-modern-hero-dark-1440.png) | [768 px](docs/screenshots/ui15-modern-hero-dark-768.png) | [390 px](docs/screenshots/ui15-modern-hero-dark-390.png) |
| hero | cream | [1440 px](docs/screenshots/ui15-modern-hero-cream-1440.png) | [768 px](docs/screenshots/ui15-modern-hero-cream-768.png) | [390 px](docs/screenshots/ui15-modern-hero-cream-390.png) |
| footer | dark | [1440 px](docs/screenshots/ui15-modern-footer-dark-1440.png) | [768 px](docs/screenshots/ui15-modern-footer-dark-768.png) | [390 px](docs/screenshots/ui15-modern-footer-dark-390.png) |
| footer | cream | [1440 px](docs/screenshots/ui15-modern-footer-cream-1440.png) | [768 px](docs/screenshots/ui15-modern-footer-cream-768.png) | [390 px](docs/screenshots/ui15-modern-footer-cream-390.png) |

### Earlier UI-15 footer refinement previews

| Footer | Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- | --- |
| public | dark | [1440 px](docs/screenshots/ui15-footer-public-dark-1440.png) | [768 px](docs/screenshots/ui15-footer-public-dark-768.png) | [390 px](docs/screenshots/ui15-footer-public-dark-390.png) |
| public | cream | [1440 px](docs/screenshots/ui15-footer-public-cream-1440.png) | [768 px](docs/screenshots/ui15-footer-public-cream-768.png) | [390 px](docs/screenshots/ui15-footer-public-cream-390.png) |
| worker | dark | [1440 px](docs/screenshots/ui15-footer-worker-dark-1440.png) | [768 px](docs/screenshots/ui15-footer-worker-dark-768.png) | [390 px](docs/screenshots/ui15-footer-worker-dark-390.png) |
| worker | cream | [1440 px](docs/screenshots/ui15-footer-worker-cream-1440.png) | [768 px](docs/screenshots/ui15-footer-worker-cream-768.png) | [390 px](docs/screenshots/ui15-footer-worker-cream-390.png) |
| admin | dark | [1440 px](docs/screenshots/ui15-footer-admin-dark-1440.png) | [768 px](docs/screenshots/ui15-footer-admin-dark-768.png) | [390 px](docs/screenshots/ui15-footer-admin-dark-390.png) |
| admin | cream | [1440 px](docs/screenshots/ui15-footer-admin-cream-1440.png) | [768 px](docs/screenshots/ui15-footer-admin-cream-768.png) | [390 px](docs/screenshots/ui15-footer-admin-cream-390.png) |

Staff previews use local browser fixtures. The public photo footer uses the local demo and shows the soft bottom gradient behind the wordmark.

## UI-14 previews

| Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Dark | [1440 px](docs/screenshots/ui14-admin-dark-1440.png) | [768 px](docs/screenshots/ui14-admin-dark-768.png) | [390 px](docs/screenshots/ui14-admin-dark-390.png) |
| Warm Cream | [1440 px](docs/screenshots/ui14-admin-cream-1440.png) | [768 px](docs/screenshots/ui14-admin-cream-768.png) | [390 px](docs/screenshots/ui14-admin-cream-390.png) |

## UI-13 previews

| Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Dark | [1440 px](docs/screenshots/ui13-worker-dark-1440.png) | [768 px](docs/screenshots/ui13-worker-dark-768.png) | [390 px](docs/screenshots/ui13-worker-dark-390.png) |
| Warm Cream | [1440 px](docs/screenshots/ui13-worker-cream-1440.png) | [768 px](docs/screenshots/ui13-worker-cream-768.png) | [390 px](docs/screenshots/ui13-worker-cream-390.png) |

## UI-12 previews

| Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Dark | [1440 px](docs/screenshots/ui12-customer-dark-1440.png) | [768 px](docs/screenshots/ui12-customer-dark-768.png) | [390 px](docs/screenshots/ui12-customer-dark-390.png) |
| Warm Cream | [1440 px](docs/screenshots/ui12-customer-cream-1440.png) | [768 px](docs/screenshots/ui12-customer-cream-768.png) | [390 px](docs/screenshots/ui12-customer-cream-390.png) |

## UI-11 previews

Focused new-booking form previews use browser fixtures. The form shows the selected worker, fee, date, time, address, issue and confirm action, with a visible back pill above the form.

| Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Dark | [1440 px](docs/screenshots/book-service-focused-dark-1440.png) | [768 px](docs/screenshots/book-service-focused-dark-768.png) | [390 px](docs/screenshots/book-service-focused-dark-390.png) |
| Warm Cream | [1440 px](docs/screenshots/book-service-focused-cream-1440.png) | [768 px](docs/screenshots/book-service-focused-cream-768.png) | [390 px](docs/screenshots/book-service-focused-cream-390.png) |

| Page | Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- | --- |
| Book Service | Dark | [1440 px](docs/screenshots/ui11-book-dark-1440.png) | [768 px](docs/screenshots/ui11-book-dark-768.png) | [390 px](docs/screenshots/ui11-book-dark-390.png) |
| Book Service | Warm Cream | [1440 px](docs/screenshots/ui11-book-cream-1440.png) | [768 px](docs/screenshots/ui11-book-cream-768.png) | [390 px](docs/screenshots/ui11-book-cream-390.png) |
| Booking Details | Dark | [1440 px](docs/screenshots/ui11-details-dark-1440.png) | [768 px](docs/screenshots/ui11-details-dark-768.png) | [390 px](docs/screenshots/ui11-details-dark-390.png) |
| Booking Details | Warm Cream | [1440 px](docs/screenshots/ui11-details-cream-1440.png) | [768 px](docs/screenshots/ui11-details-cream-768.png) | [390 px](docs/screenshots/ui11-details-cream-390.png) |

## UI-10 previews

| Page | Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- | --- |
| Services Directory | Dark | [1440 px](docs/screenshots/ui10-services-dark-1440.png) | [768 px](docs/screenshots/ui10-services-dark-768.png) | [390 px](docs/screenshots/ui10-services-dark-390.png) |
| Services Directory | Warm Cream | [1440 px](docs/screenshots/ui10-services-cream-1440.png) | [768 px](docs/screenshots/ui10-services-cream-768.png) | [390 px](docs/screenshots/ui10-services-cream-390.png) |
| Worker Profile | Dark | [1440 px](docs/screenshots/ui10-profile-dark-1440.png) | [768 px](docs/screenshots/ui10-profile-dark-768.png) | [390 px](docs/screenshots/ui10-profile-dark-390.png) |
| Worker Profile | Warm Cream | [1440 px](docs/screenshots/ui10-profile-cream-1440.png) | [768 px](docs/screenshots/ui10-profile-cream-768.png) | [390 px](docs/screenshots/ui10-profile-cream-390.png) |

Updated Hero (marquee and CTA arrow box removed): [Dark 1440 px](docs/screenshots/ui03-cta-noarrow-dark-1440.png) | [Warm Cream 1440 px](docs/screenshots/ui03-cta-noarrow-cream-1440.png) | [Dark 390 px](docs/screenshots/ui03-cta-noarrow-dark-390.png) | [Warm Cream 390 px](docs/screenshots/ui03-cta-noarrow-cream-390.png)

## UI-09 previews

These captures predate the [compact auth and footer follow-up](PROGRESS.md#auth-spacing-and-footer-reveal).

| Page | Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- | --- |
| Login | Dark | [1440 px](docs/screenshots/ui09-login-dark-1440.png) | [768 px](docs/screenshots/ui09-login-dark-768.png) | [390 px](docs/screenshots/ui09-login-dark-390.png) |
| Login | Warm Cream | [1440 px](docs/screenshots/ui09-login-cream-1440.png) | [768 px](docs/screenshots/ui09-login-cream-768.png) | [390 px](docs/screenshots/ui09-login-cream-390.png) |
| Register (`?role=worker`) | Dark | [1440 px](docs/screenshots/ui09-register-dark-1440.png) | [768 px](docs/screenshots/ui09-register-dark-768.png) | [390 px](docs/screenshots/ui09-register-dark-390.png) |
| Register (`?role=worker`) | Warm Cream | [1440 px](docs/screenshots/ui09-register-cream-1440.png) | [768 px](docs/screenshots/ui09-register-cream-768.png) | [390 px](docs/screenshots/ui09-register-cream-390.png) |

Updated login orange backdrop: [Dark 1440 px](docs/screenshots/ui09-login-orange-dark-1440.png) | [Cream 1440 px](docs/screenshots/ui09-login-orange-cream-1440.png)

## UI-07 previews

| Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Dark | [1440 px](docs/screenshots/ui07-dark-1440.png) | [768 px](docs/screenshots/ui07-dark-768.png) | [390 px](docs/screenshots/ui07-dark-390.png) |
| Warm Cream | [1440 px](docs/screenshots/ui07-cream-1440.png) | [768 px](docs/screenshots/ui07-cream-768.png) | [390 px](docs/screenshots/ui07-cream-390.png) |

## UI-08 previews

| Theme | Desktop | Tablet | Mobile | Narrow |
| --- | --- | --- | --- | --- |
| Dark | [1440 px](docs/screenshots/ui08-dark-1440.png) | [768 px](docs/screenshots/ui08-dark-768-footer.png) | [390 px](docs/screenshots/ui08-dark-390-footer.png) | [360 px](docs/screenshots/ui08-dark-360-footer.png) |
| Warm Cream | [1440 px](docs/screenshots/ui08-cream-1440.png) | [768 px](docs/screenshots/ui08-cream-768-footer.png) | [390 px](docs/screenshots/ui08-cream-390-footer.png) | [360 px](docs/screenshots/ui08-cream-360-footer.png) |

Updated Footer photo band: [Dark 1440 px](docs/screenshots/ui08-footerband-dark-1440.png) | [Cream 1440 px](docs/screenshots/ui08-footerband-cream-1440.png) | [Dark 390 px](docs/screenshots/ui08-footerband-dark-390.png) | [Cream 390 px](docs/screenshots/ui08-footerband-cream-390.png)

Footer wordmark refinement: [Dark 1440 px](docs/screenshots/ui08-footerband-dark-splitfixflow.png)

## UI-06 previews

| Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Dark | [1440 px](docs/screenshots/ui06-dark-1440.png) | [768 px](docs/screenshots/ui06-dark-768.png) | [390 px](docs/screenshots/ui06-dark-390.png) |
| Warm Cream | [1440 px](docs/screenshots/ui06-cream-1440.png) | [768 px](docs/screenshots/ui06-cream-768.png) | [390 px](docs/screenshots/ui06-cream-390.png) |

## UI-05 previews

| Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Dark | [1440 px](docs/screenshots/ui05-dark-1440.png) | [768 px](docs/screenshots/ui05-dark-768.png) | [390 px](docs/screenshots/ui05-dark-390.png) |
| Warm Cream | [1440 px](docs/screenshots/ui05-cream-1440.png) | [768 px](docs/screenshots/ui05-cream-768.png) | [390 px](docs/screenshots/ui05-cream-390.png) |

## UI-04 previews

| Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Dark | [1440 px](docs/screenshots/ui04-dark-1440.png) | [768 px](docs/screenshots/ui04-dark-768.png) | [390 px](docs/screenshots/ui04-dark-390.png) |
| Warm Cream | [1440 px](docs/screenshots/ui04-cream-1440.png) | [768 px](docs/screenshots/ui04-cream-768.png) | [390 px](docs/screenshots/ui04-cream-390.png) |

## UI-03 previews

| Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Dark | [1440 px](docs/screenshots/ui03-dark-1440.png) | [768 px](docs/screenshots/ui03-dark-768.png) | [390 px](docs/screenshots/ui03-dark-390.png) |
| Warm Cream | [1440 px](docs/screenshots/ui03-cream-1440.png) | [768 px](docs/screenshots/ui03-cream-768.png) | [390 px](docs/screenshots/ui03-cream-390.png) |

## UI-02 previews

| Account | Theme | Desktop | Tablet | Mobile |
| --- | --- | --- | --- | --- |
| guest | dark | [1440 px](docs/screenshots/ui02-guest-dark-1440.png) | [768 px](docs/screenshots/ui02-guest-dark-768.png) | [390 px](docs/screenshots/ui02-guest-dark-390.png) |
| guest | cream | [1440 px](docs/screenshots/ui02-guest-cream-1440.png) | [768 px](docs/screenshots/ui02-guest-cream-768.png) | [390 px](docs/screenshots/ui02-guest-cream-390.png) |
| customer | dark | [1440 px](docs/screenshots/ui02-customer-dark-1440.png) | [768 px](docs/screenshots/ui02-customer-dark-768.png) | [390 px](docs/screenshots/ui02-customer-dark-390.png) |
| customer | cream | [1440 px](docs/screenshots/ui02-customer-cream-1440.png) | [768 px](docs/screenshots/ui02-customer-cream-768.png) | [390 px](docs/screenshots/ui02-customer-cream-390.png) |

Open menu at 390 px for a [guest](docs/screenshots/ui02-guest-menu.png) and a [customer](docs/screenshots/ui02-customer-menu.png).

## UI-01 previews

| Theme | Desktop | Mobile |
| --- | --- | --- |
| Dark | [1440 px](docs/screenshots/ui01-dark-1440.png) | [390 px](docs/screenshots/ui01-dark-390.png) |
| Warm Cream | [1440 px](docs/screenshots/ui01-cream-1440.png) | [390 px](docs/screenshots/ui01-cream-390.png) |

Keep both themes, the existing logo, photographs, routes, permissions and API contracts. Preserve native scrolling on forms and dashboards. Respect reduced motion in every phase. See [progress](PROGRESS.md) for verification and the [viva guide](VIVA_GUIDE.md) for the code walkthrough.
