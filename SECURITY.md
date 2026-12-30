# Security policy

## Supported versions

Security fixes target the latest stable 2.x release. Upgrade before testing. The 1.x line is unsupported. Versions up to 1.1.2 used Math.random and should never be used for real credentials.

## Private disclosure

Use [Report a vulnerability](https://github.com/ibrahim-ih/random-pwd-gen/security/advisories/new) for suspected security defects in the library, CLI, website or release pipeline. Keep sensitive details out of issues, pull requests and Discussions.

Include the affected version, runtime and operating system, a minimal reproduction with synthetic inputs, expected behavior and potential impact. Remove credentials, tokens and personal data. The maintainer can coordinate follow-up and disclosure in the private advisory. If a credential was exposed, revoke or rotate it immediately.

## Usage boundaries

Use Web Crypto in a secure context. The validator checks configured rules and does not determine password strength. An overly restrictive alphabet can leave very few possible outputs. Applications must enforce expiry and rate limits for PINs. Account for clipboard history, screen sharing and terminal logging. Only use the bundled word lists for passphrases, never for wallet recovery.
