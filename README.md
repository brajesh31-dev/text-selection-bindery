# Text Selection Bindery

![Original code-unit selection proof](site/art/bindery.svg)

**An original editorial proof desk for native text selections.** Text Selection Bindery is a practical interaction study of a real native textarea, its UTF-16 selection offsets and direction, a separate applied snapshot, and reversible selection-aware edits. Three original fixed synthetic specimens and four fixed edit tokens keep this demonstration local and bounded. It is not a general text editor, universal Unicode segmentation implementation, font tool, clipboard utility or file reader.

## Contents

- [Intended live bindery](https://brajesh31-dev.github.io/text-selection-bindery/)
- [Selection bench](site/lab.html)
- [Synthetic text archive](site/archive.html)
- [Method and standards](site/method.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Verification](docs/TESTING.md)
- [Provenance](docs/PROVENANCE.md)
- [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md)

## How to explore

The opening Folio specimen is:

```text
INK 🌿 PAPER
Proof Ω.
```

The native textarea is read-only for direct text entry to avoid harvesting arbitrary user input, but remains genuinely focusable and selectable. Use the explicit Control/Command+Home or End and Shift+Left/Right shortcuts, which call the actual native selection API because read-only caret navigation differs by browser. Shift+arrows move by whole code points, not grapheme clusters. The bench's explicit offset controls can make a native half-open range even when its endpoints bisect a supplementary character. Actual selectionStart, selectionEnd and selectionDirection are shown separately from the whole-surrogate-safe range.

1. Select INK using the read-only keyboard shortcuts (Control+Home followed by three Shift+Right presses) that drive the actual native selection. Native range 0–3 is reported; the applied snapshot remains at its opening caret until Apply.
2. Apply selection proof captures the actual safe selected range without changing text. Replace with the Bullet token via the native text-control setRangeText API. The produced range selects the inserted token (0–1). Undo returns to the previous applied text and range.
3. Request start5/end6 backward in the original Folio. The herb's surrogate pair occupies units4 and5; the actual requested selection is 5–6, while the safe range expands to4–6. The safe selected text is 🌿 and the retained prefix is INK plus its space. The draft SVG distinguishes the actual partial selection from the safe edit range text receipt.
4. Choose Moon and Replace. The actual native text becomes INK 🌙 PAPER, followed by the original second line. The inserted pair is selected at4–6 forward.
5. Request collapsed caret5/5. This splits the Moon pair; the safe caret snaps to6/6, after the pair. Choose Bullet and Insert after selection. The native text becomes INK 🌙• PAPER and the retained second line remains intact. Undo restores the prior applied Moon version.
6. Select a fixed specimen and Load to start another synthetic proof. Reset restores Folio, its opening caret, and an empty history.

The maximum applied text length is 48 UTF-16 units, sufficient for the three authored specimens and bounded edits. An edit beyond that limit is rejected and leaves the prior text unchanged.

## Native and model contract

WHATWG text-control selection APIs expose offsets into the code units of the textarea value. The end offset is exclusive. The actual native direction may be forward, backward or none depending on platform and interaction. The bench reads it directly, rather than inferring it from the direction of logical text.

The independent model validates ordered offsets and a well-formed bounded UTF-16 text. A nonempty edit range whose start or end falls between a high and low surrogate expands outward to include the entire pair. A collapsed caret within a pair snaps to the following boundary. Combining marks, variation selectors, ZWJ groups and user-perceived grapheme clusters are not universally protected by this policy. It deliberately guarantees only whole-surrogate boundaries.

Replace removes the safe selected range and inserts a known token at the safe start. Insert after selection preserves its content and inserts at the safe end. Both use actual native setRangeText and setSelectionRange; the resulting value and selected offsets must match the model plan before a new applied snapshot is committed. Applied snapshots include the text, range and observed direction. Undo restores the previous applied snapshot, not every intermediate draft selection. A no-op snapshot does not enter history; history is capped at32.

```mermaid
flowchart LR
 A[Native textarea selection] --> B[Actual offsets and direction]
 B --> C[Whole-surrogate boundary model]
 C --> D[Apply safe selection]
 C --> E[Replace or insert plan]
 E --> F[Native setRangeText]
 F --> G[Verify actual native result]
 G --> H[Applied snapshot]
 D --> H
 H --> I[Bounded history]
 I --> H
```

## Local verification

Serve the site directory over HTTP. No runtime dependencies, external services, personal text entry, clipboard access or persistence are required.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chromium npm run test:browser
```

The independent model suite enumerates every text up to four symbols over six curated ASCII, accented, supplementary, combining and newline tokens. It compares all 34,325 ordered ranges against cumulative code-point boundaries, all three directions (102,975 range-direction checks), and 274,600 replace/insert cases against a separate code-point array splice oracle. Additional tests verify the opening example, caret snapping, malformed surrogate rejection, bounds, fixed-token validation, no-op and bounded history.

Hosted Chromium checks actual native textarea selection, keyboard interaction, direction, UTF-16 offsets, SVG cell geometry, native replace/insert results, safe split handling, undo/reset and no external requests across four widths and two motion conditions. Pages and full CodeQL extraction use pinned action revisions; hosted success is recorded only when observed.

## Scope and provenance

The official WHATWG selection API standard and Unicode UTF-16 guidance inform the code-unit and surrogate rules. The public Framer Offprint listing informs only broad editorial proof hierarchy. All authored texts, implementation, visual diagram and other copy are independent original work. There is no licensed template, font binary, real user text handling, assistive-technology certification, license grant or package publication claim.
