# UyMakon24 design system

Hand-off for page redesign. Everything here already exists in code. Sources of truth:
`src/app/globals.css` (tokens + component classes), `src/components/ui/*` (primitives),
`src/components/Chrome.tsx` (header, bottom tab bar, footer), `src/components/ListingCard.tsx`.

Direction: calm, photo-first, price-led. White cards on a light canvas, one brand colour (navy, from the logo) for
actions, gold as the logo accent, colour used only to carry meaning (deal type, status). No emoji, no gradients on content,
shadows only on hover and on floating elements. Light theme only. All UI text in Uzbek (Latin).

## 1. Tokens (`@theme` in globals.css)

Every token is a Tailwind utility: `bg-brand`, `text-ink-2`, `border-line`, `rounded-card`, `shadow-raised`, `max-w-page`.

### Colour

| Token | Value | Use |
|---|---|---|
| `brand` | #0e2a63 | Primary buttons, links, active states (logo navy). White text on it = 13:1 |
| `brand-700` / `brand-900` | #0a1f4a / #071634 | Hover / pressed; text on `brand-50` |
| `brand-50` / `brand-100` | #eef2fa / #d6e0f2 | Selected chip/choice background, icon tiles |
| `brand-200…600`, `brand-950` | | Decorative only (hero, illustrations). `brand-300` is gold: accents on dark blocks |
| `gold` / `gold-300` | #d4a537 / #f0cb6e | Logo gold: active segment (navy text), “24” in the logo. Not for text on white |
| `ink` | #0f172a | Body text, prices, headings |
| `ink-2` | #475569 | Secondary text (titles in cards, descriptions) |
| `ink-3` | #64748b | Meta, captions. Smallest allowed contrast colour for text |
| `line` / `line-strong` | #e2e8f0 / #cbd5e1 | Card borders, dividers / secondary-button border |
| `control` | #8593a6 | Input borders (3:1) |
| `canvas` / `surface` / `sunken` | #f8fafc / #fff / #f1f5f9 | Page bg / cards / inset areas, skeletons |
| `success`, `warning`, `danger`, `info` | | Solid fills with white text |
| `*-ink` (`success-ink` …) | | Text on the matching `*-soft` background |
| `*-soft` | | Tinted backgrounds for badges and notices |
| `danger-strong` | #b91c1c | Danger hover |
| `sale` / `rent` / `daily` (+ `-soft`) | navy / teal #0f766e / violet #7e22ce | Deal type, everywhere: badges, map pins, tabs |
| `accent` (+ `-ink`, `-soft`) | #f59e0b | TOP badge only. Never for buttons |
| `vip` / `vip-ink` | #0f172a / #fcd34d | VIP badge |
| `fav` | #e11d48 | Filled heart, favourites counter |
| `telegram` | #0f7bb5 | Telegram buttons (darker than the logo blue so white text passes AA) |

Do not use `slate-400` or lighter for text. Do not use raw hex or `green-*/red-*/amber-*/blue-*` utilities; use the semantic tokens.

### Type (Inter, already loaded in layout)

| Class | Size (mobile → desktop) | Use |
|---|---|---|
| `t-display` | 28 → 36 → 44, 800 | Home hero only |
| `t-h1` | 24 → 32, 800 | One per page |
| `t-h2` | 20 → 24, 700 | Section titles |
| `t-h3` | 17, 700 | Card/box titles |
| `t-lead` | 16 → 18, `ink-2` | Paragraph under h1 |
| body | 16 (default) | |
| `t-small` | 14, `ink-2` | Secondary copy |
| `t-caption` | 13, `ink-3` | Meta |
| `t-overline` | 12 uppercase bold | Group labels |
| `price` | 800 + tabular-nums | Any price; set size with `text-*` |
| `price-lg` | 28 → 36 | Detail page price |
| `tnum` | tabular-nums | Counters, phone numbers, stats |
| `link` | brand, 600, underline on hover | Inline links |

Minimum text size 12px (11px only inside `badge-sm` and the tab bar).

### Shape, elevation, layout

