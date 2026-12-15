# macOS global window hotkey helper

Build with `bash native/build.sh` from the plugin directory, or `bash OmniAi-DSH/native/build.sh` from the OmniAi repository. Default targets are arm64 and x86_64, macOS 12.0+. Build requires Apple's command-line Swift tools. No launch agent, installation, keychain mutation, entitlements or permission request is performed. Build products are not Developer ID signed or notarized; distribution trust remains a separate release step.

Run the architecture-matching `bin/dsh-window-hotkey-{arm64,x86_64}` with `--bundle-id com.deepseek.dsh --owner-pid <Desktop-app-PID>`. The owner must be the actual NSRunningApplication for the target bundle, not the DSH Host subprocess. A mismatching/dead PID exits nonzero. Omitting owner PID uses EOF for lifetime and requires exactly one matching application for toggle. The host may discover the actual application PID using the read-only `--probe --bundle-id com.deepseek.dsh` mode; that mode does not register hotkeys or manipulate applications.

Commands are JSON objects, one per UTF-8 line on stdin. Responses preserve `id` and include `ok`, enabled/registered, accepted keyCode/modifiers, owner PID and helper PID. Unsolicited `{event:"state",...}` rows are emitted at startup, state changes, toggle results and shutdown. Errors carry `error`, `errorCode` and native `osStatus` where applicable. stdout is protocol-only; system/native diagnostics may appear on stderr.

Examples:

```json
{"id":1,"action":"configure","enabled":true,"keyCode":49,"modifiers":2048}
{"id":2,"action":"status"}
{"id":3,"action":"toggle"}
{"id":4,"action":"configure","enabled":false}
{"id":5,"action":"quit"}
```

`keyCode` is the macOS physical virtual key code (0–127). Carbon modifier flags: Command=256, Shift=512, Option=2048, Control=4096; OR flags together. At least Command, Option or Control is required, and unknown flags are rejected. Option+Space is keyCode=49, modifiers=2048. System shortcuts may still prevent delivery even when registration succeeds.

Registration is exclusive. A new binding is registered before the old one is released; a conflicting registration returns the exact OSStatus while preserving the previous active binding. Reapplying the same registered binding succeeds. Disabled state retains the last accepted keyCode/modifiers for display; `registered` is authoritative for active registration.

Toggle hides the explicitly targeted application when it is active, otherwise opens `dsh://open` with that application's bundle URL using NSWorkspace. `requested:true` means the OS accepted the request, not that visual activation has been confirmed. No AppleScript, keyboard event tap, accessibility API or permission prompting is used. Actual hide/show/minimized/fullscreen behavior needs a user-visible test; do not run toggle as part of passive health checks.

A background stdin reader dispatches commands onto the main run loop. EOF, owner app termination, SIGTERM, SIGINT, SIGHUP or quit unregisters the hotkey and exits. No background login item remains. Owner identity is retained using NSRunningApplication, so PID recycling is not accepted as the same owner.

Verification on the development machine: both targets compiled; arm64 probe, invalid modifier validation, short-lived exclusive F12/Command+Option+Control registration, same binding, status, disable, quit, duplicate-helper conflict (OSStatus -9878), and EOF releasing the hotkey passed. No hotkey press or GUI hide/show was performed. Intel binary was cross-compiled but not executed; macOS 12 runtime compatibility is deployment-target based, not tested on macOS 12 hardware.
