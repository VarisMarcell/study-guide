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