| Token | Value | Use |
|---|---|---|
| `rounded-chip` | 8px | Badges |
| `rounded-control` | 12px | Buttons, inputs, choices, notices |
| `rounded-card` | 16px | Cards, photos, empty states |
| `rounded-panel` | 24px | Large panels, dialogs, login box |
| `rounded-full` | | Filter chips, avatar, heart |
| `shadow-card` | hairline | Active segment, light badges on photos |
| `shadow-raised` | | Card hover, dropdowns |
| `shadow-overlay` | | Dialogs, map popup card |
| `shadow-bar` | upward | Bottom tab bar, sticky action bars |
| `max-w-page` | 72rem | Page container width (same as old `max-w-6xl`) |

CSS variables: `--header-h` (56px mobile, 64px from `md`), `--tabbar-h` (64px mobile, 0 from `md`), `--safe-b` (bottom safe area).

Breakpoints (Tailwind defaults): base = phone; `sm` 640 = large phone; `md` 768 = tablet, **bottom tab bar disappears and header nav appears**; `lg` 1024 = desktop.
z-index: header / tab bar / `.action-bar` 1000, `.action-bar-stacked` 999, map overlays 500–600 (inside an `isolate` wrapper), lightbox 2000.

## 2. Layout rules

- Container: `<div className="container-page">` (centred, 16px gutters, 24px from `sm`). Narrow pages: add `max-w-3xl` (text, my listings) or `max-w-2xl` (forms).
- Page vertical padding: `py-6 sm:py-10`.
- Page header: `<PageHeader title lead actions crumbs />`, one `h1` per page.
- Sections: `<section className="section">` (40px → 56px top margin) starting with `<SectionHeader />`.
- Listing grid: `className={GRID}` from `ListingCard.tsx` (2 / 3 / 4 columns, 12px → 16px gap). Other card grids: `grid gap-3 sm:gap-4 md:grid-cols-3`.
- Stacked boxes on one page: 16px gap (`space-y-4`).
- Two-column detail layout: `grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]`, aside `lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:self-start`.
- Horizontal scrollers: `className="scroll-x gap-2 -mx-4 px-4 sm:mx-0 sm:px-0"` (hidden scrollbar, bleeds to the screen edge on phones).

### Mobile patterns

- The fixed bottom tab bar (Asosiy · Xarita · E’lon berish · Sevimlilar · Profil) is on every page below `md` except `/e/*`. The footer already reserves space for it. A page **without** the footer (map) must handle the inset itself: `pb-tabbar` or `bottom-[calc(var(--tabbar-h)+var(--safe-b)+…)]`.
- Sticky bottom action bar:
  - `/e/*` (tab bar hidden): `<div className="action-bar">…</div>` and `pb-24 md:pb-0` on the page content.
  - any other page (tab bar visible): `<div className="action-bar-stacked">…</div>`, sits directly above the tab bar; give the content `pb-20 md:pb-0`.
  - Both are `md:hidden`; on desktop the same actions live inline or in a sticky aside.
- Touch targets are 44px: `btn`, `chip`, `choice`, `segmented-item`, `input` already are. `btn-sm` is 44px on phones and 36px from `md`.
- Mobile header shows logo + “Xaridorlar”. Sotuv / Ijara / Kunlik are reached through the segmented control at the top of the home page, so that control must stay the first interactive element on `/`.

## 3. Primitives

Import everything from `@/components/ui`. All are server-safe (no `"use client"`), and work inside client components too.
Every primitive also has a plain CSS class, for when you need the look on your own element.

### Icon

```tsx
import { Icon, CATEGORY_ICON, DEAL_ICON } from "@/components/ui";
<Icon name="map-pin" />                       // 20px, decorative (aria-hidden)
<Icon name="heart" filled className="size-6 text-fav" />
<Icon name="eye" label="Ko‘rishlar" />        // meaningful: role="img"
<Icon name={CATEGORY_ICON[c.slug]} />         // hovli=home, kvartira=building, yer=land, tijorat=store
```

