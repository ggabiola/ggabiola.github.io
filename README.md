# Genesis — Full-Stack Developer Portfolio

A modern, responsive, single-page application portfolio built with vanilla HTML, CSS, and JavaScript. No frameworks, no build step, no dependencies — just open `index.html` in a browser.

## 👋 About

Hi, I'm **Genesis**, a full-stack developer based in the **Philippines** with **5+ years** of professional experience and a **Bachelor of Science in Information Technology**.

I build accessible, performant web applications and turn complex problems into simple, beautiful interfaces.

## 🚀 Features

- **Single-page application** — smooth client-side navigation between sections
- **Dark / light mode** — with `localStorage` persistence
- **Responsive design** — mobile-first with collapsible hamburger menu
- **Project filtering** — All / Web / Mobile / Open Source
- **Project detail modal** — accessible modal with tech stack and links
- **Contact form** — validates input, then opens a pre-filled message in the visitor's email app
- **Reveal-on-scroll animations** — via Intersection Observer
- **Accessibility focused** — skip-to-content link, ARIA attributes, semantic HTML, WCAG-friendly contrast
- **Zero dependencies** — vanilla HTML/CSS/JS, runs anywhere

## 📁 Project Structure

```
ggabiola.github.io/
├── index.html          # Main SPA (all sections: Home, About, Skills, Projects, Contact)
├── css/
│   └── style.css       # All styles (dark/light themes, responsive)
├── js/
│   └── app.js          # Application logic (vanilla JS)
├── tests/
│   └── portfolio.spec.js  # Browser tests (Playwright)
├── LICENSE             # MIT License
├── README.md           # This file
└── .gitignore          # Git ignore rules
```

## 🛠️ Technologies

**Frontend:** HTML5, CSS3/Sass, JavaScript (ES6+), TypeScript, React, Next.js, Vue.js, Angular, Svelte, Tailwind CSS, Bootstrap, Framer Motion, Redux/Zustand, Axios, Webpack/Vite, jQuery, Three.js

**Backend:** Node.js/Express/NestJS, Python (Django/Flask/FastAPI), Java (Spring Boot/Jakarta EE), PHP (Laravel/Symfony/WordPress), PostgreSQL, MySQL, MongoDB, Redis, GraphQL, REST APIs, Docker, Kubernetes

**Tools & Practices:** Git, GitHub, GitLab, CI/CD, AWS, GCP, Azure, Jest, Vitest, Playwright, Cypress, Figma, Agile/Scrum, Jira, Trello, Postman, Docker, Linux, Nginx, and more

## 📦 Quick Start

```bash
# Clone the repository
git clone https://github.com/ggabiola/ggabiola.github.io.git
cd ggabiola.github.io

# Open in your browser
# Option 1: Double-click index.html
# Option 2: Use a local server (recommended)
python -m http.server 8000
# Then visit http://localhost:8000
```

No `npm install` or build step required to run the site.

## 🧪 Tests

The browser tests use Playwright, a development-only dependency. They need Node.js and Python 3.

```bash
npm install
npx playwright install chromium
npm test
```

## 📬 Contact

- **Email:** gabiola.genesis@gmail.com
- **Location:** Philippines
- **Portfolio:** [ggabiola.github.io](https://ggabiola.github.io/)

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

Built with ♥ and vanilla JavaScript by Genesis.
