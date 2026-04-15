# Share Message

[中文](./README.md) | [English](./README.en.md)

A lightweight LAN-based text sharing tool for quickly syncing plain text across multiple devices.

It is designed for office, home, and lab environments where devices are on the same local network. Open the same LAN URL on multiple devices and start sharing instantly. No registration, no database, and no extra dependencies required.

## Overview

- Real-time text sync across multiple devices on the same LAN
- Zero-dependency startup with `npm start`
- Default nicknames, long text support, and one-click copy
- Built with native Node.js + SSE, easy to read and extend

## Why This Project

In day-to-day work, there are many small but frequent cases like:

- Debugging on one computer while needing the same text on another device
- Sending commands, URLs, tokens, verification codes, or logs between phone, tablet, and desktop
- Sharing a short piece of text without using IM, email, cloud storage, or clipboard sync tools

`Share Message` is built for exactly this kind of workflow.

Its goals are simple:

- Fast startup
- Low usage barrier
- Direct LAN access
- Real-time text synchronization
- Solve the small but frequent problem of quick text sharing

## Current Features

- LAN access: server listens on `0.0.0.0`
- Default nickname: each user gets an auto-generated name on first visit
- Real-time sync: text messages appear on other online devices immediately
- Long text support: message length is not limited
- Per-message copy button
- Chat-style layout: message list on top, fixed composer at the bottom
- Dark mode UI for long-running use

## Tech Stack

- Backend: native Node.js `http`
- Frontend: plain HTML / CSS / JavaScript
- Realtime transport: SSE (Server-Sent Events)
- Storage: in-memory only for now

The project intentionally stays simple so it is easy to read, deploy, and extend.

## Project Structure

```text
share_message/
├── public/
│   └── index.html
├── server.js
├── package.json
├── README.md
└── README.en.md
```

## Quick Start

### 1. Requirements

- Node.js 18+

### 2. Start the server

```bash
npm start
```

The default port is `3000`.

After startup, the terminal will print something like:

```text
Server running at http://127.0.0.1:3000
LAN access URLs:
  - http://192.168.1.139:3000
```

Other devices on the same LAN can open `http://<LAN-IP>:3000`.

If you want to change the port:

```bash
PORT=4000 npm start
```

## How to Use

1. Start the server
2. Open the same LAN address on multiple devices
3. A default nickname is generated automatically
4. Type text and press `Enter` to send
5. Other online devices will receive it in real time

Extra notes:

- `Shift + Enter`: newline
- Each message supports one-click copy

## Deployment

This project works best when deployed on a device that stays online in the local network, such as an office computer, Mac mini, Raspberry Pi, or a small internal server.

### Option 1: Run directly

Best for personal or small-team use.

```bash
git clone <your-repo-url>
cd share_message
npm start
```

Advantages:

- Easiest setup
- No extra dependencies
- Great for quick trial use

### Option 2: Run with PM2

Best for long-running internal service.

```bash
npm install -g pm2
pm2 start server.js --name share-message
pm2 save
pm2 startup
```

Useful commands:

```bash
pm2 status
pm2 logs share-message
pm2 restart share-message
```

### Option 3: Use an internal domain with reverse proxy

If you have internal DNS, Nginx, or a gateway, you can expose the service through a more memorable URL such as:

```text
http://share-message.local
http://text-sync.office
```

This works well for:

- Team-wide internal usage
- Stable entry points
- Managed network environments

## Deployment Notes

- Deploy on a device that stays online in the LAN
- Prefer a fixed internal IP address
- Check firewall and port access rules in company networks
- The current version is intended for internal use, not direct public exposure

## Current Limitations

This is currently a minimum viable version focused on the core workflow:

- Messages are stored in memory and will be lost after restart
- Only plain text is supported for now
- No account system or permission control
- No search, pinning, grouping, or history management
- No offline notification mechanism

## Security Notes

- There is currently no login, authentication, or permission isolation
- Anyone who can access the service URL can read and send messages
- It is suitable for trusted LAN environments, not for direct public internet use
- If this grows into a team tool, access password or room-level control should be added first

## Roadmap

### P1: Stability and usability

- [ ] Persist messages to local files or SQLite
- [ ] Show frontend version/build info in the UI
- [ ] Support clearing message history
- [ ] Better send/copy feedback
- [ ] Custom port and basic configuration options

### P2: Better text collaboration

- [ ] Markdown rendering
- [ ] Code block highlighting
- [ ] Fold / expand long messages
- [ ] Message search
- [ ] Pin / favorite messages

### P3: Media sharing

- [ ] Image upload and preview
- [ ] File upload and download
- [ ] Video links or video file sharing
- [ ] Drag-and-drop upload

### P4: Team features

- [ ] Rooms / channels
- [ ] Device identity
- [ ] Access password
- [ ] Message expiration policy
- [ ] WebSocket or a stronger sync mechanism

## Good Fit For

- Text relay between office devices
- Sharing commands, logs, and URLs during development/debugging
- Temporary text transfer between phone and desktop
- Lightweight internal sharing of links, tokens, and notes

## Not A Good Fit For

- Public internet exposure
- Long-term storage of highly sensitive data
- Systems that require full authentication or audit trails
- Large files, media-heavy workflows, or high-concurrency collaboration

## Development Notes

There is no build step. Restart the server after changes:

```bash
npm start
```

If your browser still shows an old version:

1. Make sure the old server process has stopped
2. Restart the latest code
3. Force-refresh the browser

## License

This project is licensed under the [MIT License](./LICENSE).