Props: `name`, `className` (size and colour, default `size-5`), `filled`, `strokeWidth` (default 2), `label`.
Names: `home map map-pin heart user users plus search sliders sort chevron-left chevron-right chevron-down chevron-up arrow-right arrow-left external x bed area land building store layers key tag calendar camera image upload phone telegram message share locate pencil trash logout flag document smartphone shield banknote eye eye-off clock check check-circle x-circle alert info trending-down star crown pause play`.
Sizes: 14–16px inside text and badges, 18px in buttons, 20–24px standalone. Add missing icons to `Icon.tsx` (24×24, stroke, no fill); never inline one-off SVGs and never use emoji or symbol characters (✓ ✕ → › × ▶) as icons.
`CATEGORIES[].icon` in `lib/format.ts` is still an emoji: do not render it, use `CATEGORY_ICON`.

### Button

```tsx
import { Button, ButtonLink, buttonClass } from "@/components/ui";
<Button type="submit" loading={pending}>Yuborish</Button>
<Button variant="secondary" size="sm" icon="pencil">Tahrirlash</Button>
<Button variant="danger-soft" size="sm" icon="trash">O‘chirish</Button>
<Button iconOnly variant="secondary" icon="share" aria-label="Ulashish" />
<ButtonLink href="/elon-berish" icon="plus">E’lon berish</ButtonLink>
<ButtonLink href={`tel:${phone}`} size="lg" block icon="phone">Qo‘ng‘iroq</ButtonLink>   // external → <a>
<label className={buttonClass({ variant: "secondary" })}>…</label>
```

Props: `variant` `primary | secondary | ghost | danger | danger-soft | telegram | inverse`; `size` `sm | md | lg`; `block`; `icon`; `iconRight`; `iconOnly` (needs `aria-label`); `loading` (Button only: spinner, disabled, `aria-busy`); plus native attributes. `Button` defaults to `type="button"`.
CSS: `btn btn-primary`, `btn-secondary`, `btn-ghost`, `btn-danger`, `btn-danger-soft`, `btn-telegram`, `btn-inverse`, `btn-sm`, `btn-lg`, `btn-block`, `btn-icon`, `spinner`.

Which button:

| Action | Variant |
|---|---|
| The one main action of a view (E’lon berish, Yuborish, Davom etish, Ko‘rsatish, Qo‘ng‘iroq) | `primary`, at most one per view/card |
| Everything else (Tahrirlash, Ko‘rish, Bekor qilish, Tozalash, Chiqish, Yana ko‘rsatish) | `secondary` |
| Low-emphasis inline action (“Yo‘nalishni ochish”, “Barchasi”) | `ghost` or `.link` |
| Destructive in a list (O‘chirish, Shikoyat) | `danger-soft` |
| Confirming a destructive action inside a dialog | `danger` |
| Telegram contact / login | `telegram` with `icon="telegram"` |
| On navy or dark backgrounds | `inverse` |

Row actions in lists use `size="sm"`; contact and form-submit buttons use `size="lg"`, `block` on phones.

### Badge, ListingBadge, DealBadge, StatusChip

```tsx
import { Badge, ListingBadge, DealBadge, StatusChip, closedKind } from "@/components/ui";
<ListingBadge kind="top" />      // top | vip | new | drop | sold | rented | inactive
<DealBadge deal={dealOf(l)} />   // soft; `solid` on photos; `withIcon`
<StatusChip status={l.status} /> // MyListingStatus
<Badge tone="info" icon="info">Matn</Badge>
const closed = closedKind(l.status); // null when active
```

`Badge` props: `tone` (`neutral brand sale rent daily success warning danger info accent vip dark light`), `solid`, `size` (`sm` 20px / `md` 24px), `icon`.
`import { Badge } from "@/components/ListingCard"` still works as an alias of `ListingBadge` (legacy `kind` API).

