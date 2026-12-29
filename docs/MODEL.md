# Native selection, independent edit plan and applied snapshot

Text-control selection offsets count UTF-16 code units in the textarea API value, not Unicode scalar values, grapheme clusters or rendered cursor pixels. Selection is half-open [start,end) with start≤end. The browser's observed selectionDirection is retained. The input specimens have only LF newline separators; the independent model rejects CR, malformed UTF-16, invalid ranges and text exceeding48 code units.

## Boundary policy

A split offset has a leading/high surrogate immediately before it and trailing/low surrogate immediately after it. For nonempty selections, decrement a split start and increment a split end to include the complete pair. For an empty selection (caret), advance a split offset by one to land immediately after the pair. The unchanged direction is passed to the native selection API. This protects a whole surrogate pair, but does not guarantee grapheme or combining mark grouping. A raw native range may include just one surrogate unit for inspection; the text receipt displays the safe full substring instead of decoding an isolated unit. The SVG raw draft ribbon intentionally shows actual selected units.

## Edit plan

For Replace, the next value equals original prefix up to safe start + token + original suffix beginning at safe end. Insert after selection instead inserts at safe end, retaining the selection. Only the four fixed tokens may be inserted. Replacement result is bounded before invoking the browser API. Native setRangeText applies the exact planned replacement, using the select mode; setSelectionRange explicitly selects the inserted half-open range forward. Before commit, actual value and offsets are compared against the plan. Applied snapshot is taken from the native control, including observed direction. Invalid edit or mismatched native result does not commit.

## History and geometry

Apply selection captures a safe selected range without changing text. Draft native selection movement alone does not create history. A successful native edit or specimen load captures a new distinct snapshot. At most32 prior applied versions are held; Undo restores text, start, end and direction. Reset restores original Folio with its opening caret. The SVG's actual draft and applied unit positions are x=12+26×(index mod12), y=12+39×floor(index/12), width24 height35. Hex labels are code units and actual selected attributes identify exactly those indices within the current half-open range. A collapsed caret is represented by a line at the indexed coordinate. These rectangles are offset-index geometry, not measured glyph widths or native caret screen positions.
