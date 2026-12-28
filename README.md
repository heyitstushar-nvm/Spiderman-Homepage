# Spider-Man Homepage

A customizable Spider-Man-themed homepage built as a single, self-contained HTML page. It brings a search bar, useful shortcuts, a live clock, and animated web-slinging visuals together in one place.

<p align="center">
  <a href="https://heyitstushar-nvm.github.io/Spiderman-Homepage/">
    <img alt="Open the live demo" src="https://img.shields.io/badge/Launch_the_Live_Demo-Open-red?style=for-the-badge">
  </a>
</p>

## What it does

- Search Google or enter a website address from the homepage.
- Open quick links to YouTube, Gmail, GitHub, ChatGPT, Claude, and Google Drive.
- Personalize the title, subtitle, Spider-Man images, web effects, and display settings.
- Switch between dark and light themes.
- Keep preferences in your browser using local storage.
- Enjoy responsive styling and animated effects.

## How it works

```mermaid
flowchart TD
    A[Open the homepage] --> B[Show clock, search, shortcuts, and Spider-Man visuals]
    B --> C{Choose an action}
    C -->|Search words| D[Show Google search results]
    C -->|Enter a URL| E[Open that website]
    C -->|Choose a shortcut| F[Open the selected service]
    C -->|Open Settings| G[Customize text, images, effects, or theme]
    G --> H[Save preferences in browser local storage]
    H --> B
```

## Run locally

Open `index.html` in a modern web browser. There is no build step or package installation required. Settings and uploaded pictures are saved in the browser where you use the page.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | The complete homepage: layout, styles, and interactive behavior. |
| `README.md` | Project overview and usage instructions. |
