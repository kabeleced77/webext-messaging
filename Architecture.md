# Architecture of @kabeleced/webext-messaging

## 1. Purpose

A small TypeScript library for one-off messaging in WebExtensions. The receiver registers callbacks, and each received message is passed to the callback with a matching name.

- Package: `@kabeleced/webext-messaging` on npm, MIT license
- Runtime dependency: `webextension-polyfill` 0.8
- Output: CommonJS, ES5, with type declarations

## 2. Structure

```
src/Common/            messages, message names, IMessaging
src/OneOffMessaging/   callback interface and dispatcher
src/index.ts           public API
test/                  Jest tests (moq.ts, mockzilla-webextension)
test-extension/        extension consuming the packed library, for manual tests
cypress/               end-to-end setup (placeholder spec only)
scripts/               release helpers
.github/               CI, release, Dependabot
```

## 3. Design

```mermaid
sequenceDiagram
    participant S as Sender
    participant D as OneOffMessagingWithCallbacks
    participant C as IOneOffMessagingCallback
    S->>D: runtime.sendMessage(message)
    D->>C: execute(message, sender)
    C-->>D: Promise (optional reply)
    D-->>S: reply
```

A message is `{ name: { name: string }, content? }`. It is serialised in transit, so only data survives, not methods. A `Date` arrives as a string.

Behaviour to be aware of:

- **Name matching** uses `String.match`, so the callback name is compared with the received name as a regular expression, not for equality. A callback `time` also handles `timeNow`.
- **First match wins.** Later callbacks with a matching name are ignored.
- **Errors** thrown asynchronously by a callback are logged; the sender receives an empty reply.
- **Unhandled messages** are answered with an empty reply, which can pre-empt other listeners.
- **`IMessaging`** is a default export, so `export *` in `index.ts` does not expose it.

## 4. Build and test

| Script | Action |
|---|---|
| `build` | delete `dist`, compile |
| `test` | build, then Jest |
| `pack` | build, then `npm pack` |
| `e2e` | open Cypress |

The test of `OneOffMessagingWithCallbacks` has no assertion on the reply. There is no linter.

## 5. Automation

```mermaid
flowchart LR
    A[Dependabot PR] --> B[ci.yml: install, build, test]
    B --> C[Merge into master]
    C --> D[release.yml: build, test, compare with npm]
    D -->|package differs| E[Publish to npm and tag]
    D -->|identical| F[Stop]
```

- **CI** runs on pull requests and pushes to `master`.
- **Release** publishes only if the packed package differs from npm's latest. The version is the one in `package.json` if higher, otherwise latest plus one patch. It is tagged, not committed back.
- **Dependabot** checks npm and GitHub Actions weekly. TypeScript 5 and Jest majors are held back because of `ts-jest` and `mockzilla-webextension`. `test-extension/` is not covered.

### One-time setup

1. GitHub: enable Dependabot alerts and security updates.
2. npm: add `kabeleced77/webext-messaging` with workflow `release.yml` as trusted publisher, allowing `npm publish`.
3. GitHub: protect `master` and require the CI check.
