# Contributing to Daymark

Thank you for your interest in contributing to **Daymark** (`daymark-os`)!

## Getting Started

1. **Fork** the repository on GitHub and clone your fork locally:
   ```bash
   git clone https://github.com/<your-username>/daymark-os.git
   cd daymark-os
   ```
2. **Create a feature branch** from `main`:
   ```bash
   git checkout -b feat/your-change-name
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Run the development server**:
   ```bash
   npm run dev
   ```

## Verification Before Opening a Pull Request

Please make sure all local checks pass before submitting your PR:

```bash
npm run lint
npm test
npm run build
```

## Guidelines

- Keep Daymark **local-first and privacy-respecting**: never introduce cloud telemetry, external tracking, or mandatory remote accounts.
- Preserve existing IndexedDB / `localStorage` data schemas and backup compatibility (`DaymarkBackup` / `DAYMARK_MASTER_STATE_V1`) or provide safe backward-compatible migrations.
- Keep pull requests focused on a single feature or bug fix, and include tests for new utility, scheduling, or storage logic.
- Follow the [Pull Request Template](.github/PULL_REQUEST_TEMPLATE.md) when opening your PR.
