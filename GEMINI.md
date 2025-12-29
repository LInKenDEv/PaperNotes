# Project: PaperNotes

## Project Overview

This is a React Native (Expo) note-taking application called "PaperNotes". It allows users to create, edit, delete, and search for notes. The application features a dark mode theme and the ability to pin notes. It uses Zustand for state management and SQLite for local data storage.

**Key Technologies:**

*   **Framework:** React Native with Expo
*   **Language:** TypeScript
*   **UI Library:** React Native Paper
*   **State Management:** Zustand
*   **Database:** Expo-SQLite
*   **Navigation:** React Navigation

## Building and Running

To run this project, you'll need to have Node.js and the Expo CLI installed.

**Installation:**

```bash
npm install
```

**Running the application:**

*   **Start the development server:**
    ```bash
    npm start
    ```
    or
    ```bash
    expo start
    ```

*   **Run on Android:**
    ```bash
    npm run android
    ```

*   **Run on iOS:**
    ```bash
    npm run ios
    ```

*   **Run on Web:**
    ```bash
    npm run web
    ```

## Development Conventions

*   **State Management:** The project uses Zustand for managing global state. State is organized into stores (e.g., `notesStore`, `themeStore`).
*   **Database:** The application uses SQLite for local data storage, with the database schema defined in `src/db/database.ts`.
*   **Theming:** The application uses React Native Paper for theming, with light and dark themes defined in `src/theme/paperTheme.ts`.
*   **Components:** Reusable UI components are located in the `src/components` directory.
*   **Screens:** Application screens are located in the `src/app` directory.
