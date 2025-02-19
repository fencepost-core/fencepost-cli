# Fencepost CLI

[![npm version](https://img.shields.io/npm/v/fencepost-cli.svg)](https://www.npmjs.com/package/fencepost-cli)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-339933.svg)](https://nodejs.org)
[![Docker Required](https://img.shields.io/badge/docker-required-2496ED.svg)](https://www.docker.com/)
[![Build Status](https://img.shields.io/github/actions/workflow/status/example/fencepost-cli/ci.yml?branch=main)](https://github.com/example/fencepost-cli/actions/workflows/ci.yml)

Fencepost CLI is a policy-aware execution wrapper for teams that run AI-assisted development workflows and want strict runtime boundaries. Instead of running a command directly on the host, `fencepost run` launches an isolated Docker container with explicit resource limits, controlled filesystem access, and auditable event collection. Every session produces structured telemetry for file operations, network access, environment variable reads, and process execution. This makes it practical to answer hard operational questions: what command ran, what it touched, what it attempted to contact, and whether policy violations occurred.

Fencepost is built for local-first workflows where engineering teams need security controls without introducing heavy deployment overhead. It is designed to work on developer machines, CI workers, and controlled build hosts. The CLI reads `.fencepost.yml`, provisions a restricted sandbox, streams execution output, evaluates captured events against allow/deny rules, and can push session data to a dashboard API when available.

## Installation

Install globally with npm:

```bash
npm install -g fencepost-cli
```

Run locally inside a repository without global installation:

```bash
npx fencepost run "npm test"
```

Requirements:
- Node.js 18 or newer
- Docker daemon running and reachable
- Permission to access the Docker socket

If Docker is unavailable, Fencepost exits with a user-focused error and a clear remediation hint. On Linux, ensure your account has Docker socket access. On macOS and Windows, ensure Docker Desktop is running before execution.

## Quick Start

1. Initialize policy in the project root:

```bash
fencepost init
```

2. Review generated `.fencepost.yml` and adjust rules for your repository.

3. Run a command in the sandbox:

```bash
fencepost run "npm test"
```

4. Check operational status:

```bash
fencepost status
```

5. If dashboard services are running, review live data and stored sessions.

By default, Fencepost constrains CPU, memory, and process count, mounts the repository as read-only, and allows writable temporary storage at `/tmp` only. This default model reduces host risk while preserving practical command execution behavior.

## Commands Reference

### `fencepost init`

Scans the current directory for project markers and writes `.fencepost.yml` using a detected baseline policy.

Detection markers include:
- Node.js: `package.json`
- Python: `requirements.txt`, `pyproject.toml`
- Rust: `Cargo.toml`
- Go: `go.mod`
- Fallback: general policy

Options:
- `--force`: overwrite existing policy without prompt

Behavior:
- Generates default file/environment/network/process rules
- Keeps write access restricted to temporary workspace paths
- Prints a concise policy summary after generation

### `fencepost run <command>`

Runs a command inside an isolated Docker container and emits a complete session summary.

Options:
- `--dry-run`: show container configuration without execution
- `--timeout <seconds>`: override maximum execution time
- `--image <name>`: override container image
- `--dashboard-url <url>`: set dashboard API endpoint

Behavior:
- Loads `.fencepost.yml`
- Validates Docker availability
- Pulls image when missing
- Starts sandbox with strict resource limits
- Streams stdout/stderr with clear channel prefixes
- Collects file/network/env/process events
- Evaluates policy violations (`warn` or `block` mode)
- Pushes session payload to dashboard API when reachable

Exit code behavior:
- Returns command exit code when execution completes
- Returns timeout code (`124`) when timeout is reached
- Returns non-zero for policy/config/runtime failures

### `fencepost status`

Performs dashboard and Docker health checks.

Options:
- `--dashboard-url <url>`: dashboard base URL, default `http://localhost:3000`

Behavior:
- Pings dashboard stats endpoint
- Reports Docker daemon status and version
- Prints active sessions and recent violations when stats are available

## Configuration (`.fencepost.yml` format)

Fencepost uses YAML policy files with explicit control groups:

```yaml
version: 1
mode: block
image: node:20-alpine
files:
  readAllow:
    - "./src/**"
    - "./node_modules/**"
  readDeny:
    - "./.env*"
  writeAllow:
    - "/tmp/**"
  writeDeny:
    - "./**"
network:
  mode: restricted
  allowHosts:
    - "registry.npmjs.org"
  denyHosts:
    - "*.untrusted.example"
env:
  allowPatterns:
    - "PATH"
    - "HOME"
  denyPatterns:
    - "SECRET_*"
    - "*_TOKEN"
process:
  allowCommands:
    - "node*"
    - "npm*"
  denyCommands: []
resources:
  memoryMb: 256
  cpuCores: 1
  pids: 100
  timeoutSeconds: 900
```

Policy guidance:
- Keep `writeAllow` minimal and temporary.
- Deny broad secret patterns first, then refine allow patterns.
- Use `network.mode: none` for commands that must stay offline.
- Restrict `allowCommands` to required toolchain binaries in tightly controlled environments.

## Architecture

Fencepost CLI follows a modular architecture with clear boundaries:
- `commands/`: command registration and command-level workflows
- `core/`: policy engine, Docker lifecycle, event collection, reporting
- `api/`: dashboard API and WebSocket clients
- `output/`: terminal formatting and summary rendering
- `types/`: strict TypeScript contracts for policy, event, and session objects
- `tests/`: unit tests for parser, matcher, evaluator, init flow, Docker config, and reporting

Runtime flow for `fencepost run`:
1. Parse command and options.
2. Load and validate policy schema.
3. Resolve Docker daemon and container image.
4. Build hardened container config.
5. Execute command in sandbox.
6. Collect and classify events.
7. Evaluate policy outcomes.
8. Emit session summary and optionally push to dashboard.

This design keeps policy logic decoupled from command dispatch and container runtime operations, making future extension work straightforward. Teams can introduce additional collectors or richer policy primitives without changing command syntax.

## Troubleshooting

### Docker daemon is not reachable

- Start Docker Desktop or Docker service.
- Verify socket path permissions.
- Run `docker info` directly to confirm host availability.

### Permission denied on Docker socket (Linux)

- Add your user to the Docker group.
- Restart your terminal session after group membership changes.
- Re-run `fencepost status` to validate access.

### Policy file parsing errors

- Validate YAML indentation and key names.
- Run `fencepost init --force` to regenerate baseline policy.
- Reapply custom rules incrementally to isolate malformed blocks.

### Dashboard API push fails

- Confirm dashboard service is running.
- Verify `--dashboard-url` points to the expected host and port.
- Fencepost still prints local session summaries even when API calls fail.

### Command timeouts

- Increase timeout using `--timeout`.
- If command duration is expected, update `resources.timeoutSeconds` in policy.
- Review command logs for blocking operations or network delays.

Fencepost CLI is designed for high-signal operational safety in real engineering workflows. Treat policy as code, keep it versioned with your repository, and revise rules as your runtime surface evolves.
