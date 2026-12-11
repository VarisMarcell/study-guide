// Titles and text alternatives for the Chapter 11 animations (story #93).
// Kept apart from the components so content/chapters/ch11/animations.ts can list them
// without loading the animation code.

export const hashCheck = {
  title: 'The lockfile’s hash refuses a changed download',
  description:
    "Based on pages 268 and 276. Permit's package-lock.json records the PostgreSQL driver pg at version 8.11.3, with the SHA-512 hash of its package file in a field named integrity. A hash is a short fingerprint computed from a file's bytes, and it changes completely if even one byte changes. In the top row, npm ci downloads pg 8.11.3, computes the file's hash, finds that it matches the recorded hash, and installs the package. In the bottom row, a download of pg 8.11.3 has one byte changed, so its hash differs from the recorded one and npm refuses it. The recorded hash comes from whatever npm downloaded the first time, so it protects every later install but cannot tell whether that first download was safe.",
}

export const shortLivedCredential = {
  title: 'A stored token lasts until revoked; a short-lived credential lasts minutes',
  description:
    "Based on Figure 11.17. In the top half, NPM_TOKEN is stored in the repository's secrets and given to every job, including the test job, where any package the job loads can read it. A copy of the token keeps working until someone revokes it. In the bottom half, with trusted publishing, the release workflow release.yml asks GitHub for an identity token, a short signed message that states which repository and workflow the job belongs to. npm checks the repository and workflow and exchanges the token for a short-lived credential that works only for that workflow's publish and lasts only minutes. Nothing is stored in the repository. The timelines show the difference: the stored token's line runs on until it is revoked, while the short-lived credential's line stops after minutes, when it expires.",
}

export const tarballGap = {
  title: 'What the repository did not show',
  description:
    "Based on Figures 11.1 and 11.3, the xz backdoor of 2024. The top panel lists what readers browsed in the XZ Utils Git repository: the liblzma source, and in tests/files the two test files bad-3-corrupt_lzma2.xz and good-large_compressed.lzma. The build script m4/build-to-host.m4 is not in the repository at all. The bottom panel lists what distributions built, the release tarball for version 5.6.0. It holds the same files, plus m4/build-to-host.m4 with a few altered lines that unpack the test files. Below, the chain runs left to right: the distribution's build runs the altered lines, the test files become code, that code is linked into liblzma, and sshd loads liblzma through libsystemd, which Debian and Fedora add with a patch of their own. Jia Tan signed the tarball, so a check of its signature passed: the signature only said who had made the file.",
}

export const movedTag = {
  title: 'A tag can move; a commit hash cannot',
  description:
    "Based on Figure 11.11, the tj-actions/changed-files attack of March 2025. In the top half a workflow names the action by its tag, uses: tj-actions/changed-files@v44.5.1. Before March 14 the tag points at a good commit. On March 14 an attacker with a stolen token moved the tag to commit 0e58ed8, which was malicious, so the next run of every such workflow read the runner's secrets and printed them into its log. In the bottom half a workflow names the action by its full commit hash, and it always runs the same good commit, so moving every tag in the project changed nothing there.",
}
