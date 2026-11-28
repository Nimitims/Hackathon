# Design and research guidance inventory

This appendix records the locally installed design and research packages inspected for Show Your Work. Each entry gives its scope and the sections checked. Instruction coverage is grouped by section. A read or listed procedure is not a claim that its script ran or its test passed. Actual page checks belong in DESIGN_NOTES.md.

## Choosing UI libraries

The static site uses HTML, CSS and browser JavaScript. The library lookup starts with the task, checks existing dependencies, and selects one suitable primitive. Base UI covers composite widgets, Sonner covers toasts, Vaul covers drawers, and Motion covers springs or enter/exit choreography. Native select, dialog, form validation, status text and CSS hover already cover the corresponding jobs here. No new framework dependency is justified. The library also lists cmdk for command palettes, input-otp, Leva, NumberFlow, torph, Cobe, Satori, Shiki, Liveline, Recharts, dnd kit, Virtuoso, Zustand, clsx, cva and next-themes. Their specialty controls have no current requirement.

## Conflicts resolved

- Preserve Figma pill shapes, stroke values, casing and surface treatment wherever generic defaults differ.
- Preserve frequent keyboard commands and reduced-motion behavior before adding optional choreography.
- Skip exploratory variation galleries and taste questionnaires. The selected frames and delegated decisions determine this release.
- Existing photos, initials and screen exports meet the identity and work-preview requirements without decorative illustration.

## alignment

Compare card and navigation edges at the reference viewport. Treat optical centering separately from equal padding.

**SKILL.md**

Measured to the pixel, judged by eye · 1. Open the shipped render · 2. Run the measurement · 3. Check the lines · 4. Check the centres · 5. Judge the weight · 6. Report with proof · 7. Fix only when asked · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
- Supporting file inspected: measure.js
- Supporting file inspected: report.html

## animate

Use motion only when a changed state needs explaining. Existing hover feedback is a CSS transition.

**SKILL.md**

Initial Response · Operating Posture · Hard Rules · The Build Sequence · 1. Should this animate at all? · 2. What is the purpose? · 3. Pick the tool — cheapest that works · 4. Pick the properties · 5. Easing and duration — or a spring · 6. Interruption and exit · 7. Reduced motion and pointer gating · Recipes · Never Ship · Output · Tone

**RECIPES.md**

Button press · Dropdown, popover, menu, select · Tooltip · Modal · Drawer / sheet · Toast · Accordion / collapse · Stagger a group entrance · Hold to confirm · Tab indicator with a color transition · Scroll reveal · Drag to dismiss · Masking a crossfade that won't settle · Programmatic, without a library


## animate-expo

Skip Expo recipes. The build runs in a web browser.

**SKILL.md**

Initial Response · Operating Posture · Hard Rules · The Build Sequence · 1. Should this animate at all? · 2. What is the purpose? · 3. Pick the tool — cheapest that works · 4. Pick the properties · 5. Timing or spring · 6. Keep it off the JS thread · 7. Press, not hover · 8. Haptics · 9. Reduced motion and accessibility · Setup that silently breaks motion · 120fps · Recipes · Never Ship · Output · Tone

**RECIPES.md**

Setup the recipes assume · Two worklets you'll need everywhere · Press feedback · Bottom sheet you can drag to dismiss · Swipe to delete a row · Collapsing header on scroll · List entrances · Keyboard-synced UI · Tab / segmented indicator · Screen transitions (Expo Router) · Toast · Firing something once at a threshold


## animation-performance

Keep any navigation or thread transitions off the layout path. Benchmark before claiming a performance gain.

**SKILL.md**

Initial Response · Why This Matters · Operating Posture · Hard Rules · The Symptom Table · The Frame Budget · What You Animate · Where It Runs · React: Don't Animate Through State · Two Traps That Look Correct · `will-change` · Should You Avoid JS Animation? · Workflow · Phase 1: Find what animates · Phase 2: Diagnose · Phase 3: Report


## animation-vocabulary