| Meaning | Component | Look |
|---|---|---|
| TOP (featured, in lists) | `ListingBadge kind="top"` | amber solid + star |
| VIP (featured carousel) | `kind="vip"` | dark + gold crown |
| Yangi (< 3 days) | `kind="new"` | white (on photos only) |
| Narx tushdi | `kind="drop"` | green soft + down arrow |
| Sotilgan / Ijaraga berilgan / Faol emas | `kind="sold" / "rented" / "inactive"` | dark |
| Sotuv / Ijara / Kunlik | `DealBadge` | navy / teal / violet |
| Qoralama, Yashirilgan | `StatusChip` | neutral |
| Tekshiruvda | `StatusChip` | warning |
| Faol | `StatusChip` | success |
| Rad etilgan | `StatusChip` | danger |
| Buyer intent “Sotib oladi” / “Ijaraga oladi” | `Badge tone="sale"` / `tone="rent"` | |

Soft badges on white surfaces, solid or dark/light badges on photos. Labels and icons for moderation statuses come from `STATUS_META`; do not re-declare them.

### Forms

```tsx
import { Field, Input, Select, Textarea, Checkbox, Choice, FieldError } from "@/components/ui";
<Field label="Telefon" htmlFor="phone" hint="Masalan: 90 123 45 67" error={err.phone}>
  <Input id="phone" name="phone" inputMode="tel" invalid={!!err.phone} />
</Field>
<Field label="Telegram" htmlFor="tg" optional><Input id="tg" /></Field>
<Field as="fieldset" label="Xonalar">
  <div className="flex flex-wrap gap-2">
    <Choice type="checkbox" name="r1">1</Choice>            {/* uncontrolled, works in server forms */}
    <button type="button" className="choice" aria-pressed={on}>2</button>  {/* state-driven */}
  </div>
</Field>
<Checkbox name="neg" defaultChecked>Kelishiladi</Checkbox>
```

- `Field`: `label`, `htmlFor`, `hint`, `error`, `optional`, `as="fieldset"` for groups. Label on top, hint below, error replaces the hint.
- `Input`, `Select`, `Textarea`: native props + `invalid` (red border, `aria-invalid`, `aria-describedby="<id>-err"`). Plain class `input` on `<input>/<select>/<textarea>` gives the same look (48px high, 16px text so iOS does not zoom).
- Errors: inline under the field through `Field error` (or `<FieldError>`), red text with icon, never colour alone. Form-level errors: `<Notice tone="danger">` above the submit button. No `window.alert`.
- Mark optional fields with `optional`; do not use asterisks.
- Segmented control (2–4 exclusive options, e.g. Sotuv / Ijara / Kunlik):
  `<div className="segmented"><Link className="segmented-item" aria-current={on ? "page" : undefined}>…</Link></div>`.
  Active state via `aria-current`, `aria-pressed="true"`, `.is-on`, or a checked input inside a `<label>`. Full width on phones: add `flex w-full sm:inline-flex sm:w-auto`.
- Filter chips (categories, quick filters): `<button className="chip" aria-pressed={on}>` with an optional leading `<Icon className="size-4" />`. On a navy hero add `border-white/25 bg-white/10 text-white` for the idle state.
- Sort and other compact selects: `className="input w-auto min-h-11 py-2 text-sm font-semibold"`.

### Card, CardSection, SectionHeader, PageHeader, Breadcrumbs

```tsx
import { Card, CardSection, SectionHeader, PageHeader, Breadcrumbs } from "@/components/ui";
<PageHeader title="Sevimlilar" lead="Saqlangan e’lonlar shu qurilmada turadi."
  actions={<ButtonLink href="/elon-berish" icon="plus">Yangi e’lon</ButtonLink>}
  crumbs={[{ label: "Bosh sahifa", href: "/" }, { label: "Sevimlilar" }]} />
<SectionHeader title="Xaridorlar izlayapti" icon="users" href="/xaridorlar" />   // “Barchasi →”
<SectionHeader title="Topildi: 20" subtitle="jami 34 e’lon" action={<SortSelect … />} />
<Card>…</Card>                       // props: as, padded (default true), interactive, className
<CardSection title="Tavsif">…</CardSection>
```

CSS: `card`, `card-pad` (16px → 20px), `card-hover`, `divider`. Cards are white with a 1px `line` border and no resting shadow. Do not nest cards; inside a card separate groups with `divider`.

### EmptyState, Notice, Skeleton

