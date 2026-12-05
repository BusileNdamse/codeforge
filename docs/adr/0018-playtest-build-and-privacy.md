# 0018 · Local playtest measurements and grown-up exports

Cloudflare Pages serves the same static build to each visitor. Device-generated events stay in origin-local IndexedDB. The service worker precaches only build files. Local timestamped sessions stop accruing after two idle minutes and while hidden. Version 5 adds profile-indexed sessions, skills checks and feedback. Profile deletion removes their rows in the same transaction as progress.

A multiplication prompt introduces the adult area on shared devices. Anyone able to answer can read and download every profile. Adult downloads use local Blob URLs and carry a package version, Git revision and UTC build date. Copying a device report also requires a gesture. Quizzes save answers, correctness and elapsed time per question. Children receive a completion badge regardless of score.

The host sees ordinary requests for static files. No child identifiers, scores, feedback, trackers, analytics or third-party scripts are sent. A new origin has its own storage. Keep the same production URL across visits. Existing profiles retain their progress and start collecting session measurements on their next visit.
