# 0014 · Make the repair visible and audible

The Android playtest exposed three gaps. A returning inventor never met Bolt, quiet bass tones disappeared through a phone speaker, and a reward caption was the only evidence that a machine worked.

Region 1 authors give each room a theme, machine, props, wall fixture position and floor socket. World coordinates remain the engine’s coordinates. The terrain cache contains structural metal, wall props and flooring. The draw pass composites the lighting, machine, items and shared Bolt drawing. Finishing a mission starts a skippable 2.4-second machine sequence before the award. Reduced motion shows a 450 ms lighting transition around the working machine. Re-entry reads the best star record to restore the working room, independently of a new attempt.

The front portrait and all world orientations call the same character painter. View, mood, equipment and power state control its silhouette and display. Facing comes from the playback pose, allowing a half-turn view swap while the engine keeps exact cardinal directions.

The app imports its small synth at startup and creates the audio graph in the input gesture. The master gain and compressor serve both live speakers and offline sample measurements. Per-note envelopes drive pitched bodies, filtered noise and harmonics. A short queue covers asynchronous resume and expires after 150 ms. Waveform tests measure peaks, active-interval RMS and high-pass energy at the shipped volume settings.

IndexedDB v3 drops the old viewing flag and upgrades exact legacy volume defaults. A missing opening version is zero. Showing the current story records version one. A map button and Settings both allow replay.
