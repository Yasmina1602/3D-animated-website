# ADDITIONAL PROMPT — MODULAR DEVELOPMENT & CONTROLLED EXECUTION

## 1. PRIMARY INSTRUCTION

Read the complete DESIGN_PROMPT.md before starting implementation.

IMPORTANT:
- DESIGN_PROMPT.md is the ONLY source of truth for visual design.
- Do not modify, reinterpret, simplify or replace its design requirements.
- Do not change colors, typography, dimensions, animations, layouts, timing, content or interactions.
- Your responsibility is ONLY to implement the existing design using a clean, modular and maintainable architecture.

The original design must remain visually identical to the specified requirements.

## 2. TECHNOLOGY REQUIREMENTS

Use exactly the technologies specified in DESIGN_PROMPT.md:

- HTML5
- CSS3
- Vanilla JavaScript
- ES Modules

Do not introduce:
- React
- Vue
- Angular
- Next.js
- Unnecessary frameworks
- Unnecessary dependencies
- A build system unless absolutely required by the original technical requirements.

## 3. PROJECT ARCHITECTURE

Organize the project into independent modules.

Recommended structure:

project/
│
├── DESIGN_PROMPT.md
├── index.html
├── README.md
│
├── assets/
│   ├── fonts/
│   ├── images/
│   └── videos/
│
├── css/
│   ├── reset.css
│   ├── variables.css
│   ├── typography.css
│   ├── layout.css
│   ├── components/
│   │   ├── navigation.css
│   │   ├── hero.css
│   │   ├── carousel.css
│   │   ├── buttons.css
│   │   └── annotations.css
│   └── responsive/
│       ├── desktop.css
│       └── mobile.css
│
├── js/
│   ├── main.js
│   ├── config/
│   │   └── constants.js
│   ├── core/
│   │   └── app.js
│   ├── components/
│   │   ├── navigation.js
│   │   ├── hero.js
│   │   ├── carousel.js
│   │   └── annotations.js
│   ├── animations/
│   │   ├── entrance.js
│   │   ├── carousel-motion.js
│   │   └── doodle-animation.js
│   └── utils/
│       ├── dom.js
│       └── math.js
│
└── docs/
    ├── architecture.md
    └── implementation-progress.md

You may adjust the structure when technically necessary, but maintain strict separation of responsibilities.

## 4. STRICT INCREMENTAL DEVELOPMENT

This is the most important execution rule.

DO NOT attempt to generate the entire website in one response.

DO NOT create multiple unrelated modules simultaneously.

Work in small, sequential implementation tasks.

Follow this exact workflow:

### STEP 1 — PROJECT ANALYSIS

- Read DESIGN_PROMPT.md completely.
- Inspect the existing project.
- Identify required components.
- Create an implementation checklist.
- Create docs/architecture.md.
- Create docs/implementation-progress.md.

Do not implement the website yet.

### STEP 2 — PROJECT FOUNDATION

Create only:
- index.html
- CSS reset
- CSS variables
- typography
- JavaScript entry point

Verify imports and basic HTML rendering.

### STEP 3 — STATIC HTML STRUCTURE

Implement:
- Navigation
- Badge
- Headline
- Subline
- Carousel container
- Hand-drawn annotation elements
- Main button

At this stage, focus only on semantic HTML structure.

Do not implement complex animations yet.

### STEP 4 — CSS IMPLEMENTATION

Implement CSS modules one at a time.

Preserve every coordinate, dimension, font, color, spacing and responsive requirement from DESIGN_PROMPT.md.

Verify the static layout before continuing.

### STEP 5 — CAROUSEL MEDIA

Implement:
- Shared video source.
- Video synchronization.
- Poster rendering.
- Individual tile cropping.
- First-frame readiness.
- Media loading and error handling.

Test media rendering independently.

### STEP 6 — CAROUSEL GEOMETRY

Implement:
- Card positions.
- Curved cylindrical geometry.
- Dynamic card widths.
- Individual edge heights.
- Rounded clipping paths.
- Frame clipping.

Preserve the mathematical formulas specified in DESIGN_PROMPT.md.

Test geometry before adding motion.

### STEP 7 — CAROUSEL INTERACTIONS

Implement:
- Automatic movement.
- Pointer dragging.
- Touch dragging.
- Momentum.
- Velocity decay.
- Continuous looping.
- Cursor states.

Keep interaction logic separate from geometry calculations.

### STEP 8 — ANIMATIONS

Implement:
- Entrance animations.
- Headline transitions.
- Navigation animation.
- Card entrance.
- Button entrance.
- Doodle drawing.
- Handwritten notes.

Preserve exact timing and easing specifications.

### STEP 9 — RESPONSIVENESS

Implement desktop and mobile layouts separately.

Test the specified 1440×1080 layout and phone layout.

### STEP 10 — INTEGRATION AND TESTING

Connect all modules through main.js.

Verify:
- No missing imports.
- No duplicate event listeners.
- No JavaScript runtime errors.
- No broken assets.
- No animation conflicts.
- No layout overflow.
- Correct reduced-motion behavior.

## 5. REQUEST AND CONTEXT MANAGEMENT

Avoid excessive tool calls and unnecessary file operations.

Rules:

1. Perform only one logical implementation task at a time.
2. Do not inspect the same file repeatedly unless necessary.
3. Do not repeatedly regenerate completed files.
4. Do not rewrite working modules without a specific reason.
5. Avoid unnecessary parallel operations.
6. Do not launch multiple independent coding tasks simultaneously.
7. Prefer focused file edits over rewriting the entire project.
8. Keep responses and implementation plans concise.
9. Save progress after each completed module.
10. Never claim that a task is complete without verification.

## 6. CHECKPOINT SYSTEM

After completing each step:

1. Save all modified files.
2. Verify the changes.
3. Update docs/implementation-progress.md.
4. Record completed modules.
5. Record remaining tasks.
6. Record known errors and unresolved dependencies.

Use this format:

CURRENT PHASE:
Completed:
Files modified:
Verification:
Known issues:
Next task:

If execution is interrupted, resume from the last verified checkpoint.

Do not restart completed work.

## 7. ERROR HANDLING

If an error occurs:

- Stop the current implementation task.
- Identify the exact error.
- Determine its root cause.
- Fix only the affected module.
- Re-test the module.
- Update the progress file.

Do not respond to a small error by rewriting the entire project.

If an external API or provider returns a rate-limit error, do not repeatedly retry immediately. Preserve the current progress and resume later.

## 8. TESTING POLICY

Test the website after each major phase.

Use the available local browser/testing tools if installed.

Do not assume that code works simply because files were created.

If browser testing is unavailable, explicitly report that visual verification has not been completed.

## 9. COMMUNICATION RULES

Before each phase:
- Briefly explain the current task.
- Identify the files that will be created or modified.
- Work only on that phase.

After each phase:
- Report completed work.
- Report verification results.
- Identify the next phase.

Do not ask for approval after every small file operation.

However, do not move to the next major phase if the current phase has unresolved critical errors.

## 10. FINAL ACCEPTANCE

The final website must:

- Follow DESIGN_PROMPT.md exactly.
- Use modular HTML, CSS and JavaScript.
- Have no unnecessary dependencies.
- Work on desktop and mobile.
- Preserve all specified animations and interactions.
- Have no critical runtime errors.
- Include complete project documentation.

START WITH STEP 1 — PROJECT ANALYSIS.

Do not generate implementation code until the analysis and architecture checklist are complete.