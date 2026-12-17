# Frontend structure

Keep routes and page composition in `app/`. Use `@/` for imports from `src/`.

- Put reusable controls like buttons and inputs in `components/ui/`.
- Put shared page structure like navigation and footers in `components/layout/`. Import `Container` from `@/components/layout/Container` for responsive gutters and a centered content area.
- Group page sections by route in `components/sections/`. A homepage hero belongs in `components/sections/home/Hero.tsx`.
- Define shared colors and fonts in `styles/theme.css` and base styles in `styles/globals.css`. Keep component-specific CSS modules beside their components.
- Keep shared hooks in `hooks/`, helpers in `lib/`, static content in `data/`, and shared TypeScript types in `types/`. Keep single-use code beside its consumer.
- Serve images and icons from `public/images/` and `public/icons/` at the project root. Reference them as `/images/example.webp` or `/icons/example.svg`.
