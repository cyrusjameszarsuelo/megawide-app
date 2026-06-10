# Project Plan — HR Portal Revamp

This file documents the current architecture decisions, development conventions, routing and folder patterns, and a short checklist for adding new department screens. Add to this file as decisions are made so future collaborators (and the assistant) can pick up context.

---

## Goals and Constraints

- Expo-managed React Native app (JavaScript) — consistent with current workspace.
- Offline-capable: local storage with SQLite (`expo-sqlite`) and future sync queue.
- Primary auth: Microsoft 365 SSO (server-proxy recommended). Admins can create non-MS users.
- Maintainable, componentized UI; folder-by-feature for screens (departments) and reusable components.

---

## Current Decisions (as of 2025-11-30)

- Navigation: React Navigation with Drawer (root) → Stack (Login/Welcome/Home) → Bottom Tabs for main app sections. Department screens may use their own navigators.
- Safe area: `react-native-safe-area-context` used and screens wrapped where appropriate. Login and Welcome are full-bleed by design.
- Local DB: `expo-sqlite` using the async APIs where available; wrapper service located at `src/services/db.js`.
- Reanimated / Worklets: Keep `react-native-worklets` aligned with native part; we resolved mismatch by installing `react-native-worklets@0.5.1` compatible with current native modules.

---

## Folder Structure & Conventions

Top-level `src/` layout:

- `src/screens/` — top-level screens and feature folders
  - `src/screens/HomeScreen.js` — main dashboard (header + content)
  - `src/screens/LoginScreen.js`, `PromoScreen.js`, etc.
  - `src/screens/human-resources/` — department folder (example)
    - `FunctionalStructure.js`
    - `OrgStructure.js`
    - `MyProfile.js`
    - `HRTabs.js` (department-specific navigator)
- `src/components/` — reusable UI components (`Card`, `Avatar`, `HomeHeader`, etc.)
- `src/navigation/` — navigation containers: `AppNavigator.js`, `BottomTabs.js`, `DrawerContent.js`
- `src/services/` — business logic and wrappers (`db.js`, `auth.js` (planned), `api.js`)
- `src/theme.js` — color tokens and theme values

Naming and structure rules:
- Prefer feature folders for multi-file features (departments, screens with internal tabs).
- Files export default React components; component file name matches exported component.
- Use `PascalCase` for component/screen filenames and folder names (e.g. `HumanResources/`, `HRTabs.js`).

Example to add a new department `finance`:

1. Create `src/screens/finance/` folder.
2. Add screens `FinanceTabs.js` (if bottom tabs) or `FinanceScreen.js`.
3. Add components used only by finance under that folder or `src/components/finance/`.
4. Register the route in `src/navigation/AppNavigator.js` (add to Drawer or Stack as needed).
5. Add an entry in `src/navigation/DrawerContent.js` so it appears in the drawer.

---

## How to add a new screen (step-by-step)

1. Create the new screen file in the appropriate folder under `src/screens/`.
2. Export a default React component from the file.
3. If this screen should be accessible from the drawer, add it to `AppNavigator.js` as a `Drawer.Screen` or register it inside the appropriate navigator (Stack or Tabs).
4. If it should appear in the drawer list, add a `TouchableOpacity` entry to `src/navigation/DrawerContent.js` pointing to the route name.
5. Wire navigation from other parts of the app by calling `navigation.navigate('<RouteName>')`.

---

## Authentication (SSO)

Recommended approach: server-proxy flow.

- Why: keeps client light and the client secret on the server, reduces mobile-specific OAuth edge cases (deep-link handling), leverages your existing backend endpoints `/auth/redirect` and `/connect`.
- Implementation notes:
  - `LoginScreen` will open the backend `/auth/redirect` URL in the system browser (`Linking.openURL` or `WebBrowser.openBrowserAsync`).
  - Backend completes OAuth with Azure and redirects to a registered deep-link or returns a short token the app can exchange.
  - Store tokens in `expo-secure-store` and expose user state via an `AuthContext`.

If you want client-side OAuth, we can use `expo-auth-session` — you'll need an Azure app `clientId` and redirect URIs (we can scaffold this later).

---

## Offline Sync (short plan)

- Store data changes locally in a `sync_queue` SQLite table with JSON payloads and change meta (action, timestamp).
- Background sync: when device is online, process the queue and call server endpoints.
- Conflict resolution: define per-resource rules (last-write-wins or server-authoritative). We'll implement conservative defaults and expose hooks for specific resources.

---

## Developer Notes & Commands

- Start dev server:
```bash
cd "$(pwd)"
expo start --clear
```
- If you see a reanimated/worklets mismatch, align `react-native-worklets` version with native or upgrade Expo SDK.

---

## Long-term collaboration and tracking

- I (the assistant) can continue working with you in this workspace and update this file as decisions are made.
- I don't have persistent memory across separate chat sessions, so store decisions in repo files (this file, README, or a CHANGELOG) or in an issue tracker.
- Recommended workflow: use a git remote (GitHub) and Issues to track tasks. If you create a remote repo I can help create branches and PRs locally.
- Jira: I cannot directly read your Jira instance unless you export issues or provide data; GitHub Issues or a simple YAML/JSON file in the repo is easier to keep in-sync with the code.

---

## Next actions (pick one)

- I can create a `PROJECT_PLAN.md` (done) and update it as we progress.
- I can restore HomeScreen layout to the earlier design (hero row, quick actions, announcements) and wire placeholder routes.
- I can add an `AuthContext` and `src/services/auth.js` scaffold for token storage.

Add items to the TODO list in the repo when you are ready and I'll implement them step-by-step.

---

Authored by: assistant (pair-programming)