Use entrance, exit, interruption, hover and selected state precisely in handoff. A separate glossary would add no product value.

**SKILL.md**

Initial Response · Quick Start · Instructions · Examples · Glossary · Entrances & Exits — how elements appear and disappear · Sequencing & Timing — coordinating multiple elements or moments · Movement & Transforms — changing an element's position, size, or angle · Transitions Between States — connecting one state, view, or element to another · Scroll — motion tied to scrolling or navigating between views · Feedback & Interaction — responding to the user's actions · Easing — how speed changes over an animation · Spring Animations — physics-based motion as an alternative to fixed-duration easing · Looping & Ambient Motion — animations that run on their own · Polish & Effects — the small touches that separate good from great · Performance — what keeps motion smooth instead of stuttering · Principles to Know — concepts that guide when and how to animate


## apple-design

Use immediately responsive controls and visible focus. Skip haptics, rubber-banding and platform materials in this desktop-first review workspace.

**SKILL.md**

Initial Response · The Core Idea · 1. Response — kill latency · 2. Direct manipulation — 1:1 tracking · 3. Interruptibility — the single most important principle · 4. Behavior over animation — use springs · 5. Velocity handoff — the seam between drag and animation · 6. Momentum projection — animate to where the gesture is *going* · 7. Spatial consistency — symmetric paths, anchored origins · 8. Hint in the direction of the gesture · 9. Rubber-banding — soft boundaries · 10. Gesture design details (the "feel" checklist) · 11. Frame-level smoothness · 12. Materials & depth — translucency conveys hierarchy · 13. Multimodal feedback — motion + sound + haptics · 14. Reduced motion & accessibility · 15. Typography — optical sizing, tracking, leading · 16. Design foundations — the eight principles · 17. Process · Quick Reference


## ask-sonner

Skip Sonner integration. Form and upload outcomes belong beside their controls, and the project has no React dependency.

**SKILL.md**

Initial Response · Setup · Picking the right call · Recipes · Styling — the escalation ladder · Troubleshooting

**API.md**

`<Toaster />` · `toast()` options · Functions


## audit

Group issues by the underlying component and verify any fix on the actual page. An inventory is distinct from a passed audit.

**SKILL.md**

The report, not the rules · 1. State the scope · 2. Read the project's rules · 3. Run every skill · 4. Merge by root cause · 5. Number the fixes and open the report · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
- Supporting file inspected: report.html
**report.md**

Severity · Shape · Rules for the report


## avatar

Skip animated character drawing. Reviewers use a photo or their initial.

**SKILL.md**

Measured eyes, a body that is never still · 1. Study the reference · 2. Draw the silhouette · 3. Put the eyes on a sphere · 4. Give the whole body life · 5. Make moods from eye shapes · 6. Wire the reactions · 7. Run it from one loop · 8. Prove it on a contact sheet · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
- Supporting file inspected: face.js
- Supporting file inspected: sheet.js

## bots

Skip character, pile and organization-chart construction. No related review task.

**SKILL.md**

Exact physics, only the Bots the user picks · 1. Run the Grok round · 2. Strip what is private · 3. Write one data file · 4. Draw each Bot in its own mark · 5. Build the pile · 6. Build the cards · 7. Lay out the Team page as an org chart · 8. Open it and report · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
**grok.md**

The prompt · What comes back · The published page

- Supporting file inspected: marks.js
- Supporting file inspected: pile.js

## break-ui

Exercise long feedback questions, empty lists, unopenable files, and narrow viewports.

**SKILL.md**

Initial Response · Operating Posture · Hard Rules · Workflow · Phase 1 — Map the surface · Phase 2 — Build the worst case · Phase 3 — Wire the toggle · Phase 4 — Break it · Failure signatures · Truncate, wrap, or clamp · Phase 5 — Report and stop · Phase 6 — Fix on request · Required Output Format · Part 1 — What broke · Part 2 — Decisions for you · Part 3 — What held up · Invocation Variants · Tone

