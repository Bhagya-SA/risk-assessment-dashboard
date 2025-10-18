# Risk Assessment Dashboard (Web-based)
A lightweight, front-end only dashboard to identify, assess, visualize, and track risks. Built with vanilla HTML/CSS/JS, Bootstrap, and Chart.js. Data persists in the browser using LocalStorage — no backend required.

## Features
- **Risk Register** with fields: Threat, Vulnerability, Likelihood, Impact, Risk Score, Level.
- **Visualizations**: Risk Matrix (heat map), pie chart by level, bar chart of top threats.
- **Decision Support**: Auto-suggested technical/administrative controls based on keywords; What‑if sliders to model new Likelihood/Impact.
- **Search & Filter**: Quick search and filter by risk level.
- **Import/Export**: Export JSON/CSV; Import JSON.
- **Persistence**: Saved to your browser's LocalStorage.

## Tech Stack
- HTML5, CSS3, JavaScript (ES2022)
- Bootstrap 5 for layout
- Chart.js for charts

## Quick Start (VS Code)
1. Download and unzip this project.
2. Open the folder in **VS Code**.
3. Install the extension **Live Server** (by Ritwick Dey).
4. Right-click `index.html` → **Open with Live Server**.
5. Your dashboard opens at `http://127.0.0.1:5500` (or similar).

> **No backend needed**. Everything runs locally in your browser.

## Usage
- Add new risks via the form (Likelihood/Impact are 1–5). Risk Score = Likelihood × Impact.
- Click **Select** on any row to see suggested controls and run What‑if analysis.
- Use **Export** buttons to save JSON/CSV snapshots; **Import JSON** to load previously saved risks.
- Use **Reset** to clear and reload sample data.

## Risk Scoring
- **Low**: 1–7  
- **Medium**: 8–11  
- **High**: 12–19  
- **Critical**: 20–25

You can tweak thresholds and the control rules inside `app.js`.

## Folder Structure
```
risk-assessment-dashboard/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## Notes & Ideas
- Add authentication and a backend (e.g., Node/Express + SQLite) to share among teams.
- Add custom fields (Risk Owner, Due Date, Mitigation Status) and Kanban view.
- Add more charts (trend over time, business unit breakdown).
- Map controls to frameworks (NIST 800-53, ISO 27001 Annex A) for governance traceability.
- Export to PDF with a print stylesheet.
