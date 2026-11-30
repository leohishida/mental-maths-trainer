# Mental Maths Trainer

A mobile-first, installable, offline Progressive Web App for mental arithmetic practice, designed to improve numerical reasoning and calculation speed.

## Run locally

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`. A service worker is normally available on localhost and HTTPS.

## GitHub Pages

1. Open repository **Settings → Pages**.
2. Set **Source** to `Deploy from a branch`.
3. Select branch `main` and folder `/ (root)`.
4. Save. The app will appear at `https://leohishida.github.io/mental-maths-trainer/`.

All links and cache entries are repository-relative, so the app works under `/mental-maths-trainer/`.

## iPhone installation

1. Open the GitHub Pages URL in Safari.
2. Tap Share.
3. Choose **Add to Home Screen**.
4. Launch the installed app from the home screen.

## Offline verification

1. Load the app once while online.
2. Wait for the header badge to show **Ready for offline use**.
3. Enable airplane mode or disconnect Wi-Fi.
4. Relaunch the app. Previously loaded resources and IndexedDB statistics remain available.

## Features

- Thirteen algorithmic arithmetic categories and four difficulty levels
- Untimed, count-up, and configurable countdown sessions
- Fixed-question sessions, daily mixed challenge, weak-category practice, and incorrect-answer review
- Direct keypad and multiple-choice answer modes
- Dynamic mental-calculation techniques
- IndexedDB history and localStorage preferences
- JSON import/export and CSV statistics export
- English and Portuguese interfaces
- Light, dark, and automatic appearance
- Optional sound and haptic feedback

## Development

No build step or dependencies are required. JavaScript modules use only browser APIs. Question engines are in `questions.js`; UI state in `app.js`; IndexedDB access in `storage.js`; and presentation techniques in `techniques.js`.

Open `tests/test.html` in a browser to run the browser test suite. The test page has no external dependencies.

## Privacy

Personal results and preferences stay in the browser. They are never uploaded. Clearing website data removes app records.

## License

MIT