**CATALOG.md**

People and names · Emails, URLs, identifiers · Labels, titles, and copy from data · Numbers and money · Collections · Time · Images and media · States · Environment


## canvas

Skip the Codex Canvas SDK. The actual product canvas is a scrollable browser workspace holding exported screens.

**SKILL.md**

Workflow · 1. Decide whether to use a canvas · 2. Write the canvas · Design guidance · Visual hierarchy · Slop patterns — forbidden · Pre-delivery self-check · Introducing the canvas · Troubleshooting

- Supporting file inspected: sdk/callout-tone-icons.d.ts
- Supporting file inspected: sdk/canvas-tokens.d.ts
- Supporting file inspected: sdk/chart-primitives.d.ts
- Supporting file inspected: sdk/collapsible-section.d.ts
- Supporting file inspected: sdk/dag-layout.d.ts
- Supporting file inspected: sdk/diff-view.d.ts
- Supporting file inspected: sdk/form-primitives.d.ts
- Supporting file inspected: sdk/hooks.d.ts
- Supporting file inspected: sdk/index.d.ts
- Supporting file inspected: sdk/swatch.d.ts
- Supporting file inspected: sdk/theme.d.ts
- Supporting file inspected: sdk/todo-list.d.ts
- Supporting file inspected: sdk/ui-primitives.d.ts
- Supporting file inspected: sdk/ui-primitives.test.d.ts
- Supporting file inspected: sdk/usage-bar.d.ts

## choreograph

Check thread arrival and panel changes in context. No decorative stagger on frequently used lists.

**SKILL.md**

Initial Response · Operating Posture · Hard Rules · Step 1 — Cast the Elements · Step 2 — Pick the Relationship for Each Pair · Together, by default · Overlap: the stagger · Sequence: when to wait · Step 3 — Sync Secondary Motion to the Moment That Matters · Step 4 — Adapt Timing to What Changed · Step 5 — Direction and Exits · Interruption · Attention Loops · Reduced Motion · Implementation · Workflow · Required Output Format · Part 1 — Timeline · Part 2 — What doesn't move, and why · Part 3 — Feel check · Tone

**RECIPES.md**

Overlap: CSS stagger with a delay variable · Overlap: Motion variants with a non-uniform stagger · Together: remove the exiting element from the flow · Together: crossfade views in a resizing container · Direction-aware steps · Sequence: one draw after another · Sequence: morph between two rich states with a crossfade · Carry: steer a shared layout animation through its parent · Imperative orchestration (`useAnimate`)


## color

Use Figma semantic colors for canvas, surfaces, accent, muted text, borders, and focus. Check contrast on the final composite surface.

**SKILL.md**

Ratios are exact, measured on screen · Body text clears 4.5:1 · Field edges and icons clear 3:1 · Measure the colour on screen · Text over images takes a scrim · Components use role tokens · Neutrals on surfaces are translucent · Dark mode is its own palette · The accent marks action · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
- Supporting file inspected: contrast.js

## copy

Give actions short, specific labels and states a recovery path. Keep original Figma capitalization.

**SKILL.md**

Casing and punctuation are exact · Labels take Title Case · As few words as still say what happens · Plain names, never ids · One line of description or none · Status matches the moment · No em dashes, no ellipses · The pair · Reporting

- Supporting file inspected: agents/openai.yaml

## deconstruct

Keep existing recording and reply behavior. A frame-by-frame teardown applies only if changing their timing.

**SKILL.md**

Every frame accounted for · 1. Capture the real motion · 2. Name the states and events · 3. Split each transition into tracks · 4. Drive it from one clock · 5. Build the viewer · 6. Compare at slow speed · 7. Hand back the data · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
- Supporting file inspected: viewer.html

## defaults

Prefer native interactive elements, focus return and validation. Figma stroke, pill and shadow decisions override generic house styling.

**SKILL.md**

