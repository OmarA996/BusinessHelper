# BusinessHelper

A free, static website with interactive tools for aspiring business owners. No sign-up, no backend — everything runs in the browser, and your data is saved locally via `localStorage`.

## Tools

- **Startup Cost Estimator** (`tools/startup-cost-estimator.html`) — Track one-time and monthly expenses to see how much cash you need to launch and sustain the business for six months.
- **Break-Even Calculator** (`tools/break-even-calculator.html`) — Enter fixed costs, price per unit, and variable cost per unit to find your break-even sales volume and revenue.
- **Business Name Generator** (`tools/business-name-generator.html`) — Generate name ideas from keywords and an industry, and save favorites.
- **Business Plan Builder** (`tools/business-plan-builder.html`) — Fill in guided sections of a simple business plan, with a live preview and export to `.txt`.

## Running locally

This is a static site with no build step. Serve the directory with any static file server, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Project structure

```
index.html              Landing page
css/style.css            Shared styles (light/dark theme)
js/main.js                Shared nav + theme toggle
js/startup-cost.js        Startup Cost Estimator logic
js/break-even.js          Break-Even Calculator logic
js/name-generator.js      Business Name Generator logic
js/business-plan.js       Business Plan Builder logic
tools/                     One HTML page per tool
```
