# Recruitment Kanban Frontend

Modern, accessible React + TypeScript frontend for recruitment management.

## Tech Stack

- **React 18** — UI library
- **TypeScript** — Type safety
- **Vite** — Build tool (fast HMR)
- **CUBE CSS** — Methodological styling
- **@dnd-kit** — Drag-and-drop
- **React Router** — Client-side routing

## Architecture Decisions

### Why Vite?
- ⚡ **Fast** — HMR in milliseconds
- 🎯 **Simple** — Zero-config TypeScript
- 📦 **Modern** — ESM-first, optimized builds
- 🔧 **Flexible** — Easy to extend

### Why CUBE CSS?
- **C**omposition — Layout primitives (`.stack`, `.cluster`)
- **U**tilities — Single-purpose classes (`.u-mt-md`, `.u-text-bold`)
- **B**locks — Component styles (`.card`, `.modal`)
- **E**xceptions — Context overrides (`[data-active]`)

No CSS frameworks = full control + tiny bundle size.

### Why @dnd-kit?
- Modern, accessible drag-and-drop
- Touch-friendly (mobile support)
- Performance-optimized (no re-renders on drag)
- Keyboard accessible

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Board.tsx              # Main Kanban view
│   │   ├── Column.tsx             # Phase column with cards
│   │   ├── Card.tsx               # Candidate card (draggable)
│   │   ├── CandidateModal.tsx     # Create/edit candidate
│   │   ├── AdminPanel.tsx         # Phase management
│   │   └── ConfirmDialog.tsx      # Deletion confirmation
│   ├── styles/
│   │   ├── global.css             # Reset, variables, composition
│   │   ├── utilities.css          # .u-* classes
│   │   ├── blocks/
│   │   │   ├── board.css
│   │   │   ├── column.css
│   │   │   ├── card.css
│   │   │   └── modal.css
│   │   └── exceptions.css         # [data-*] overrides
│   ├── api/
│   │   └── client.ts              # API wrapper
│   ├── types/
│   │   └── index.ts               # TypeScript interfaces
│   ├── App.tsx                    # Router
│   └── main.tsx                   # Entry point
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Run Dev Server

```bash
npm run dev
```

Frontend runs at: **http://localhost:5173**

### 3. Build for Production

```bash
npm run build
```

Output in `dist/` folder.

## Accessibility Features

