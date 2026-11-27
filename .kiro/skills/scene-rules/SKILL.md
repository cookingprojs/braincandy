---
name: scene-rules
description: Add or change scene-context rules (environments, weather, time, mood, actions) and their mapping to atmosphere, ASMR, illustrations, and mini performances. Use when working on the scene engine or living pages.
---
The scene engine is deterministic and explainable. Never add per-book or per-paragraph triggers.

To add a scene signal (for example "fog"):
1. Add keywords and phrases to the rule table in the scene engine's lexicon, grouped under one signal. Use whole-word matching and include common inflections.
2. Give the signal a weight and a category (environment, weather, time, mood, action).
3. Map the signal to outputs: atmosphere id, ASMR texture id, illustration or performance id, and format (still, loop, short) chosen by scene fit.
4. Every output must carry a reason: the matched terms and the passage they came from.
5. Keep hysteresis: a new scene replaces the current one only when its score stays ahead over a window of blocks, so the environment does not flicker.
6. Add a unit test with a short public-domain passage and the expected signal, and a property test that the engine never returns an output without a reason.
7. If the output uses a new asset, follow the asset-licensing skill.
