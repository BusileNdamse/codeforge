# 0010 · Levels, stars and session progress

## Context

Awakening Lab introduces commands one at a time. Learners need a playable route, a reason to revisit a mission, and help that preserves their ability to advance.

## Decision

Keep the level contract, authored worlds and English messages in the pure content package. CI compiles each reference and buggy starter with its own unlocks, converts it to blocks and simulates it with the production runner. The public player and development Workshop share one editor, timeline and feedback view.

Solving earns one star and opens the next mission. A program within the authored target earns a second criterion. Solving without opening a hint earns a third criterion. Size includes every submitted block, including commands after the engine reaches its goal. Hints stay open across edits and runs in the same attempt. Starting the mission again resets hint use.

The UI subscribes to a ProgressStore with get, setResult and subscribe. Each successful attempt can improve the best star count for its level. The store compares whole attempts. Two separate two-star runs therefore cannot combine into a three-star score. The app holds the store above navigation so returning to the title preserves this session.

## Consequences

Reloading the app starts a fresh map. Step 7 can replace the in-memory implementation at the composition root. Content IDs serve as stable keys. Production pre-caches the public game for offline use, and only the development build offers the Workshop.
