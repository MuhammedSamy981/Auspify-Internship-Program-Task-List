# Personal Portfolio — HTML, CSS & JavaScript

A responsive, multi-page developer portfolio built with **vanilla HTML, CSS, and JavaScript**. No frameworks, build tools, or backend are required.

## Pages

- `index.html` — Home / introduction and selected projects
- `about.html` — Profile, education, and skills
- `projects.html` — Project showcase with demo and repository link placeholders
- `contact.html` — Contact information and a client-side contact form

## Run locally

1. Extract the project folder.
2. Open it in VS Code.
3. Open `index.html` in your browser, or use the VS Code **Live Server** extension.
4. Navigate between pages using the top navigation.

## Customize before publishing

Search the project for the following placeholders and update them:

- `your.email@example.com` — replace with your real email in `contact.html` and `js/main.js`.
- `https://www.linkedin.com/` and `https://github.com/` — replace with your profile URLs.
- `href="#"` — replace with each project's actual GitHub repository or live demo.
- Project descriptions, technology tags, education, location, and availability details — verify and edit to match your current CV.
- Update the page title and meta description in each HTML file if you change the portfolio owner.

## Contact form limitation

The contact form uses browser validation and a `mailto:` link. It opens the visitor's default email application; it **does not send, store, or process messages on a server**. For a production form that submits without opening an email app, connect a form service or build a backend endpoint.

## Deploy with GitHub Pages

1. Create a GitHub repository, for example `my-portfolio`.
2. Upload the contents of this folder to the repository root (make sure `index.html` is at the root).
3. Open the repository **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)` folder, then save.
6. Wait for GitHub Pages to publish the site. The public URL will appear in the Pages settings.

You can also deploy the static files to Netlify, Cloudflare Pages, or any standard static web host.

## Built with

- HTML5 semantic markup
- CSS3 (Grid, Flexbox, media queries, custom properties)
- Vanilla JavaScript (navigation, current year, contact form interaction)
