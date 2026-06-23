# Beauty Salon Website

The active project is a static, SEO-friendly Astro website in `website/`.

## Commands

```bash
bun install
bun run dev
bun run typecheck
bun run build
bun run preview
```

The original backend, React webapp, mobile placeholder, shared contracts, and
deployment infrastructure are preserved in `_deferred/`. They are intentionally
excluded from the Bun workspace and can be restored later if the salon needs
online booking, customer accounts, an admin panel, or a database.
