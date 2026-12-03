# Next.js + Tailwind CSS v4 Setup (Windows)

## Problem

Auf Windows verursacht die `@tailwindcss/turbopack`-Konfiguration in `next.config.ts`
einen fatalen Turbopack-Fehler im Dev-Modus:

```
node process exited before we could connect to it with exit code: 0xc0000142
```

Ursache: Turbopack versucht einen nativen Node-Subprocess zu starten, der wegen
fehlender oder inkompatibler Windows-DLLs abstürzt.

## Lösung: PostCSS statt Turbopack-Loader

### 1. Paket installieren

```bash
npm install --save-dev @tailwindcss/postcss
```

### 2. `postcss.config.mjs` im Frontend-Root anlegen

```js
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

### 3. `next.config.ts` – KEIN Turbopack-CSS-Regel

```ts
// FALSCH (crasht auf Windows):
turbopack: {
  rules: {
    "*.css": {
      loaders: ["@tailwindcss/turbopack"],
      as: "*.css",
    },
  },
},

// RICHTIG: einfach weglassen.
// Turbopack nutzt automatisch die postcss.config.mjs.
```

### 4. `globals.css` bleibt unverändert

```css
@import "tailwindcss";
/* Design-Tokens und @utility-Definitionen folgen danach */
```

## Warum funktioniert der Build trotzdem?

`next build` benutzt Webpack (nicht Turbopack) und verarbeitet CSS über PostCSS.
Ohne `postcss.config.mjs` erkennt Next.js das installierte `tailwindcss`-Paket
zwar automatisch, aber die `@utility`-Blöcke aus Tailwind v4 werden dann nicht
korrekt verarbeitet. Mit der Datei ist alles konsistent.

## Checkliste für neue Projekte

- [ ] `tailwindcss@^4` installiert
- [ ] `@tailwindcss/postcss@^4` installiert  
- [ ] `postcss.config.mjs` vorhanden
- [ ] `next.config.ts` enthält KEINEN `turbopack.rules`-Block für CSS
- [ ] `globals.css` beginnt mit `@import "tailwindcss";`
- [ ] `npm run build` → grün
- [ ] `npm run dev` → Seite zeigt korrekte Styles (Klassen werden angewendet)
