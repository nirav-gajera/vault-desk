# Vault Desk — UI redesign brief

Implement in the existing Laravel Rust, Inertia, React, and TypeScript site. Prioritize the live homepage, sign-in, and registration routes. Inspect rendered pages, shared layouts, form behavior, CSS entry points, and real route helpers before editing. Rebuild the page compositions and verify the actual application routes with test data.

## Art direction

Use an editorial light canvas paired with a dark navy product showcase. Combine large, tightly spaced typography, vivid blue actions, and actual vault UI with fictional entries. Repeat the dark showcase on authentication pages to make the experience feel like one product. Use an original keyhole or shield mark and Vault Desk wordmark.

| Role | Light | Dark |
|---|---|---|
| Canvas | #F6F7FA | #0B101A |
| Panel | #FFFFFF | #121B2B |
| Text | #111827 | #F3F6FC |
| Muted text | #526078 | #A7B4CA |
| Border | #DCE2EC | #354258 |
| Action | #214FD1 | #A7BCFF |
| On action | #FFFFFF | #101A33 |

Use Geist or the available system sans. Body copy is 16–18px, labels 14–16px, and desktop display type 64–76px with tight tracking and line height near 1.05. Use 38–46px hero type on phones. Choose a 1200px public content width, 32px desktop and 20px mobile gutters, 48px controls, and 10px control radii. Give the showcase a 26px radius, a soft blue radial glow, a faint grid, and a layered shadow behind the preview window. Reserve that treatment for product visuals. Verify focus, contrast, reduced motion, and Light/Dark/System behavior.

## Homepage

1. **Header.** At desktop size, use a 72px bar with brand on the left, Features and Security anchor links in the center, and Sign in plus Create account on the right. Use Open vault for authenticated users. Keep the brand and primary action visible on phones, with an accessible menu if needed.
2. **Hero.** At 1440px, use a 42/58 two-column layout starting about 64px after the header. Left headline: “Your passwords, right where you need them.” Supporting copy: “Save and organize your logins in one encrypted vault. Sign in from another browser to pick up where you left off.” Use Create your vault as the primary action and See how it works as a section link. Keep both calls to action and a recognizable preview visible within the first 900px.
3. **Product showcase.** Build a roughly 500px dark panel with one framed vault window. Include a miniature navigation sidebar, search, three fictional entries, and the selected entry's masked password and copy control. Example entries: Northstar Mail, Fieldnote, and Studio Workspace. Label it as a preview. Build it with React markup and use the same visual tokens as the actual vault. At phone size stack the hero and show a simplified search/list/detail composition that remains legible.
4. **Workflow.** Use “From sign-in to saved login” with three steps: Create your account, Save a login, Find it again. Pair each with a small UI fragment that shows the action.
5. **Feature grid.** Use an asymmetric two-row layout. Make the search preview the widest card, pair it with the password generator, and use the second row for folders/favourites and a 30-day Trash example. On mobile, stack by importance. Show real controls or states inside each preview.
6. **Security and FAQ.** Cover encrypted database storage, signing in from another browser, what happens when browser data is cleared, resetting the account password, and recovering trashed entries. Describe the implemented server-managed encryption model accurately.
7. **Closing CTA and footer.** Use one clear Create account or Open vault action and working links. Use verified features and fictional preview data.

## Sign-in and registration

At widths above 1024px, split the page approximately 54/46. Place the brand and a back-home link in the left pane. Center a 400–420px form column vertically and horizontally beneath that bar. Keep the form on the page canvas. Inset a navy preview panel about 20px from the viewport edges on the right. Use the homepage's glow and grid with less intensity. Keep the visual panel illustrative and out of keyboard navigation.

- **Sign in.** Use “Sign in to Vault Desk” and “Access your saved logins and folders.” Show Email address and Password with an accessible show/hide toggle. Put Forgot password? next to the password label if it fits. Make Sign in full width. Follow with “New to Vault Desk? Create an account.” Use a preview of recent vault entries on the right.
- **Registration.** Use “Create your Vault Desk account” and “Save your first login once your account is ready.” Show Name, Email address, Password, and Confirm password when required. Display the real password requirements near the field. Make Create account full width and follow with “Already have an account? Sign in.” Show a preview of adding the first entry on the right.
- **Mobile and tablet.** Hide the full decorative panel at or below 1024px. Keep the brand first, then the heading, supporting text, form, and alternate account link. Use 20px gutters at phone widths and center the constrained column on tablets. Keep all actions reachable with natural scrolling.
- **Interaction.** Use persistent labels, correct autocomplete attributes, support password managers and paste, and use an accessible labeled toggle. Associate errors with fields. Preserve safe input on failure, show pending feedback, and prevent double submissions. Use the same shell for verification, forgot password, and reset. Connect every form to the existing backend and every link to a real route. Surface verification and password reset feedback clearly.

## Signed-in product

| Surface | Design |
|---|---|
| All Entries | 224–248px sidebar on desktop, toolbar with search and New Entry, list/grid switch, and selected-entry detail pane. |
| Explore and Favourites | Reuse the workspace with a collapsible folder tree or the favourite filter active. Show selection and empty states. |
| Entry details | Display title and website first, then login fields, tags, and notes. Mask passwords by default. Put reveal and copy next to the field. |
| Trash | Show time remaining, Restore, and Permanent Delete. Use labeled confirmations and explain the impact. |
| Generator | Show generated value prominently beside Copy and Regenerate, with settings directly below. |
| Settings | Group account, security, and appearance controls. Use the shared form states. |

Use a drawer or collapsed sidebar on tablets. On phones open entry details in their own view or a full-height sheet. Use accessible focus handling, real loading and error states, and clear announcements for copy/save actions.

## Review gates for Codex

- Capture or inspect the three priority pages before and after at 1440×900 and 390×844 when browser execution is available. Review 768×1024 as well and check at 375px for horizontal overflow. Verify light and dark rendering.
- At desktop width, confirm the homepage has a product preview above the fold and both auth routes have their own purpose-built split layout. At phone width, confirm the hero preview is legible and the auth form takes priority.
- Exercise guest and signed-in navigation, working auth submissions, field errors, loading states, password visibility, recovery links, keyboard traversal, and theme persistence.
- display dashboard in nav bar in place of login/register button if the user hsa already logged in
- Report the actual routes rendered and the sizes and modes checked. Document anything that could not be verified.
- Update README.md and related docs alongside the UI changes. Require future agents to read this file before UI work through AGENTS.md.
