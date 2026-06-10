# Fonts

The login screen styles reference the font family `Gotham`.

Gotham is typically a commercial font. To use it in an Expo/React Native app you must:

1. Obtain Gotham font files legally (e.g. `.ttf` / `.otf`).
2. Place them in this folder (example names):
   - `Gotham.ttf`
   - `Gotham-Bold.ttf`
   - `Gotham-Book.ttf`

Then we can wire up `expo-font` in `App.js` to load them and use the exact `fontFamily` names (e.g. `Gotham`, `Gotham-Bold`).

If you want, tell me the exact filenames you’ll add here and I’ll update the font-loading code accordingly.
