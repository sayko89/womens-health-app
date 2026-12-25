<div align="center">

<img src="assets/icon.png" width="112" alt="Women's Health App icon: a pink flower with five petals">

# Women's Health App

**Track your cycle, keep up with screenings, and list your health documents in one place.**

A women's health mobile app with a Turkish interface. No sign-up, and your records stay on your phone.

[![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-E91E8C)](https://expo.dev)
[![React Native 0.88](https://img.shields.io/badge/React%20Native-0.88-9C27B0)](https://reactnative.dev)
[![Tests](https://github.com/sayko89/womens-health-app/actions/workflows/test.yml/badge.svg)](https://github.com/sayko89/womens-health-app/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-64748B)](LICENSE)

[Screens](#screens) · [Getting started](#getting-started) · [How it works](#how-it-works) · [Limitations](#limitations) · [Project structure](#project-structure) · [Türkçe](README.tr.md)

</div>

![Four screens: home, cycle summary with calendar, symptoms with past cycles, and the article list](docs/ekranlar-1.jpg)

> This app does not give medical advice. It is a student project: the answers under "Uzman Sor" (Ask an Expert) are samples, and questions you write there are not sent to a doctor. In an emergency in Türkiye, call **112**.

## Why I built it

Period tracking, screening dates and lab results usually live in different places: one in an app, one in your head, one in a drawer. I wanted to bring them together in a simple interface. Cycle tracking is for adult women of any age; the screening information matters most from age 30.

## Screens

| Screen | What it does |
|---|---|
| **Home** (Ana Sayfa) | Opens each module, shows the days left until the next period, and calls 112 (emergency) or 182 (hospital appointments) with one tap |
| **Cycle tracking** (Döngü Takibi) | Marks period days and 8 symptoms on a calendar; shows the average cycle, the estimated next date and past cycles |
| **Education** (Eğitim) | 5 articles filtered by category, with read articles marked |
| **Ask an Expert** (Uzman Sor) | A question form with categories and pending/answered status (demo) |
| **Add a Test** (Test Yükle) | Adds a document from the camera, gallery or a PDF and lists its name, type and size |
| **Reminder** (Hatırlatıcı) | Preset or custom timers, with a phone notification when time is up |
| **Profile** (Profil) | Notification settings, plus exporting all data as JSON or deleting it |

![Four screens: the free cancer screening article, Ask an Expert, Add a Test, and a running timer](docs/ekranlar-2.jpg)

## Getting started

You need Node.js 22 and [Expo Go](https://expo.dev/go) on your phone. An Android emulator or a browser also works.

```bash
git clone https://github.com/sayko89/womens-health-app.git
cd womens-health-app
npm install
npx expo start       # scan the QR code with Expo Go; "a" for Android, "w" for the browser
```

Run the tests:

```bash
npm test             # 14 tests: dates, cycle calculation, time and file formats
```

Build an APK (with a free Expo account):

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

## How it works

**Cycle estimate.** Consecutive marked days count as one period, and a single forgotten day in between is bridged. The average of the last 6 cycles is added to the start of the latest period. With only one period recorded, the app assumes 28 days and says so on screen. Gaps shorter than 15 or longer than 90 days are treated as missing records and left out of the average. The whole calculation is in [`src/utils/cycle.js`](src/utils/cycle.js).

**Timer.** It stores the end time instead of counting seconds, so the remaining time stays correct even if the phone is locked and the app waits in the background.

**Data.** Everything is kept in one state object and written to the device with AsyncStorage. There is no server, and no record is sent over the internet.

**Screening information.** Based on the national screening programme of the Turkish Ministry of Health:

| Screening | Who | How often |
|---|---|---|
| Mammogram | Women aged 40-69 | Every 2 years |
| HPV-DNA test | Women aged 30-65 | Every 5 years |
| Fecal occult blood test | Women and men aged 50-70 | Every 2 years |

## Design decisions

- Pink and purple tones, generous spacing and a card layout, with one main task per screen.
- Deleting anything asks for confirmation first.
- Empty lists say what to do next, and form errors appear next to the form.
- The app does not pretend to do things it can't: demo features are labelled "Demo" on screen.

## Limitations

- There is no real expert connection or account system. Both would need a server.
- Documents themselves are not stored, only their name, type and size.
- Records stay on the phone but are not separately encrypted.
- The cycle estimate is a simple average and must not be used for contraception or planning a pregnancy.
- If the app is closed, a running timer disappears from the screen, but its scheduled notification still arrives.
- The interface is only in Turkish for now.

## Project structure

```
App.js              Entry point
src/screens/        The seven screens
src/components/     Shared parts such as cards, buttons, badges and sheets
src/navigation/     Tabs and stacked screens
src/state/          App state and on-device storage
src/hooks/          Countdown
src/utils/          Date, cycle, format, notification and dialog helpers
src/data/           Articles and sample data
src/theme/          Colours, typography and spacing
__tests__/          Unit tests
```

## Sources

- Screening ages and intervals: [information note by the Ministry of Health's Cancer Department, 19 March 2025 (in Turkish)](https://www.tekirdag.bel.tr/content/WebSource/file/duyuru/1744030868_kanser_haftasi_blg_notu.pdf)

## License

[MIT](LICENSE) · Safiye Özkan
