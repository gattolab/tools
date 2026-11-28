# Task: Redesign Existing Web into a Developer Toolbox

## Objective

Redesign and extend the existing web application into a unified Developer Toolbox.

The project currently has an existing URL Shortener with both Web UI and API. Preserve all existing functionality, especially the URL Shortener and its API integration.

The goal is to transform the existing web application into a clean, modern, and highly usable multi-tool workspace without creating a separate application.

**Primary UX goals:**
- Minimize clicks and navigation steps.
- Make switching between tools fast and intuitive.
- Keep the interface clean and uncluttered.
- Provide a consistent interaction pattern across all tools.
- Make frequently used tools immediately accessible.
- Prioritize desktop usability while maintaining responsive mobile support.

---

## 1. First: Inspect Existing Project

Before making any changes:

1. Inspect the existing repository structure and identify the frontend framework, UI library, styling approach, and routing system.
2. Review the existing URL Shortener implementation, API endpoints, components, and data models.
3. Identify reusable components and existing design conventions.
4. Understand the current authentication, if any, and preserve its behavior.
5. Identify existing tests and build/lint commands.

Do not replace the existing technology stack or introduce unnecessary dependencies.

Do not rewrite the URL Shortener or its API unless strictly necessary.

After inspection, implement the redesign using the existing architecture and conventions.

---

## 2. Application Layout & Navigation

### Left Sidebar Navigation

Replace the existing navigation/menu structure with a collapsible left sidebar.

Requirements:

- Sidebar is positioned on the left side.
- Support expanded and collapsed states.
- Expanded state displays icons and tool names.
- Collapsed state displays icons only.
- Show tooltips when hovering over icons in collapsed mode.
- Provide a clear toggle button.
- Preserve the selected/active tool state visually.
- Switching between tools should require only one click.
- Sidebar should remain accessible and consistent across all tool pages.
- Persist sidebar expanded/collapsed preference locally.
- On mobile, use a slide-out drawer instead of permanently occupying screen space.

### Navigation Structure

Use the following exact menu items and ordering:

1. URL Shortener
2. JSON Formatter
3. JSON Diff
4. Password Generator
5. Base64
6. JWT Decoder
7. Case Converter
8. YAML Validator

URL Shortener is an existing feature and must remain fully functional.

Use appropriate icons for each tool.

Do not introduce additional menu items or categories in this task.

### Main Content Area

- Display the selected tool in the main content area.
- Keep the sidebar persistent while navigating between tools.
- Avoid unnecessary full-page reloads.
- Use a consistent page header containing the tool name and a concise description.
- Keep tool interfaces focused on their primary function.
- Ensure content uses available screen width efficiently.
- Avoid excessive cards, borders, whitespace, or decorative elements.

---

## 3. Tool Requirements

### 3.1 JSON Formatter

Features:
- Format / Pretty Print JSON.
- Minify JSON.
- Validate JSON syntax.
- Syntax highlighting.
- Display parsing errors with useful line and column information when available.
- Copy formatted output.
- Clear input and output.
- Support large JSON payloads reasonably well.

UX:
- Use a two-panel input/output layout on desktop.
- Provide clear Format and Minify actions.
- Make it easy to paste JSON and immediately format it.
- Provide a convenient copy button for output.
- Consider a keyboard shortcut for formatting.

### 3.2 JSON Diff

Features:
- Compare two JSON documents.
- Highlight added, removed, and modified values.
- Support nested objects and arrays.
- Validate both inputs before comparison.
- Display meaningful differences rather than comparing raw text only.
- Provide a clear/reset action.

UX:
- Display two input panels side by side.
- Provide a prominent Compare action.
- Display results in an easy-to-understand diff view.
- Clearly distinguish added, removed, and modified values.
- Keep both source documents accessible while viewing results.

### 3.3 Password Generator

Features:
- Configurable password length.
- Uppercase letters.
- Lowercase letters.
- Numbers.
- Symbols.
- Option to exclude ambiguous characters.
- Generate one or multiple passwords.
- Copy generated password.
- Use cryptographically secure random generation (Web Crypto API).

UX:
- Make the generated password the primary visual element.
- Provide easy-to-use controls for password configuration.
- Regenerate with one click.
- Display password strength as informational feedback, not as a security guarantee.
- Ensure generated passwords are never transmitted to the backend.

### 3.4 Base64

Features:
- Encode text to Base64.
- Decode Base64 to text.
- Support UTF-8 and Unicode correctly.
- Handle invalid Base64 input gracefully.
- Copy output.
- Clear input/output.
- Provide an easy Encode / Decode mode switch.
- Allow swapping input and output where applicable.

UX:
- Keep the interface simple.
- Use a two-panel input/output layout.
- Make Encode and Decode actions immediately accessible.
- Clearly display validation errors.

### 3.5 JWT Decoder

Features:
- Decode JWT Header and Payload.
- Display token expiration (`exp`) in readable date/time format.
- Display issued-at (`iat`) and not-before (`nbf`) when present.
- Indicate whether the token is expired, valid by time, or not yet valid.
- Display standard claims in a readable format.
- Handle malformed tokens gracefully.
- Copy Header and Payload independently.

Security:
- This tool only decodes JWT content.
- Do not claim to verify JWT signatures.
- Do not send tokens to the backend.
- Clearly indicate that decoding does not establish token authenticity.

UX:
- Provide a prominent token input field.
- Display Header and Payload in separate formatted JSON panels.
- Show expiration status clearly.
- Highlight important time-related claims.

### 3.6 Case Converter

Support conversion between:

