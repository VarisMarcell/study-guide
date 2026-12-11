// Titles and text alternatives for the Chapter 11 animations (story #93).
// Kept apart from the components so content/chapters/ch11/animations.ts can list them
// without loading the animation code.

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
