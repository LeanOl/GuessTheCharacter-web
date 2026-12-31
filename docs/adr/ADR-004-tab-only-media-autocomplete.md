# ADR-004: Tab-Only Inline Media-Aware Character Autocomplete

## Status
Accepted

## Context
With the character roster growing past 10,000 entries and spanning five broad categories, rendering a row of clickable character chips above the guess input clutters the chat interface and exposes character names passively. Additionally, displaying category labels like `Joker (Comics)` fails to disambiguate characters who share a name across different source works and does not help players recall a character when they only remember the franchise or show title.

## Decision
1. **Remove Above-Input Suggestion Chips:** Render zero character suggestions above the guess input box. Autocompletion happens strictly inside the input field via `Tab` (and `Shift+Tab` to cycle backwards, `Esc` to restore the typed query).
2. **Source Media Labels (`Name (Source Media)`):** Format all autocomplete previews and completed values as `Name (Franchise)` (for example, `Joker (Batman)` and `Joker (Persona 5)`) instead of displaying the broad category name.
3. **Media-Name Search & Inline Preview:** Pre-index `name`, `aliases`, `franchise`, and `displayLabel` in `useCharacterAutocomplete`. When typing a prefix of `Name (Franchise)`, show muted inline ghost completion; when typing a source media name (such as `Batman` or `Genshin Impact`) or alias, display a subtle inline `→ Name (Franchise)` preview and a compact `Tab · N` / `i/N` cycling counter inside the input.
4. **Unambiguous Submission:** Bind the selected `CharacterSummary.id` when Tab-completed and send `{ characterName, characterId }` to the backend guess endpoint.

## Consequences
- **Positive:** Cleaner chat composer, instant `0 ms` client-side matching across 10,000+ characters, intuitive discovery of characters by franchise/source media name, and zero ambiguity between same-name characters.
- **Trade-offs:** Players discover candidates interactively with `Tab` rather than visually scanning a list above the input.
