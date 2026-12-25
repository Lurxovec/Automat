// Sestaví src/Zivotabeh.jsx do jediného samostatného souboru index.html
import { build } from 'esbuild';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import { writeFile } from 'node:fs/promises';

const js = await build({
  stdin: {
    contents: "import React from 'react';import { createRoot } from 'react-dom/client';import App from './src/Zivotabeh.jsx';createRoot(document.getElementById('root')).render(<App />);",
    resolveDir: import.meta.dirname, loader: 'jsx',
  },
  bundle: true, write: false, minify: true, charset: 'utf8', target: 'es2020', define: { 'process.env.NODE_ENV': '"production"' },
});
const css = await postcss([tailwindcss({ content: ['./src/*.jsx'] })]).process('@tailwind base;@tailwind components;@tailwind utilities;', { from: undefined });
const code = js.outputFiles[0].text.replaceAll('</script', '<\\/script');

await writeFile('index.html', `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0a0a0b">
<title>Životaběh</title>
<meta name="claude:search" content="Česká textová hra, simulátor života podobný hře BitLife. Hráč se narodí v náhodném českém městě, stárne po jednom roce, řeší humorné události, chodí do školy a sleduje štěstí, zdraví, inteligenci a vzhled. Hráč pracuje, zakládá rodinu, kupuje byty i auta a po smrti pokračuje za potomka. Čistý černý vzhled s bílým tlačítkem +1 rok.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap">
<style>${css.css}</style>
</head>
<body>
<div id="root"></div>
<script>${code}</script>
</body>
</html>
`);
console.log('Hotovo: index.html');
