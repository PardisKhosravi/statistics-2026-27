# Verification — 14 October 2026

## Completed checks

- **10,230 assertions passed** in `node tests/checks.cjs`. These cover the complete toy group (closure, identity, inverses, commutativity and associativity), scalar-multiplication methods, selected statistical invariants, all 24 English BIP-39 reference vectors, the six derivation paths in BIP-32 test vector 1, eight official EIP-55 examples, independent Node.js hash/PBKDF2 comparisons, and local navigation/assets.
- **30 DOM interaction checks passed** using jsdom 26.1.0. These include invalid inputs, infinity, an order-2 subgroup, timed replay, reset, checksum mutation, alternate test phrases, a 64-observation statistical run, and CSV download actions.
- The six reference self-checks displayed on HW2 all pass.

## Reproduce

The core checks require only Node.js 18 or later:

```sh
node tests/checks.cjs
```

Optional DOM interaction checks:

```sh
npm install
npm run test:ui
```

The website itself does not require npm, jsdom, a build, or any remote library.

## Verification limits

DOM tests simulate page interactions; they do not render page layout. A visual inspection in a real browser at desktop and mobile widths has **not** been completed in this environment. Responsive CSS and print rules are provided, but their rendering remains unverified. The site is not yet published on GitHub Pages. No manual wallet-application comparison or cryptographic audit is claimed.

The number of assertions reflects exhaustive toy input combinations, not independent security experiments. Passing them does not prove the cryptographic security of a library or the statistical independence of its outputs.


## Lesson 2 — 22 October 2026

Added a single Lesson 2 entry page and preserved the original Lesson 1 URLs. The site remains static HTML/CSS/JavaScript and uses the existing vendored ethers 6.15.0 plus native Web Crypto. No new runtime dependency was added.

Validation performed:
- Existing suite: 10,234 arithmetic, wallet reference-vector, encoding and link checks passed.
- Existing DOM suite: 30 checks passed.
- Lesson 2 cryptographic/statistical suite: 362 checks passed. Includes independent Node crypto ECDH + HKDF + AES-GCM interoperability, Unicode round trip, fresh randomness, incorrect keys, modified ciphertext and public header fields, bounded search endpoints (including d=4,096), cancellation, out-of-range search, all 26 Caesar shifts, reproducibility and disjoint evaluation windows.
- Lesson 2 DOM suite: 15 interactions passed, including encryption, decryption, wrong keys, tampering with a verified baseline, recovered-key decryption, out-of-bound search, experiments, validation and three exports.
- All 50 local HTML references resolve; new JavaScript passes syntax checks.
- Browser preview: desktop layout and 390px iframe viewport visually inspected. Native browser executed the default 140-trial frequency experiment: 12/20 recoveries at 10 letters, 20/20 at each other tested length. These are observations of this sample plan, not universal accuracy claims.

Preview limitation: the mandated internal preview origin is plain HTTP at terminal.local, so the browser correctly withholds crypto.subtle there. Full encryption and attack UI flows were exercised in jsdom with native Node Web Crypto; crypto outputs were additionally checked independently against Node crypto. The deployed GitHub Pages URL is HTTPS. No browser security setting was weakened to bypass the preview restriction.

The 40-trial core experiment (seed 20261015) measured 30/40 at 10 letters and 40/40 at lengths 25, 50, 100, 250, 500 and 1,000. Rates are calculated on demand; none are hardcoded into the app. Corpus reference counts are from a different book than the held-out samples. See README for provenance and tests for commands.


## Lesson 3 — stochastic processes — 22 October 2026

- New numerical suite: 2,268 checks passed. Independent exhaustive enumeration of all 256 outcomes of eight Bernoulli trials validates the binomial recurrence; further cases include n=8,192, probabilities near endpoints, exact moments, transformed variances, lattice parity, strict LLN boundaries, Chebyshev bounds, CDF jumps/ties and degenerate models. Simulation checks cover valid increments, exact checkpoint/path agreement, unbiased sample variance, deterministic seeds, all-attacker prefix preservation when n/m change, cancellation and invalid inputs. Sampling moment tolerances are conservative diagnostics, not evidence of security or proof of independence.
- New DOM suite: 17 checks passed. Default run, model/checkpoint selectors, three downloads, stale exports, p=0 and p=1, odd n, cancellation preserving completed results and invalid inputs are exercised.
- Existing regression suites passed: 10,238 arithmetic/vector/encoding/link checks, 30 existing DOM checks, and 15 Lesson 2 DOM checks.
- All 68 local HTML references resolve; new scripts pass syntax checks. Normal CDF checked independently against Python math.erf at 2,001 points from -10 to 10, with maximum absolute error 7.451e-8.
- Real Chrome preview completed both models with the default 8,192,000 increments, matching the numerical suite's results. Desktop histogram and normal-CDF layouts, model/checkpoint switching, and a 390px iframe viewport were inspected. Mobile histograms were also inspected after simulation. Browser-extension metadata messages were unrelated to the page; no application failure was observed.

