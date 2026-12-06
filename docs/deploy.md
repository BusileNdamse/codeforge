# Put CodeForge on the playtest phone

1. Create a free Cloudflare account. In Workers & Pages, choose Create application, continue to **Pages**, then import an existing Git repository. Connect GitHub and grant access to **BusileNdamse/codeforge**. [Pages Git setup](https://developers.cloudflare.com/pages/get-started/git-integration/)
2. Choose `main` for production, leave the root at the repository root and select no framework preset. Set the build command to `pnpm --filter @codeforge/game build` and output directory to `apps/game/dist`.
3. Use the v3 build image. Set `NODE_VERSION=24.21.0` and `PNPM_VERSION=10.28.2` for production and preview. The workspace has a pnpm lockfile and a pinned packageManager field. The explicit override selects the pnpm version on Pages. Leave automatic dependency installation enabled. Verify the install log uses pnpm. [Build image](https://developers.cloudflare.com/pages/configuration/build-image/)
4. Save and deploy. Open the generated HTTPS address. Keep analytics, beacons and script injection disabled. Use the same production hostname for each return visit on a phone. Each hostname has separate local saves.
5. A pull request from a branch in this repo gets a preview. Find the URL in the GitHub deployment check or Pages dashboard. The branch alias follows new builds and the hash URL identifies a single build. [Preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/)

## First phone visit

- Open the HTTPS URL, create a throwaway nickname, skip or finish Bolt’s questions and solve the first room.
- Open Menu → Grown-up area. Run Device check, listen for sound and copy the report. Compare the SHA to the deployment.
- Reopen the same URL in airplane mode after the worker is active. Check the profile, room and audio. Restore connectivity.
- After the next deployment, return to the map and check that the updated build appears with the saved stars.
- Export the throwaway results. Open the JSON and CSV locally and check the nickname, build and attempt. Delete the test profile before the child arrives.

## Screenshot and video evidence

Open **Actions → Evidence**, select the run for your commit and download **playtest-evidence** under **Artifacts**. Pull requests that change `apps/game/**` trigger this workflow. Use **Run workflow** to capture another revision. The current playtest capture includes phone and desktop screenshots and the phone playthrough with game audio.

Run `pnpm screenshots:step10` locally to reproduce the bundle in `evidence/step-10/`. The historical capture scripts also write under `evidence/`. Git ignores generated captures and all WebM recordings. Keep any deliberately curated PNG at or below 300,000 bytes.

For the learning model, download **learning-evidence** from the same workflow. It includes both viewport sizes and phone videos of the swap repair and maintenance mission. Run `pnpm screenshots:step11` to reproduce them in `evidence/step-11/`.

Download **reach-evidence** from the Evidence workflow for the Step 12 phone and desktop captures. Run `pnpm screenshots:step12` to reproduce them locally in `evidence/step-12/`.

The **toy-board-evidence** artifact contains the Step 14B phone recording and screenshots. Run `pnpm screenshots:step14b` to recreate the film in `evidence/step-14b/` and the PNGs in `docs/screenshots/step-14b/`.

The **show-and-shine** artifact contains the 390 × 844 Step 14C screenshots and the playthrough with game audio. Run `pnpm screenshots:step14c` to record them locally. The film is written to `evidence/step-14c/watch-build-win.webm`. Run `pnpm perf:step14c` separately to measure demos and campaign runs under 4× CPU throttling.

The **win-celebration** artifact contains the Step 14D generator run with audio, phone-sized win screens and hint comparisons. Run `pnpm screenshots:step14d` for the current screenshots and the local film at `evidence/step-14d/generator-win.webm`. The two “before” images were captured from the merged Step 14C build.

The Evidence workflow’s **illustrated-menus** artifact contains the Step 15B phone screenshots and their word counts. Run `pnpm screenshots:step15b` to reproduce them under `evidence/step-15b/after/`.
