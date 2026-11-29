# Contributing to CAPAS

Thanks for taking a look. The most useful things you can send:

- **A file CAPAS gets wrong** — it doesn't recognize the format, stops at a layer it
  should open, or shows garbage. Open a *Format request* or a *Bug report* issue.
- **A new format** — a detector, an extractor or a decompiler.
- **Translations** — the dictionary is in `src/idioma.rs`.

## Building

```
cargo build --release
cargo test
```

Rust (edition 2024) is all you need. The GUI is `eframe/egui`; `--no-default-features`
builds without the GPU path.

## Where things live

| File | What it does |
|---|---|
| `src/detectar.rs` | Identifies a format from its bytes |
| `src/extraer.rs` | Unpacks containers (ZIP, 7z, ISO, tar…) |
| `src/motor.rs` | The layer loop: detect → extract/decompile → recurse |
| `src/decompilar.rs`, `src/codigo.rs`, `src/dotnet.rs`, `src/lua.rs` | Decompilers and listings |
| `src/metadatos.rs`, `src/previa.rs`, `src/secretos.rs` | Metadata, preview, secret scanner |
| `src/gui.rs` | The interface |

## Rules for parsers

Every input is hostile. A new parser must:

1. **Never execute** anything it reads.
2. **Bound everything**: sizes, counts, recursion depth. No direct indexing on
   untrusted offsets — use `get()` and bail out.
3. Come with **a test that feeds it garbage** and one that checks a real sample.

## Pull requests

Keep them small and focused; one format or one fix per PR. Code comments and
identifiers in this codebase are in Spanish — match the file you are editing.
By contributing you agree your work is released under the MIT license.