Tokens first, then these values · Scroll edges fade · Shadows are never cut off · Code and tables scroll, never wrap · Overlays keep their scroll · Sticky chrome keeps its edge · Floating surfaces take a ring, not a border · Shadows are layered and fall one way · Content images take a faint outline · Cards never nest · Rounded, not pill · No decoration · The theme reaches the browser · Focus rings for the keyboard only · Dialogs hold focus · Targets are at least 24px · Controls say what they are · Links are links · State lives in the URL · Zoom stays on · Taps feel native · Hover styles need a hover pointer · Full-height layouts use dynamic units · Content clears the notch · Controls are not selectable · Hotkeys stay out of inputs · Enter submits · Fields accept what people paste · Fields ask for the right keyboard · Labels share the hit area · Forms validate on submit · Busy buttons keep their label · Destructive actions can be undone · Numbers line up · Headings balance, paragraphs wrap pretty · Text renders crisp · Inline code sits smaller · Truncation has a way back · Layouts survive real data · Numbers, dates and plurals follow the locale · Updates announce themselves · Waits show feedback at once · Sound confirms, never alone · One dialog at a time · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
**recipes.md**

Scroll fade · Room for shadows · Sideways scroll · Layered shadow · Raised on hover · Image outline · Theme switch · Hit area · Mobile baseline · Hotkey guard · Loading delay · Sound


## emil-design-eng

Prioritize immediate keyboard actions, unobtrusive motion, reusable controls and reduced-motion support.

**SKILL.md**

Initial Response · Core Philosophy · Taste is trained, not innate · Unseen details compound · Beauty is leverage · Review Format (Required) · The Animation Decision Framework · 1. Should this animate at all? · 2. What is the purpose? · 3. What easing should it use? · 4. How fast should it be? · Perceived performance · Spring Animations · When to use springs · Spring-based mouse interactions · Spring configuration · Interruptibility advantage · Component Building Principles · Buttons must feel responsive · Never animate from scale(0) · Make popovers origin-aware · Tooltips: skip delay on subsequent hovers · Use CSS transitions over keyframes for interruptible UI · Use blur to mask imperfect transitions · Animate enter states with @starting-style · CSS Transform Mastery · translateY with percentages · scale() scales children too · 3D transforms for depth · transform-origin · clip-path for Animation · The inset shape · Tabs with perfect color transitions · Hold-to-delete pattern · Image reveals on scroll · Comparison sliders · Gesture and Drag Interactions · Momentum-based dismissal · Damping at boundaries · Pointer capture for drag · Multi-touch protection · Friction instead of hard stops · Performance Rules · Only animate transform and opacity · CSS variables are inheritable · Motion hardware acceleration caveat · CSS animations beat JS under load · Use WAAPI for programmatic CSS animations · Accessibility · prefers-reduced-motion · Touch device hover states · The Sonner Principles (Building Loved Components) · Cohesion matters · The opacity + height combination · Review your work the next day · Asymmetric enter/exit timing · Stagger Animations · Debugging Animations · Slow motion testing · Frame-by-frame inspection · Test on real devices · Review Checklist


## find-animation-opportunities

Introduce a transition only if it helps a reviewer track a change in location or status.

**SKILL.md**

Initial Response · Operating Posture · Hard Rules · The Gate · 1. Frequency — how often will a user see this? · 2. Purpose — why does this animate? · 3. Speed — can it stay inside budget? · 4. Function — does motion help or hinder here? · Where to Hunt · Workflow · Required Output Format · Part 1 — Opportunities table · Part 2 — Rejected candidates (REQUIRED) · Part 3 — Verdict · Tone


## frames

Use profiling for a measured delay or dropped-frame report. A successful navigation check alone says nothing about frame rate.

**SKILL.md**

A trace, never a feeling · 1. Name the interaction · 2. Record it · 3. Read the budget · 4. Find the cause · 5. Trace the fix · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
- Supporting file inspected: observe.js

## gather

Start with supplied Figma and workflow references. The owner asked for research without a separate visual-reference board.

**SKILL.md**

