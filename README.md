# Vedant Tembhare — Portfolio

A playful, interactive personal portfolio for **Vedant Tembhare** from Nagpur, India.

> Turning coffee into code and data into stories ;)

Vedant is a final-year B.Sc. Data Science student and aspiring Data Analyst. His career goal is to become a professional Data Analyst, pursue an M.Sc. in Data Science abroad, and eventually explore Data Engineering. This site brings together his skills, education, and projects in a clean, minimal, personal format — with a Minecraft-inspired pixel hero and a few interactive surprises.

**Live site:** GitHub Pages URL will be https://vedanttembhare92.github.io/vedant-portfolio/ once Pages is enabled for this repository.

## Screenshots

### Light mode

![Portfolio home page in light mode](docs/screenshots/home-light.png)

### Dark mode

![Portfolio home page in dark mode](docs/screenshots/home-dark.png)

## Features

- **Minecraft-inspired interactive pixel hero** that cycles through day, sunset, and night scenes
- **Playable Fruit Run mini-game** in the hero — jump the rocks, collect the fruit, chase a high score
- **Human / Agent toggle** — switch between the visual portfolio and a plain-text Markdown profile with a copy button, handy for AI agents (also see [`llms.txt`](llms.txt))
- **Sound toggle** for the game's retro sound effects
- **Light and dark themes** — clean white-and-black design with a true black dark mode
- **Scroll-following pixel bee** companion
- **Skills and education** sections covering Python, SQL, Power BI, machine learning, and more
- **GitHub contribution heatmap**
- **Featured project:** Walmart Sales Prediction — a Random Forest Regression model with a best R² score of **95.61%**
- **All-projects treasure-chest grid** with detail modals for every project
- **Contact footer** with email and social links
- Fully responsive, with no build step and no dependencies

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Google Fonts (Manrope, Press Start 2P, JetBrains Mono)
- Deployed with GitHub Pages or Vercel

## Project structure

```text
vedant-portfolio/
├── index.html                  # Page markup
├── llms.txt                    # Plain-text profile summary for AI agents
├── README.md
├── assets/
│   ├── css/
│   │   └── styles.css          # All styles, including light/dark themes
│   ├── js/
│   │   └── main.js             # Hero scenes, game, toggles, modals
│   └── images/
│       └── profile.jpg         # Profile photograph
└── docs/
    └── screenshots/
        ├── home-light.png
        └── home-dark.png
```

## Getting started

Clone the repository:

```bash
git clone https://github.com/vedanttembhare92/vedant-portfolio.git
cd vedant-portfolio
```

Then either open `index.html` directly in your browser, or serve it locally (recommended, so everything loads exactly as it would online):

```bash
python3 -m http.server 8000
```

or

```bash
npx serve .
```

Then visit http://localhost:8000 (for the Python server) or the URL printed by `serve`.

There is no build step and nothing to install — edit `index.html`, `assets/css/styles.css`, or `assets/js/main.js` and refresh.

## Deployment

### GitHub Pages

1. Push this project to the `vedant-portfolio` repository on GitHub.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then save.
5. After a minute or two, the site will be live at https://vedanttembhare92.github.io/vedant-portfolio/

### Vercel

1. Go to [vercel.com](https://vercel.com) and choose **Add New → Project**.
2. Import the `vedant-portfolio` GitHub repository.
3. Set **Framework Preset** to **Other**.
4. Leave the **Build Command** empty and keep the **Output Directory** as the project root.
5. Click **Deploy** — Vercel will give the site a live public URL, and every push to `main` will redeploy automatically.

## Connect

- **LinkedIn:** https://www.linkedin.com/in/vedant-tembhare-aa834a2a1
- **GitHub:** https://github.com/vedanttembhare92
- **Email:** vedanttembhare72@gmail.com
