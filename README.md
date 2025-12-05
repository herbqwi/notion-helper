# Notion Helper

A Windows background service that tracks your PC activity and syncs it to a Notion database.

## Features

- **Window Tracking**: Detects active window title and application name
- **Audio Detection**: Identifies which applications are playing audio
- **Notion Sync**: Automatically logs activity to your Notion database
- **Windows Startup**: Runs automatically when Windows starts

## Prerequisites

- [Bun](https://bun.sh/) runtime
- Windows 10/11
- Notion account with API access

## Setup

### 1. Install dependencies

```bash
bun install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required variables:
- `NOTION_API_KEY`: Your Notion integration token
- `NOTION_DATABASE_ID`: The ID of your Notion database
- `POLLING_INTERVAL_MS`: How often to check activity (default: 10000ms)

### 3. Create Notion Database

Create a database in Notion with these properties:

| Property | Type |
|----------|------|
| Application | Title |
| Timestamp | Date |
| Window Title | Text |
| Audio Source | Text |
| Media Title | Text |

### 4. Create Notion Integration

1. Go to [Notion Integrations](https://www.notion.so/my-integrations)
2. Create a new integration
3. Copy the API key to your `.env` file
4. Share your database with the integration

## Usage

### Run manually

```bash
bun run dev
```

### Install as Windows startup

```bash
bun run install-service install
```

### Remove from Windows startup

```bash
bun run install-service uninstall
```

## Scripts

- `bun run dev` - Run the tracker
- `bun run lint` - Run ESLint
- `bun run lint:fix` - Fix ESLint errors
- `bun run format` - Format code with Prettier
- `bun run format:check` - Check formatting

## Project Structure

```
notion-helper/
├── src/
│   ├── index.ts              # Entry point, main loop
│   ├── services/
│   │   ├── window-tracker.ts # Win32 API for active window
│   │   ├── audio-tracker.ts  # Audio session detection
│   │   └── notion-sync.ts    # Notion API integration
│   ├── utils/
│   │   └── powershell.ts     # PowerShell execution helper
│   ├── config/
│   │   └── env.ts            # Environment configuration
│   └── @types/
│       └── index.ts          # TypeScript types
└── scripts/
    └── install-service.ts    # Windows startup installer
```

## License

MIT