Evidence for a choice, not a style to copy · 1. Name the brief · 2. Start with what the user gave · 3. Ask which sources to use · 4. Search every picked source at once · 5. Collect into one board · 6. Look at every reference · 7. Act on what comes back · 8. Save what the user keeps · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
- Supporting file inspected: board.html
- Supporting file inspected: collect.mjs
**sources.md**

Which sources · Queries · Candidates · Board · What the user gave · Live capture · Pond · marked.dev · Sites in the browser · Mobbin


## gestures

Keep scroll native and provide a button alternative to pointer-only gestures. No new custom drawer interaction.

**SKILL.md**

First decision: build it, or use a solution that exists? · The two phases of every gesture · Track phase rules · Release phase rules · Interruptibility is non-negotiable · Linked values · Motion drag props · Sheets without springs: the Vaul curve · Spatial consistency · Hold gestures are asymmetric · Touch checklist · Reduced motion · When it still feels wrong


## icons

Reuse the existing supplied sidebar, avatar and project assets. Retain accessible text for icon-only navigation.

**SKILL.md**

Nothing is drawn until the set is measured · 1. Draw only what the set lacks · 2. Measure the whole set · 3. Draw on the set's grid · 4. Correct what the eye sees · 5. Write every new icon in the morph form · 6. Build outline and filled from one skeleton · 7. Lint every icon against the spec · 8. Read the set on one sheet · 9. Match the project's icon component · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
- Supporting file inspected: sheet.html

## improve-animations

Inspect existing CSS and reduced-motion branches before proposing an animation change.

**SKILL.md**

Initial Response · Operating Posture · Hard Rules · Workflow · Phase 1 — Recon (always first) · Phase 2 — Audit (parallel) · Phase 3 — Vet, prioritize, confirm · Phase 4 — Write plans · Invocation Variants · Tone

**AUDIT.md**

1. Purpose & frequency · 2. Easing & duration · 3. Physicality & origin · 4. Interruptibility · 5. Performance · 6. Accessibility · 7. Cohesion & tokens · 8. Missed opportunities

**PLAN-TEMPLATE.md**

Problem · Target · Repo conventions to follow · Steps · Boundaries · Verification · Notes for the plan author


## invariants

Check owner/reviewer distinctions, notification read state, submission guards and the relationship between saved project and its screens.

**SKILL.md**

Every rule traced to a line · 1. Group the flags that move together · 2. Write the machine each group implies · 3. Collapse each group into one status · 4. Find what the code assumes · 5. Name where each rule is enforced · 6. Enforce once, at the edge · 7. Number the findings · The pair · Reporting

- Supporting file inspected: agents/openai.yaml

## keyboard

Test Tab and reverse Tab, Enter, Space and Escape across menus, forms, navigation and the comment composer.

**SKILL.md**

Every stop pressed, never read from the code · 1. Load the recorder · 2. Walk forward, then back · 3. Reach every control · 4. Operate each control · 5. Open and close each overlay · 6. Remove something, then find focus · 7. Report the walk · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
- Supporting file inspected: tabstops.js

## lab

A component inspection route is optional developer tooling. Do not ship a variant picker on the dashboard.

**SKILL.md**

Every state open, nothing faked · 1. Find the states · 2. Build one route · 3. Force states open · 4. Link each entry to its source · 5. Open it · 6. Keep it out of the release · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
- Supporting file inspected: lab.js

## learn-taste

Record recurring decisions in DESIGN_NOTES.md. Preserve the owner's Figma pills and separate hover sample.

**SKILL.md**

Hard Rules · Workflow · Phase 1: Collect corrections · Phase 2: Filter · Phase 3: Generalize and find the why · Phase 4: Decide where it goes · Surfaces · Phase 5: Report and stop · Phase 6: Write on approval · Required Output Format · Rules to add · Needs your answer · Conflicts · Make it a check · Skipped · Invocation Variants


## match

Measure against the actual design-system components and compare equivalent viewport sizes. No exact-match claim without a reference comparison.

