# FiveM Start Check

Find missing resources, duplicate folders and repeated startup commands before restarting a FiveM server. Runs locally with Node.js 20+ and no dependencies.

From your server data folder, run the checker with the paths to your resources directory and configuration.

    node path/to/check.js resources server.cfg

For example, if police belongs to [jobs], these lines start it twice.

    ensure [jobs]
    ensure police

The checker reports the overlap so you can review whether the restart is intentional.

    Line 2: repeated police (first on line 1)

Exit codes are 0 for no findings, 1 for findings and 2 for input errors.

## Scope

Reads one file and checks literal start and ensure commands. Recognizes fxmanifest.lua and __resource.lua inside resource folders and nested bracket groups. Skips directory links and hidden folders. Names are case sensitive. Does not expand exec includes, variables or multiple commands per line. External resources may appear missing. An empty report cannot guarantee a successful boot.

## Contributing

Run node --test before submitting changes. Include a minimal synthetic folder tree and sample commands for bug reports. Never share a real server.cfg, keys or connection strings.
