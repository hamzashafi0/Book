# Quickstart Guide: UI Upgrade for Docusaurus-Based Book Project

**Feature**: 1-ui-upgrade
**Created**: 2025-12-31
**Status**: Draft

## Environment Setup

### Prerequisites
- Node.js 18.x or higher
- npm or yarn package manager
- Git for version control
- Text editor with JavaScript/React support

### Initial Setup
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd <repository-directory>
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Start the development server:
   ```bash
   npm run start
   # or
   yarn start
   ```

4. Open your browser to `http://localhost:3000` to see the site

### Verify Current State
1. Run the current site to understand baseline functionality:
   ```bash
   npm run start
   ```

2. Document current Docusaurus version:
   ```bash
   npm list @docusaurus/core
   ```

3. Check current configuration:
   - Examine `docusaurus.config.js` for current settings
   - Review `package.json` for dependencies
   - Check `src/css/` for custom styles

## Development Workflow

### Running Different Environments

**Development Server**:
```bash
npm run start
```
- Hot reloading enabled
- Development build optimizations
- Accessible at http://localhost:3000

**Production Build**:
```bash
npm run build
```
- Optimized production build
- Assets minified and compressed
- Output to `build/` directory

**Serve Production Build Locally**:
```bash
npm run serve
```
- Serve production build for testing
- Simulates production environment

### Component Development

1. **Creating New Components**:
   - Place new React components in `src/components/`
   - Use PascalCase for component names
   - Include proper TypeScript definitions if using TypeScript

2. **Styling Components**:
   - Use Tailwind CSS classes for styling (if integrated)
   - Create custom CSS in `src/css/` for complex styles
   - Use CSS modules for component-scoped styles

3. **Testing Components**:
   - Test responsiveness using browser dev tools
   - Verify accessibility with axe-core or similar tools
   - Check cross-browser compatibility

### Theme Customization

1. **Customizing Docusaurus Theme**:
   - Modify `docusaurus.config.js` for theme settings
   - Use `@docusaurus/module-type-aliases` for TypeScript support
   - Swizzle components using `npm run swizzle @docusaurus/theme-classic`

2. **Adding Custom CSS**:
   - Add to `src/css/custom.css` for global styles
   - Import in `docusaurus.config.js` under `stylesheets`
   - Use CSS variables for consistent theming

3. **Implementing Dark Mode**:
   - Use CSS custom properties for theme switching
   - Implement toggle component with React state
   - Persist user preference using localStorage

## Key Commands

### Development
```bash
# Start development server
npm run start

# Build for production
npm run build

# Serve production build locally
npm run serve

# Clear cache and build
npm run clear
```

### Testing & Quality
```bash
# Run accessibility audit
# (Install pa11y or similar tool)
npx pa11y http://localhost:3000

# Run Lighthouse audit
# (Install lighthouse CLI)
npx lighthouse http://localhost:3000 --view

# Check for broken links
npm run build && npx linkinator build/
```

### Component Swizzling
```bash
# Swizzle a theme component (example)
npm run swizzle @docusaurus/theme-classic Navbar -- --layout=wrapper

# Swizzle with custom name
npm run swizzle @docusaurus/theme-classic Footer -- --out-dir src/swizzled
```

## Feature-Specific Development

### Mobile-First Responsive Design
1. Start designing for mobile screen sizes first
2. Use CSS Grid and Flexbox for responsive layouts
3. Implement touch-friendly interactions
4. Test on actual mobile devices

### Progress Tracking Implementation
1. Create progress tracking service using React context
2. Implement scroll-based progress calculation
3. Use localStorage for persistence
4. Add visual progress indicators

### Code Block Enhancement
1. Use Docusaurus's prism plugin for syntax highlighting
2. Add custom copy button component
3. Implement language detection
4. Add line number support if needed

### Accessibility Implementation
1. Ensure proper heading hierarchy (H1 → H6)
2. Add ARIA labels for interactive elements
3. Implement keyboard navigation support
4. Test with screen readers

## Deployment

### GitHub Pages Deployment
1. Configure `docusaurus.config.js` with proper `baseUrl` and `organizationName/repositoryName`
2. Run the deployment command:
   ```bash
   GIT_USER=<Your GitHub username> npm run deploy
   ```
3. Or set up GitHub Actions for automated deployment

### GitHub Actions Workflow
Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

jobs:
  deploy:
    name: Deploy to GitHub Pages
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: npm

      - name: Install dependencies
        run: npm ci
      - name: Build website
        run: npm run build

      # Popular action to deploy to GitHub Pages:
      # Docs: https://github.com/peaceiris/actions-gh-pages#%EF%B8%8F-docusaurus
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./build
```

## Troubleshooting

### Common Issues
1. **Component not updating after changes**: Clear browser cache and restart dev server
2. **Styles not applying**: Check CSS import order and specificity
3. **Dark mode not persisting**: Verify localStorage implementation
4. **Performance issues**: Check bundle analyzer for large dependencies

### Performance Optimization
1. Use React.memo() for components that render frequently
2. Implement code splitting for large components
3. Optimize images with appropriate formats and sizes
4. Use lazy loading for non-critical content

## Testing Checklist

Before deploying any changes:

- [ ] Mobile responsiveness tested on multiple screen sizes
- [ ] Dark/light mode toggle works correctly
- [ ] All interactive elements work with keyboard navigation
- [ ] Lighthouse performance score is 85+ on mobile
- [ ] WCAG AA contrast compliance verified
- [ ] Code block copy functionality works
- [ ] Progress tracking updates correctly
- [ ] All links and navigation work properly
- [ ] Cross-browser compatibility verified
- [ ] Accessibility tested with screen reader