Default observed Rademacher average-score variance: 0.1247408704 at n=8, and 0.0005026903 at n=2048; theory is 0.125 and 0.00048828125. Outside-band fractions at epsilon=0.1: 0.7115 and 0. Exact probabilities: approximately 0.7265625 and 0.00000580. Zero observed tail count is correctly distinguished from zero true probability. Empirical normal-CDF distances: 0.1465 at n=8, 0.04034 at n=128, 0.04616 at n=512 and 0.02005 at n=2048: a visible Monte Carlo fluctuation, not falsely monotone convergence. Exact distances at n=8 and n=2048 are 0.13671875 and 0.00881439. All observations are generated from seed 20261022 and m=2000; the app recalculates them, rather than hardcoding them.

The report explicitly distinguishes LLN convergence in probability from CLT convergence in distribution, raw Bernoulli square-root normalization from centered standardization, one-attacker score variance from Monte Carlo standard error, aggregate successful attempts from distinct compromised systems, and n-effects from m-effects. Independence across attackers is an additional stated modeling assumption. Floating-point extreme-tail underflow and PRNG limitations are documented.


## Lesson 4 — Welford and sampling — 3 November 2026

The requested structure consists of an overview with two cards and two independent exercise pages. The global menu places Lesson 4 after Lesson 3. Previously published exercise URLs are preserved.

Checks performed:
- 4,890 new numerical checks passed. The core was compared with independent two-pass calculations. Every one of the 11^2 and 11^3 possible samples was enumerated to verify the uniform law's sample-mean expectation, unbiased sample-variance expectation, both sampling variances and the downward bias of SS/n. Tests include singleton/empty undefined variance, identical scores, decimal scores, bounded scores, large constant offsets, rejection sampling, seed reproducibility, checkpoint/path agreement, preserved prefixes across changes in n/m, cancellation and invalid inputs.
- 27 new DOM interactions passed, covering the two hub cards, trace progression and reset, undefined singleton variance, sample validation, exports, default sampling run, checkpoint and hacker selection, common histogram ranges, stale exports, custom n, cancellation and invalid settings. SVG coordinates were checked for finite geometry at the default and smallest checkpoints; n=2 variance observations have visible point markers.
- Existing regressions passed: 10,242 arithmetic/vector/encoding/link checks, 30 original DOM interactions, 15 Lesson 2 interactions and 17 Lesson 3 interactions.
- All 128 local HTML references resolve. All four new JavaScript UI/core files pass syntax checks. The new code remains buildless and has no new runtime library.

Visual verification limit: the managed preview relay was unavailable (missing relay socket, confirmed by `sites-preview start` and `sites-preview status` during the preceding review). No source defect was implicated, so application code and infrastructure were not changed to bypass it. No fresh real-browser screenshot or visual QA is claimed for this update. DOM interactions use jsdom with native Node Web Crypto for new seeds. Existing branding and responsive layout classes were reused and extended for the longer navigation.

Default computed observations (m=2000, seed=20261103): at n=2 the average mean is 5.0565, average unbiased variance 10.2325, across-hacker variance of means 5.0881018 and variance of sample variances 148.4949412. At n=1000 these are 5.000605, 9.99123156, 0.0102114077 and 0.0729342190. The population targets remain 5 and 10 for every n; theoretical spreads at n=1000 are 0.01 and about 0.0782002. The app computes all observations at runtime, including Monte Carlo standard errors, rather than hardcoding those measurements.

## Lesson 5 — Numerical integration and the normal CDF

Numerical checks cover all seven regular integrands, four singular cutoffs, value-band bounds and widths, disjoint sine preimages, step alignment, and the Thomae grid. CDF checks cover 19 independent high-precision reference points, 1,601 monotonicity samples, Simpson refinement, the series limits, and rounded NIST values. On the 19 reference points, the maximum observed Cody absolute CDF error was 1.11e-16 and the maximum observed relative smaller-tail error was 5.86e-15; these are measurements on that set, not error bounds for the entire domain. Chrome preview verified navigation through both exercises, the singular cutoff control, disjoint sine preimages, and the far-tail preset.

## Lesson 6 — Statistical independence

SciPy reproduced the expected counts, uncorrected Pearson statistics, degrees of freedom and upper-tail p-values for all three teaching examples. A separate 90-point sweep compared the JavaScript chi-square survival function with SciPy across degrees of freedom from 1 to 361. Tests also checked both conditional normalizations, quoted CSV and invalid input, and zero degrees of freedom. Chrome preview verified navigation, conditional direction switching, all three decisions, CSV validation, the one-category case and resetting the example.

## Lesson 7 — Convergence and Bayesian inference — 26 November 2026

