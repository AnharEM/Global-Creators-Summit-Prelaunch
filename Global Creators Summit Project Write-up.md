# Building the Global Creators Summit Website with AI

I built the prelaunch website for the 2027 Global Creators Summit. Visitors can explore the programme, read the FAQs, subscribe to official updates, apply to become a Founding Participant, or contact the organisers. The site combines a visual introduction to the summit with clear paths to each of those actions.

## Development workflow

I used AI tools to help implement features and refine them across small, versioned releases. Once the core pages and forms were in place, I used focused releases to improve specific parts of the experience. The opening sequence, for example, went through several mobile timing and image updates. I also refined form validation and shared confirmation messages so visitors could understand what happened after submitting.

## Technical decisions

I built the frontend with React and Vite, using GSAP and Lenis for scroll-driven motion. I added responsive WebP variants for the hero artwork and the summit memento so browsers could select images sized for the display. The build also prerenders pages so their content can be served as HTML.

For submissions, I used a Cloudflare Pages Function to verify reCAPTCHA responses and relay accepted entries to Google Apps Script. The script records each submission in the appropriate tab of a private Google Sheet and sends an email notification. The site confirms receipt once the entry has been saved, so confirmation reflects what happened to the submission even if the notification email fails.

## Verification

The production build completed successfully with `npm run build`. Vite flagged one JavaScript chunk over 500 kB after minification, which identified a specific area for future performance work. I documented an end-to-end check for all three forms that uses sample submissions and checks for the corresponding spreadsheet rows and email notifications.