Following [web-design-guidelines](https://github.com/vercel-labs/agent-skills):

### Semantic HTML
- `<main>` — Main content
- `<section>` — Phase columns
- `<article>` — Candidate cards
- `<button>` — Interactive elements (not `<div>` with `onClick`)
- `<dialog>` element polyfill — Modals

### ARIA Labels
```tsx
<section aria-label={`${phase.name} phase with ${count} candidates`}>
  <button aria-label="Add candidate">+</button>
</section>
```

### Keyboard Navigation
- **Tab** — Navigate through cards
- **Enter/Space** — Open card details
- **Escape** — Close modals
- **Arrow keys** — Navigate within lists

### Focus Management
- Visible focus rings (`:focus-visible`)
- Focus trap in modals
- Return focus on modal close
- Skip to main content link

### Screen Readers
- Live regions for updates:
  ```tsx
  <div aria-live="polite" aria-atomic="true">
    Candidate moved to {phaseName}
  </div>
  ```
- Descriptive labels on all interactive elements
- Card count announcements

### Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

### Color Contrast
- All text: **WCAG AA** minimum (4.5:1)
- Interactive elements: **WCAG AAA** preferred (7:1)
- Focus indicators: 3:1 contrast with background

## Progressive Enhancement

### Layer 1: HTML
- Semantic structure works without CSS/JS
- Readable list of candidates per phase
- Forms submit (though to SPA router)

### Layer 2: CSS
- CUBE CSS provides visual polish
- Responsive layout
- Light theme (extendable to dark)

### Layer 3: JavaScript
- Drag-and-drop interactions
- Modals for editing
- Optimistic UI updates
- API communication

**Graceful degradation**: Core content always accessible.

## Component Overview

### Board
- Fetches `/board` on mount
- Renders columns with drag-and-drop context
- Search filter (local, client-side)
- Header with "Manage Phases" link

### Column
- Phase header: name + count + "Initial" badge
- Droppable zone for cards
- "Add Candidate" button
- Collapsible (optional UX)

### Card
- Drag handle (⋮⋮)
- Avatar (first letter of name)
- Name + description preview
- Click → opens edit modal

### CandidateModal
- Create or edit candidate
- Form: name (required), description, phase select
- Validation before submit
- Escape key closes

### AdminPanel
- List all phases
- Add new phase
- Rename phase
- Reorder phases (drag or arrows)
- Delete phase (with confirmation)

### ConfirmDialog
- Generic confirmation modal
- Used for delete operations
- Warning message for phase deletion

## API Integration

API client (`src/api/client.ts`) proxies through Vite:

```typescript
// Vite proxies /api → http://localhost:8000
fetch('/api/board')  // → GET http://localhost:8000/board
```

**Optimistic updates:**
1. Update local state immediately
2. Send API request
3. On error, revert + show notification

Example:
```tsx
// Move candidate
setCandidates(prev => prev.map(c => 
  c.id === id ? { ...c, phase_id: newPhaseId } : c
));

try {
  await updateCandidate(id, { phase_id: newPhaseId });
} catch (err) {
  // Revert
  setCandidates(originalCandidates);
  showError('Failed to move candidate');
}
```

## Styling Conventions

### CUBE CSS Methodology

**Composition** (layout primitives):
```tsx
<div className="stack">  {/* vertical spacing */}
<div className="cluster"> {/* horizontal grouping */}
```

**Utilities** (single-purpose):
```tsx
<p className="u-text-sm u-text-secondary u-mt-md">
```

**Blocks** (component-specific):
```tsx
<div className="card">
  <div className="card__header">
  <div className="card__body">
```

**Exceptions** (context overrides):
```tsx
<div data-active="true">  {/* CSS: [data-active] */}
<div data-loading="true">
```

### Naming Conventions
- BEM for blocks: `.card__header`, `.card__title`
- `u-` prefix for utilities: `.u-mt-md`
- Data attributes for state: `[data-dragging]`

## Performance Best Practices

From [react-best-practices](https://github.com/vercel-labs/agent-skills):

### Avoid Waterfalls
```tsx
// ❌ Bad: Sequential fetches
const phases = await getPhases();
const candidates = await getCandidates();

// ✅ Good: Parallel
const [phases, candidates] = await Promise.all([
  getPhases(),
  getCandidates()
]);

// ✅ Better: Single endpoint
const { phases, candidates } = await getBoard();
```

### Memoization
```tsx
// Memoize expensive computations
const candidatesByPhase = useMemo(() => {
  return candidates.reduce((acc, c) => {
    acc[c.phase_id] = acc[c.phase_id] || [];
    acc[c.phase_id].push(c);
    return acc;
  }, {});
}, [candidates]);
```

### Component Composition
```tsx
// ✅ Compound components instead of boolean props
<Modal>
  <Modal.Header>Title</Modal.Header>
  <Modal.Body>Content</Modal.Body>
</Modal>

// ❌ Avoid: <Modal title="..." showHeader={true} showFooter={false}>
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile Safari 14+
- Chrome Android 90+

**Features used:**
- CSS Grid
- CSS Custom Properties
- Fetch API
- ES2020 syntax
- Intersection Observer (future: virtual scrolling)

## Testing

### Manual Testing Checklist

**Keyboard navigation:**
- [ ] Tab through all interactive elements
- [ ] Enter/Space opens modals
- [ ] Escape closes modals
- [ ] Focus returns after modal close

**Screen reader:**
- [ ] NVDA/JAWS announces phase names
- [ ] Card counts are read
- [ ] Drag results are announced

**Responsive:**
- [ ] Works on mobile (375px width)
- [ ] Horizontal scroll on small screens
- [ ] Touch drag-and-drop works

**Drag-and-drop:**
- [ ] Cards move between phases
- [ ] Order persists after reload
- [ ] Visual feedback while dragging

## Deployment

### Environment Variables

For production API:

```bash
# .env.production
VITE_API_BASE_URL=https://api.example.com
```

Update `src/api/client.ts`:
```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
```

### Build

```bash
npm run build
```

Outputs static files to `dist/`:
- `index.html`
- `assets/*.js`
- `assets/*.css`

### Deploy

**Vercel:**
```bash
npm i -g vercel
vercel --prod
```

**Netlify:**
```bash
npm run build
netlify deploy --prod --dir=dist
```

**Nginx:**
```nginx
server {
  listen 80;
  root /var/www/html;
  
  location / {
    try_files $uri $uri/ /index.html;  # SPA fallback
  }
  
  location /api {
    proxy_pass http://localhost:8000;
  }
}
```

## Future Enhancements

- [ ] Dark mode toggle
- [ ] Virtual scrolling (1000+ candidates)
- [ ] Real-time updates (WebSocket)
- [ ] Offline mode (Service Worker)
- [ ] Undo/redo actions
- [ ] Bulk operations (multi-select)
- [ ] Export to CSV
- [ ] Advanced filters (date, tags)
- [ ] Candidate attachments preview
- [ ] Activity timeline per candidate

## Vercel Agent Skills

This project follows guidelines from:

- **react-best-practices** — 40+ perf rules
- **web-design-guidelines** — 100+ UI/a11y rules  
- **composition-patterns** — Component architecture

Install skills:
```bash
npx skills add vercel-labs/agent-skills
```

## License

MIT
