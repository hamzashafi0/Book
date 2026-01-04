# Physical AI & Humanoid Robotics Book

This repository contains the source code for the Physical AI & Humanoid Robotics educational book, built with Docusaurus.

## Features

### Modern Responsive UI
- Mobile-first design with responsive containers
- Clean typography with readable font scales (H1 → 32px+, body → 16px mobile)
- Sticky navbar with module dropdown and search bar
- Dark/Light mode toggle with system preference awareness
- Progress bar for reading completion
- Code blocks with copy button and syntax highlighting

### Enhanced Navigation
- Collapsible mobile sidebar with hamburger menu
- Module-based navigation with icons
- Search functionality across all content
- Breadcrumb navigation

### Progress Tracking
- Scroll-based progress tracking
- Completion indicators for sections
- Resume reading functionality
- Local storage persistence

### Accessibility & Performance
- WCAG AA contrast compliance
- Screen reader friendly headings
- Touch-friendly buttons and spacing
- Fast loading with Lighthouse mobile score 85+ target
- Responsive images and diagrams

## Installation

```bash
npm install
```

## Local Development

```bash
npm start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

## Build

```bash
npm run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

## Deployment

Using SSH:

```bash
USE_SSH=true npm run deploy
```

Not using SSH:

```bash
GIT_USER=<Your GitHub username> npm run deploy
```

If you are using GitHub pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.

## Tech Stack

- [Docusaurus v3](https://docusaurus.io/) - Static site generator
- [React](https://reactjs.org/) - Component framework
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- [GitHub Pages](https://pages.github.com/) - Hosting

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add some amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
