# reap-ui

## Overview
`reap-ui` is a front-end only application built with React and Vite. It utilizes various APIs to provide dynamic functionalities and a seamless user experience.

## Project Structure
```
reap-ui
├── src
│   ├── api
│   ├── components
│   ├── hooks
│   ├── pages
│   ├── types
│   ├── utils
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── public
│   └── index.html
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Features
- **API Integration**: Functions for making API calls are located in the `src/api` directory.
- **Reusable Components**: Common UI components are found in the `src/components` directory.
- **Custom Hooks**: Custom React hooks for enhanced functionality are in the `src/hooks` directory.
- **Notification System**: `NotificationProvider` and the `useNotify` hook power toast messaging across the shell.
- **Page Components**: Different views of the application are organized in the `src/pages` directory.
- **TypeScript Support**: Type definitions and interfaces are managed in the `src/types` directory.
- **Utility Functions**: General utility functions are available in the `src/utils` directory.

## Authentication & Configuration
- Launch the API key modal from any protected view to add, update, or remove your REAP Automation API key.
- The Presets view surfaces a masked key summary plus a copyable `.env` snippet (`REAP_API_KEY=...`) for local development.
- Creation defaults (language, caption preset, orientation, etc.) are stored in `localStorage` and can be adjusted under **Create → Settings**.

## Rate Limits & Notifications
- The dashboard and project detail screens display inline banners when API responses report exhausted rate limits.
- Toasts surface success, error, and informational messages. Use the notification provider (`src/providers/NotificationProvider.tsx`) to trigger them via the `useNotify` hook.
- Creation forms lock while a submission is pending to prevent duplicate requests. The UI instructs users to wait out cooldown windows after a 429 response.

## Getting Started
1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd reap-ui
   ```
3. Install dependencies (run `npm install` after updating `package.json` for new libraries such as `react-hook-form`, `@hookform/resolvers`, and `zod`):
   ```
   npm install
   ```
4. Start the development server:
   ```
   npm run dev
   ```

## Deployment (Netlify)
1. Ensure dependencies are installed and build the project:
   ```
   npm run build
   ```
2. Deploy to Netlify using the bundled CLI:
   ```
   npm run deploy:netlify
   ```
   The command runs a production deploy using the settings defined in `netlify.toml`. Preview deployments can be run with `netlify deploy --dir=dist`.
3. To connect the project to a Netlify site, run `npx netlify login` followed by `npx netlify init` once per environment if not already linked.

## License
This project is licensed under the MIT License.