- camelCase
- PascalCase
- snake_case
- SCREAMING_SNAKE_CASE
- kebab-case
- SCREAMING-KEBAB-CASE
- lowercase
- UPPERCASE
- Title Case
- Sentence case

Features:
- Convert text between formats.
- Support multiline input.
- Copy converted output.
- Clear input.
- Preserve reasonable word boundaries when converting.
- Handle spaces, underscores, hyphens, and mixed-case input.

UX:
- Make the conversion target easy to select.
- Display the converted result immediately.
- Avoid unnecessary confirmation dialogs or extra steps.

### 3.7 YAML Validator

Features:
- Validate YAML syntax.
- Display useful parsing errors with line and column information when available.
- Syntax highlighting.
- Format/normalize YAML where supported.
- Convert YAML to JSON.
- Convert JSON to YAML.
- Copy output.
- Clear input.

UX:
- Use a two-panel editor layout where appropriate.
- Provide clear Validate and Convert actions.
- Display validation status prominently.
- Make error locations easy to identify.

---

## 4. Shared UX & Interaction Standards

All tools should follow a consistent interaction pattern.

### Common Controls

Where applicable, provide:
- Copy
- Clear
- Download
- Swap
- Format
- Validate
- Reset

Do not show irrelevant controls for tools that do not support them.

### Keyboard Shortcuts

Implement useful keyboard shortcuts where appropriate:

- `Ctrl/Cmd + K`: Open tool search / command palette.
- `Ctrl/Cmd + Enter`: Execute the primary tool action.
- `Ctrl/Cmd + Shift + C`: Copy output when applicable.
- `Esc`: Close dialogs, command palette, or mobile sidebar.

Avoid overriding standard browser shortcuts unexpectedly.

### Command Palette

Provide a searchable command palette accessible through `Ctrl/Cmd + K`.

Requirements:
- Search tools by name.
- Navigate results using arrow keys.
- Enter to open the selected tool.
- Escape to close.
- Show tool icons and names.
- Keep it lightweight and fast.

This should make switching between tools possible without interacting with the sidebar.

### State Management

- Preserve user input when switching between tools during the current session.
- Avoid unnecessary resets when navigating between tools.
- Use local storage for non-sensitive UI preferences where appropriate.
- Do not persist sensitive content such as passwords or JWT tokens by default.
- Avoid storing sensitive tool input in browser history or URLs.

---

## 5. Visual Design Direction

Use a modern developer-focused interface.

Design principles:
- Minimalist.
- Clean typography.
- Clear visual hierarchy.
- Comfortable spacing.
- Consistent component styling.
- Subtle borders and separators.
- Good contrast.
- Professional light and dark themes.

Avoid:
- Excessive gradients.
- Oversized decorative cards.
- Unnecessary animations.
- Excessive whitespace.
- Too many clicks to perform common operations.
- Different UI patterns for similar tools.

Prefer a compact workspace that maximizes usable screen space.

---

## 6. Technical Requirements

1. Reuse the existing frontend framework and project architecture.
2. Keep the existing URL Shortener API and integration intact.
3. Implement client-side tools locally whenever possible.
4. Do not send JSON, passwords, Base64 content, or JWT tokens to the backend unless explicitly required by an existing feature.
5. Use well-maintained libraries already present in the project where possible.
6. Avoid unnecessary dependencies.
7. Keep components modular and reusable.
8. Follow existing coding standards and naming conventions.
9. Ensure proper error handling.
10. Maintain TypeScript type safety if the project uses TypeScript.
11. Ensure all tools work without requiring external services.
12. Do not introduce authentication or database requirements for client-side tools.

---

## 7. Testing & Acceptance Criteria

The implementation is complete when:

### Navigation
- [ ] Sidebar expands and collapses correctly.
- [ ] Sidebar preference persists after reload.
- [ ] All 8 tools are accessible from the sidebar.
- [ ] Tool switching requires one click.
- [ ] Command palette works with keyboard and mouse.
- [ ] Mobile navigation works correctly.

### Functionality
- [ ] Existing URL Shortener still works exactly as before.
- [ ] JSON Formatter handles valid and invalid JSON.
- [ ] JSON Diff correctly identifies additions, removals, and modifications.
- [ ] Password Generator uses cryptographically secure randomness.
- [ ] Base64 correctly handles UTF-8 and Unicode.
- [ ] JWT Decoder displays claims and expiration correctly.
- [ ] Case Converter supports all listed formats.
- [ ] YAML Validator handles valid and invalid YAML.
- [ ] YAML ↔ JSON conversion works correctly.

### UX
- [ ] Copy actions work correctly.
- [ ] Error messages are understandable.
- [ ] Input state is preserved when switching tools.
- [ ] No unnecessary page reloads.
- [ ] Light and dark themes are usable.
- [ ] Responsive layout works on desktop and mobile.

### Quality
- [ ] Existing functionality is not broken.
- [ ] No TypeScript errors.
- [ ] No lint errors.
- [ ] Production build succeeds.
- [ ] No unnecessary dependencies are introduced.

---

## 8. Implementation Instructions

Work directly in the existing repository.

Prioritize implementation over documentation.

Do not stop after producing a design proposal or implementation plan.

Make the actual code changes, run relevant tests, fix any issues introduced by the changes, and verify the production build.

If a requirement conflicts with the existing architecture, choose the smallest compatible implementation and document the trade-off.

At completion, provide a concise summary containing:
- What was changed.
- New components and tools implemented.
- Existing functionality preserved.
- Dependencies added, if any.
- Tests and build results.
- Any known limitations.

**Final priority: Excellent usability, minimal clicks, fast tool switching, and zero regression to the existing URL Shortener.**