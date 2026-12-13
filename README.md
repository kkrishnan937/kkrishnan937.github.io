# Business analysis portfolio website

[Live portfolio](https://kkrishnan937.github.io/)

Static portfolio source for ShopStack cart review and Municipal Enquiry AI Assessment. The project repositories remain the evidence sources.

- `index.html`: introduction, selected projects and approach.
- `shopstack.html`: cart-review case study.
- `municipal.html`: enquiry-assessment case study.
- `assets/`: shared styling, mobile navigation and retained project images.

Preview from this directory with `node preview-server.cjs`, then open `http://127.0.0.1:8771/`. No application model, dataset or acceptance test is run by this site. The buildless files can be served from the root of a GitHub Pages repository.

Images are copies of existing project evidence, not new test executions. Scope, contribution and evidence limitations are stated on the project pages.

## Redesign

Run the preview over HTTP so browser modules load correctly. The optional PORT environment variable overrides port 8771. No package install or build is needed.

- The homepage renders the lifecycle as SVG and HTML links. On first input, while motion is allowed, assets/hero.js progressively enhances it using the local Three.js 0.160.1 module. The animation pauses when hidden or off screen. Data saver and reduced-motion users keep the SVG.
- assets/site.js enhances the lifecycle and workflow articles, navigation, theme and dashboard. The municipal results table supplies the counts. Update the homepage summary and supporting narrative if those results change.
- assets/style.css contains both palettes, responsive rules and reduced-motion handling. Font files are Latin variable subsets of Inter and Space Grotesk from Fontsource. Their OFL licences and the Three.js MIT licence accompany the assets.
- Test links, mobile menu and Escape, keyboard focus, animation pause, both themes, reduced motion, and the three dashboard measures before publication. Keep limitations and project disclosures beside the supporting evidence.