**SKILL.md**

One to one means exact values · 1. Open the real source · 2. Read the values · 3. Inventory the states · 4. Copy the named part · 5. Compare side by side · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
- Supporting file inspected: compare.html

## mobile-native

Use dynamic viewport height, zoom, safe-area clearance and touch-friendly controls; check that the active field stays reachable.

**SKILL.md**

Initial Response · Operating Posture · Hard Rules · The Symptom Table · The Fixes · 1. Hover state stuck after tap · 2. Gray/blue flash on tap · 3. Layout has the wrong height · 4. Page zooms into the input · 5. Tap feels laggy · 6. Pull-to-refresh hijacks scroll · 7. Content stops at the notch · 8. Long-press selects button text · 9. Carousel scrolls vertically · 10. Status bar color doesn't match · 11. Right in Chrome, wrong on phone · Baseline · Never Ship · Output · Tone


## motion

Keep interactions interruptible and honor reduced motion. Skip blur, elaborate paths and sound when they do not help review.

**SKILL.md**

Durations and curves are exact · App chrome fades · Entrances do not replay · Name the properties you animate · Toggled state transitions, keyframes run once · Motion starts where it comes from · Nothing grows from zero · Gestures use springs · Flicks dismiss, edges resist · Every gesture has a button · Easing fits the change · Closes are faster than opens · Motion stays under 300ms · Frequent actions do not animate · Tooltips wait once · Icons cross-fade when they swap · Blur bridges a cross-fade · Motion blur only where the eye cannot follow · The blur sits on what moves · Echo draws the streak · Curves pass a path · Custom techniques undo everything · Presses scale lightly · Exits need a presence boundary · Size follows content from a second element · Reduced motion removes movement · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
**recipes.md**

Route transitions · Curves and durations · Drag release · Flick to dismiss · Icon swap · Icon morph · Exits · Container bounds · Motion blur · Motion blur by hand · Custom technique · Checking motion blur


## origin

Skip desktop-app installation and login. The deploy target is the existing Sites web project.

**SKILL.md**

Platform check first · 1. Detect the current state · 2. Install · 3. Authenticate · 4. Recover from known failures · Useful commands once working · Hard limits


## pick-ui-library

Check existing primitives, then the recommended library by job. Native buttons, selects and dialogs fit this dependency-free static app.

**SKILL.md**

Initial Response · How to use this · The list · UI components & primitives · Motion & visuals · Charts · Interaction & performance · State & styling · Common mismatches to catch


## prototype

Use realistic work and connected flows in the existing prototype. A visitor-facing experiment switcher is outside this release.

**SKILL.md**

Initial Response · Operating Posture · Hard Rules · Workflow · Phase 1 — Scope · Phase 2 — Recon · Phase 3 — Choose directions · Phase 4 — Build the picker harness · Phase 5 — Verify and hand off · Phase 6 — Promote on selection · Invocation Variants · Tone

**PICKER.md**

Markup · Styles · Rules · Behavior contract · Reference wiring


## remove-animations

Remove gratuitous motion from repeated actions, keyboard input and reduced-motion rendering.

**SKILL.md**

Initial Response · Operating Posture · Hard Rules · The Gate · Reducing · Where to Hunt · Removal Hazards · Cleanup · Workflow · Required Output Format · Part 1 — Removed and reduced · Part 2 — Kept (REQUIRED) · Part 3 — Cleanup and verdict · Tone


## research

Use creator and reviewer goals, existing code and first-party competitor evidence to choose flows. Differentiate observed practices from assumptions.

**SKILL.md**

0. Frame it before spawning anything · 1. Choose directions · 2. Write the briefs · 3. Run · 4. Synthesise and choose · 5. Verify before every report · 6. Report · Red flags

**references/briefs.md**