119 numerical checks passed: Bayesian base-rate references and undefined evidence; Beta means, variances and prior weights; independently integrated Beta densities and first moments, including endpoint-concentrated shapes; likelihood maxima and boundaries; simulation reproducibility and checkpoint prefixes; theoretical and empirical independent-score MSE; perfectly dependent scores; and invalid inputs. The quadrature checks use 20,000-subinterval composite Simpson integration rather than repeating the analytic normalization.

24 new DOM checks passed across the hub and both pages: default simulation, four finite SVG charts, checkpoint selection, dependent model, stale results, empty inputs, typewriter intervals, base-rate updating, zero evidence, invalid rates, sequential success/failure, reset, zero trials and the maximum sample size. All 356 local HTML links, resources and fragments resolve. Chrome preview verified both card routes, model switching and path plots, zero-evidence handling, Bayesian sequential updates and the final desktop layout. Finite Monte Carlo output illustrates the convergence statements and is explicitly not presented as a proof of an infinite-sequence claim.

## Lesson 8 — Correlation and regression — 4 December 2026

76 numerical checks passed, covering both directional fits, residual sums, centroid passage, signed slope products, r-squared, axis swapping, shift/unit transformations, perfect/zero/negative correlation, constant variables and invalid inputs. Independent SciPy linregress/pearsonr calculations matched both slopes, both intercepts and correlation for five datasets (including a nonlinear 101-point dataset). Exact rational arithmetic independently verified centered slopes for large-offset data.

45 DOM and geometry checks passed: default results, all plotted points, horizontal/vertical residual segment directions, finite SVG coordinates, all examples, stale-result hiding, CSV errors, singleton/constant inputs, large-offset axes, safe text labels and reset. All 396 local HTML links, resources and fragments resolve. Chrome preview verified homepage navigation, the final desktop plot and residuals, negative/zero/undefined correlation cases, plus header/input reflow in a 390px iframe. The proof concerns population covariance; the page explicitly distinguishes it from finite-sample r and from causality.

## Lesson 9 — Poisson processes and quadratic regression — 4 December 2026

51,892 numerical checks passed, covering positive gaps, exact cumulative arrival construction, seeded reproducibility, run/index prefixes, rate rescaling, moment diagnostics, histogram probability normalization, empirical CDF jumps, and invalid simulation parameters. Quadratic checks cover residual orthogonality to all three design columns, the R² gain formula, nested-model fit, exact coefficients, constant Y, constant fitted values, n=p, large offsets and rank deficiency.

Independent SciPy comparisons validated 162 Gamma CDF/PDF pairs across shapes 1–30 and rates 0.1, 2 and 20; maximum measured absolute CDF error on that set was 4.996e-15, not a global error guarantee. Independent NumPy least-squares calculations matched the raw coefficients, fitted values and R² for all six examples.

28 DOM checks passed across the hub and both pages: default runs, matching W1/T1 samples, histogram/path geometry, CSV export, stale exports, invalid rate, K=1, all quadratic interpretation cases, residuals, rank deficiency, three-point fits and reset. All 485 local HTML links, resources and fragments resolve. Chrome preview verified both card routes, arrival-index selection, counting paths, theoretical bin probabilities, the exact-parabola/no-gain/mean-only/constant-response cases and desktop plots. Both pages were inspected in 390px iframes, with no body-width overflow. The source distinguishes finite empirical evidence from the theoretical model and gives the assumptions for each R² identity.


## Lesson 10 — Diffusions, rare-event limits and probability bounds — 14 December 2026

450 numerical checks passed, covering OU transition variances/covariances and the zero-time/zero-speed limits, seeded reproducibility, replicate prefixes, deterministic zero-volatility trajectories, moment diagnostics, multinomial normalization and boundary cases, binomial marginals, rare-event convergence, exact tail bounds, sharp examples and invalid inputs. 39 DOM checks passed across the hub and three independent pages, including common-axis switching, CSV export, stale-result handling, finite SVG geometry, the zero-reversion case, zero remainder probability, maximum trial count, continuous models and invalid distributions.

Independent SciPy and 70-digit mpmath calculations validated 3,548 probability and transition quantities across multinomial trial counts 5–100,000, rates 0.1–5, and small/large OU step parameters. The maximum measured absolute multinomial difference was 6.12e-12; the maximum measured relative OU bridge-variance difference was 1.50e-9. These are measurements on the tested points, not uniform error guarantees.

All 605 local HTML links, assets and fragments resolve. Chrome preview verified hub routing, the paired trajectory plots and common-axis control, the zero-remainder multinomial comparison and the sharp Markov equality example. All three pages were inspected in 390px iframes: measured body scroll widths equalled the 375px content widths, with no horizontal body overflow. Proof text distinguishes joint Poisson convergence from vanishing covariance, pathwise randomness from ensemble means, and population bounds from plug-in sample estimates.