```tsx
import { EmptyState, Notice, Skeleton } from "@/components/ui";
<EmptyState icon="heart" title="Hali hech narsa saqlanmagan" text="…" action={<ButtonLink href="/">E’lonlarni ko‘rish</ButtonLink>} />
<Notice tone="success" title="E’lon tekshiruvga yuborildi.">Natija Telegram’da keladi.</Notice>  // info | success | warning | danger
<Skeleton className="h-8 w-2/3" />
```

`EmptyState` spans the full grid row. Use `Notice` for submitted/pending/rejected messages and safety tips. Skeletons mirror the final layout (`CardSkeleton` for listing cards, `Skeleton`/`.skeleton` blocks elsewhere); no spinners for page loads.

### ListingCard, Photo, FavoriteButton

```tsx
import { CardSkeleton, GRID, ListingCard, listingFacts } from "@/components/ListingCard";
<div className={GRID}>{items.map((l, i) => <ListingCard key={l.code} l={l} now={now} eager={i < 4} />)}</div>
<ListingCard l={l} now={now} showDeal />   // mixed lists: favourites, similar
```

- Card anatomy: 4:3 photo (badges top-left, heart top-right, “Narx tushdi” bottom-left, photo count bottom-right) → price (+ `/oy`, `/kun`) → secondary line (old price, ≈ so‘m value for USD listings, else category and “Kelishiladi”) → facts with icons → title → mahalla (+ age on desktop). Closed listings: greyscale photo with a centred status badge.
- The whole card is one link (stretched from the title); do not wrap it in another `<Link>`.
- `listingFacts(l)` returns `{ icon, value, unit }[]` for rooms / m² / sotix: reuse it for map list rows and the detail page instead of `facts()` text.
- `Photo`: `src, alt, seed, eager, blurhash, className`. The parent sets the size: `relative aspect-[4/3] overflow-hidden rounded-card` (or a fixed `h-* w-*`). Pass `blurhash` when the data has it and `eager` only for above-the-fold images. Decorative thumbnails next to a title: `alt=""`.
- `FavoriteButton`: `code`, `className` (position and size), `compact` (44px hit area with a 36px circle, for small cards). On large photos use `className="size-11"`.
- `HeartIcon`, `FavoritesCount` (put inside a `relative` wrapper around the icon).

### Shell (already applied in `layout.tsx`)

- `Header`: sticky, 56/64px. Desktop: logo, Sotuv / Ijara / Kunlik / Xarita / Xaridorlar (active state from path and `?deal=`), favourites with counter, account, “E’lon berish”.
- `BottomNav`: phones only, hidden on `/e/*`.
- `Footer`: brand blurb, three link groups, phone and Telegram only when set in `lib/site.ts`, privacy link. Hidden on `/xarita`.
- `Logo` (`dark`, `compactOnTablet`), `LogoMark`.
- Skip link and `<main id="main">` are in the layout; pages must not add another `<main>`.

## 4. Rules for page work

Do
- Use tokens and primitives; replace remaining ad-hoc `rounded-xl border-2 border-slate-200 …` buttons with `Button`/`btn`, and `slate-*` text with `ink` tokens.
- Replace every emoji and symbol icon with `<Icon>`.
- Keep price the strongest element wherever a listing is shown; always wrap prices in `price`.
- Use deal colours consistently: navy sale, teal rent, violet daily.
- Give icon-only buttons an `aria-label`; keep heading order h1 → h2 → h3.
- On navy or dark blocks add `on-dark` to the wrapper (white focus rings) and use `btn-inverse`.
- Respect the 44px target and the tab-bar inset on phones.

Don’t
- Don’t add `"use client"` to use a primitive, and don’t add dependencies.
- Don’t add resting shadows, gradients behind content, or new colours.
- Don’t remove focus outlines (`outline-none`) unless the element gets a replacement ring, as `.input` does.
- Don’t use `accent` amber for anything except TOP.
- Don’t animate layout; transitions are colour/shadow/transform only (reduced motion is handled globally).
- Don’t change `src/lib/*`, server actions, routes, query parameters, metadata or `track()` calls.

## 5. Dev note

The dev server occasionally misses a save of `globals.css` (old CSS keeps being served). If a new class has no effect, re-save the file.
