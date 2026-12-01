# Build-only tokenizer data

claude.json is the MIT-licensed reference vocabulary from https://github.com/anthropics/anthropic-tokenizer-typescript/blob/main/claude.json. SHA-256: 58dad83d85e9cd57be209172449ebfbc395df2b455c11fe8b7e5b661e6f462ad. Its license is included here. This is a legacy reference vocabulary, not a claim of exact counting for current Claude models.

The build uses tiktoken 1.0.22 as a pinned development dependency and stores counts in the generated prompt catalogue. No tokenizer code, vocabulary or WebAssembly is copied into the website. Whole default prompts are counted directly; custom macro combinations sum pre-counted literal contributions and are labeled approximate.
