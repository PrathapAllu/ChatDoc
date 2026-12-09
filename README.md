# Personal-Agent UI

Angular client for [Personal-Agent]. It gives the agent a ChatGPT-style chat interface.

> **Backend required:** This app is only the client. It needs the Personal-Agent backend from
> https://github.com/PrathapAllu/Personal-Agent.git to be running for the agent features to work.

## Status

| Area | State |
|------|-------|
| Static chat layout (sidebar, header, messages, composer, empty state) | Done (mock data) |
| Agent connection | Planned |
| Streaming responses | Planned |
| Uploads and session persistence | Planned |

## Tech Stack

- Angular (standalone components, signals)
- TypeScript (strict mode)
- SCSS

## Prerequisites

- Node.js LTS and npm
- Angular CLI: `npm install -g @angular/cli`
- The Personal-Agent backend, running locally

## Getting Started

### 1. Start the backend

```bash
git clone [https://github.com/PrathapAllu/Personal-Agent.git](https://github.com/PrathapAllu/ChatDoc.git)
cd Personal-Agent
# Follow the backend README to install dependencies and start the server
```

### 2. Start the UI

```bash
cd Personal-Agent/ui
npm install
ng serve
```

Open http://localhost:4200.

## Configuration

Set the backend URL in `src/environments/environment.ts`:

```ts
export const environment = {
  apiBaseUrl: 'http://localhost:8000', // match your backend host and port
};
```

## Project Structure

The UI talks to the backend through a `ChatApi` abstraction. It currently uses a mock implementation, so the real HTTP and streaming client can replace it without changing any components.

## Scripts

| Command | Purpose |
|---------|---------|
| `ng serve` | Run the dev server |
| `ng build` | Production build |
| `ng test` | Run unit tests |