# Session bundle

The agent session that built Yarnspiel, as the kit's `bundle` command packs it for the
transcript gate (`--transcripts`). This is bundle r5, taken after the fifth pass (commit
`d9ad62f`). Credentials and e-mail addresses were redacted by the kit before packing.

GitHub refuses files over 100 MB, so the 132,145,591-byte bundle is stored in three parts.
Join them, then check the parts and the joined file against `SHA256SUMS`:

    cat yarnspiel-session-bundle-r5.tar.gz.part-* > yarnspiel-session-bundle-r5.tar.gz
    sha256sum -c SHA256SUMS

On Windows (PowerShell):

    cmd /c copy /b yarnspiel-session-bundle-r5.tar.gz.part-00+yarnspiel-session-bundle-r5.tar.gz.part-01+yarnspiel-session-bundle-r5.tar.gz.part-02 yarnspiel-session-bundle-r5.tar.gz
    Get-FileHash yarnspiel-session-bundle-r5.tar.gz

The bundle is not part of the game: `main.ts` hands in only `game/` and `screenshots/`.