Who sees it differently · Shared context block (paste at the top of every brief in a round) · 1. Ecosystem survey ("how do others do it") · 2. What we build on (library, spec, API internals) · 3. Measure and prototype · 4. Our own conventions (internal audit) · 5. Real usage (consumer or data audit) · 6. The craft or physics domain · 7. External references with a quality bar · 8. Variant fork (divergent exploration) · 9. Independent verification of a claim

**references/verify.md**

Acceptance list · The gate and CI · Measuring · Claims · Adversarial reviewers · Cleanup


## restraint

Keep discoverability, feedback context and response actions. Remove duplicate navigation and repeated prompts.

**SKILL.md**

Build the ask · Nothing beside the ask · No feedback the screen already gives · The smallest build that works · No defensive code before release · Remove means delete · Comments state constraints or go · The pair · Reporting

- Supporting file inspected: agents/openai.yaml

## reuse

Search shipped controls and Figma tokens before introducing a primitive. Repeat interaction patterns consistently across pages.

**SKILL.md**

A duplicate is a finding · The project's parts come first · Shipped components stay as shipped · One style per kind of thing · Fix it once, in the primitive · Then a library or the platform · Read the docs before the props · Icons from the set, at native size · The pair · Reporting

- Supporting file inspected: agents/openai.yaml

## review-animations

Check purpose, timing, interruption, reduced motion and rendering cost. Do not claim telemetry from a visual comparison.

**SKILL.md**

Initial Response · Operating Posture · The Ten Non-Negotiable Standards · Aggressive Escalation Triggers · Remedial Preference Hierarchy · Required Output Format · Part 1 — Findings table (REQUIRED) · Part 2 — Verdict (REQUIRED)

**STANDARDS.md**

Should it animate? (frequency table) · Easing · Duration · Physicality · Springs · Interruptibility · Asymmetric timing · Performance · Transforms & clip-path · Gestures & drag · Masking imperfect crossfades · Stagger · Accessibility · Debugging (recommend in reviews when feel is uncertain) · Cohesion


## rule

Capture repeat corrections once in the decision log, then check equivalent controls across views.

**SKILL.md**

Twice is a rule · 1. Read what exists · 2. Write the pair · 3. Keep it short · 4. Give it one home · 5. Sweep the code · The pair · Reporting

- Supporting file inspected: agents/openai.yaml

## scope

Preserve existing workspace behavior; changes to navigation or empty states need a concrete user task.

**SKILL.md**

The smallest reading wins · Every ask gets an answer · The named element and nothing around it · Earlier instructions still stand · What worked keeps working · Unshipped work is done now · An explanation is the answer · The pair · Reporting

- Supporting file inspected: agents/openai.yaml

## sketchbook

Skip daily exploratory tiles. The current task is a connected implementation of selected designs.

**SKILL.md**

Counts and the stack are exact · 1. Read the project · 2. Read the taste file · 3. Generate the batch · 4. Show one gallery · 5. Open it · 6. Save the choice · 7. Suggest a clip · The pair · Reporting

- Supporting file inspected: agents/openai.yaml

## verify

Check the real app at the user’s entry points with interactive test evidence. Mark everything untested explicitly.

**SKILL.md**

A build is not evidence · 1. See the problem first · 2. Look where the user will look · 3. Find the cause on a repeat report · 4. Report what you saw · The pair · Reporting

- Supporting file inspected: agents/openai.yaml

## viewports

Check reference desktop size, narrow phone, wrapping, overflow, scroll reachability and keyboard focus visibility.

**SKILL.md**

Every width rendered, none inferred · 1. Read the breakpoints · 2. Render each width · 3. Measure each render · 4. Tap at touch widths · 5. Shorten the height · 6. Double the text · 7. Report by width · The pair · Reporting

- Supporting file inspected: agents/openai.yaml
- Supporting file inspected: overflow.js

## walkthrough-artifacts

Capture representative desktop and phone states as evidence. Do not treat source or a successful build as a visual comparison.

**SKILL.md**

When to Use · What makes a good test artifact · Creating an artifact · Screenshot artifacts · Video artifacts · Saving an artifact · Details


