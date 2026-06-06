# Date Night Cards

Working title: **Drawn Closer**

## Product Vision

An installable, phone-first card app for dates. Tap a beautiful deck, draw a
thoughtful question, and let the conversation go somewhere interesting.

The experience should feel warm, playful, and intentional. It should never
feel like an interview, a therapy worksheet, or a cluttered party-game app.

## Recommended Build

Build the first version as a **Progressive Web App (PWA)**:

- Opens from an icon on the iPhone Home Screen like an app
- Works offline after the first visit
- Can be shared and tested through a private web link
- Does not require App Store review or a paid Apple Developer account
- Lets us iterate quickly and later package it as a native app if worthwhile

Recommended stack:

- React + TypeScript + Vite
- Tailwind CSS for styling
- Motion for card animations
- Local browser storage for settings, history, and custom questions
- Vercel or Cloudflare Pages for simple private deployment

No account, database, or backend is needed for the first version.

## Content Strategy

### Included Decks

#### 1. Three Levels of Closeness

The well-known exercise contains **36 questions**, not 38. It originated in
Arthur Aron and colleagues' 1997 interpersonal-closeness study and was later
popularized by the New York Times.

The questions are organized into three sets that gradually become more
personal. The app should preserve that intended progression in Guided mode
using original wording. Before distributing the study's exact prompt text, we
would need to confirm permission or licensing.

#### 2. Original Date Night Deck

Create an original set of prompts inspired by the broad idea of story-sharing,
not copied from a commercial game. Suggested categories:

- Easy & Playful
- Stories & Memories
- Values & Dreams
- Connection & Vulnerability
- Romance
- Spicy

#### 3. My Cards

Let Daniel add private custom prompts. This makes it possible to enter selected
cards he owns or write new questions without distributing commercial content
inside the app.

### Esther Perel's Game

*Where Should We Begin? A Game of Stories* is a current commercial product
containing 200 story cards and intended for ages 18+. We should not scrape,
copy, or bundle its full card text without permission.

The app can safely support:

- A private custom-question deck
- Original prompts with a distinct voice and wording
- A future licensed deck if permission is obtained

### Prompt Metadata

Each prompt should have:

```ts
type Prompt = {
  id: string;
  text: string;
  deck: "guided-closeness" | "original" | "custom";
  level: 1 | 2 | 3;
  category: string;
  spicy: boolean;
  visualTheme: string;
};
```

`level` represents conversational intensity. `visualTheme` selects the card's
illustration, colors, and subtle animation.

## Core Experience

### Home Screen

- App name and a short invitation: "What might you discover tonight?"
- Large illustrated card deck as the primary action
- `Start a date` button
- Small secondary links for history and settings

### Start a Date

Choose:

- **Guided Journey**: starts light and gradually gets deeper
- **Shuffle Everything**: draws randomly from selected categories
- **Pick a Mood**: playful, meaningful, romantic, or spicy

Then choose decks and confirm whether Spicy cards are included.

### Drawing a Card

1. A stack of cards rests in the center of the screen.
2. Tapping the deck makes the top card lift, slide forward, and flip.
3. A small themed illustration settles into motion behind the question.
4. The question fades in after the flip.
5. Actions appear:
   - `Next card`
   - `Skip`
   - `Save`
   - `End date`

Do not repeat a card during the current session. Avoid recently drawn cards in
future sessions until most of the selected deck has been seen.

### Card Safety and Consent

- Spicy cards are off by default for every new installation.
- Before enabling Spicy, show a simple mutual-consent confirmation.
- `Skip` is always visible and never asks for a reason.
- Allow any category to be turned off.
- Include a "Keep it light" shortcut that limits draws to Level 1.

## Visual Direction

Mood: intimate, cozy, modern, and a little magical without feeling childish.

Suggested palette:

- Deep plum and midnight blue backgrounds
- Warm cream cards
- Coral, rose, lavender, and soft gold accents

Suggested type:

- Expressive serif for questions
- Clean sans serif for controls

### Card Art System

Instead of finding a separate stock image for every question, use a coherent
set of original illustrated motifs selected by each prompt's theme:

- Memories: moon, film frames, pressed flowers
- Dreams: stars, windows, winding paths
- Playful: confetti, cherries, abstract squiggles
- Values: compass, candle, balanced stones
- Connection: paired cups, threads, overlapping shapes
- Romance: soft florals, sunset, match flame
- Spicy: abstract heat waves and deep red gradients

Combine motifs, colors, and layouts procedurally so individual cards feel
distinct while the deck still feels like one product. We can generate a small
set of polished transparent illustrations specifically for the app.

### Animation

- Deck subtly breathes while waiting
- Tap compresses the deck before the top card lifts
- Card flips with a soft spring motion
- Theme illustration has a restrained looping motion
- Tiny sparkles or particles appear only at the end of the flip
- Respect the phone's Reduce Motion setting

Target total draw animation: approximately 0.8 seconds.

## Settings

- Include Spicy cards: off by default
- Allowed intensity: Light / Medium / Deep
- Enabled decks and categories
- Reduce animation
- Clear draw history
- Manage custom questions
- Install-app help

## Privacy

- No login
- No analytics in the first version
- No conversation answers are recorded
- Questions, settings, and history remain on the device
- Export/import custom prompts as an optional later feature

## MVP Scope

### Include

- Installable offline PWA
- Guided, random, and mood-based play
- Original guided-closeness deck structured in three progressive levels
- Approximately 60 original prompts across six categories
- Spicy opt-in and category filters
- Animated card draw
- Themed card illustrations
- Skip, save, and no-repeat behavior
- Custom question creation
- Responsive iPhone-first design

### Defer

- Accounts and syncing between devices
- Recording or sharing answers
- Multiplayer phones
- AI-generated follow-up questions
- App Store release
- Licensed commercial decks

## Build and Test Plan

### Phase 1: Interactive Prototype

- Build the main screens and card animation
- Use a small sample deck
- Test visual feel and one-handed use on iPhone

### Phase 2: Functional MVP

- Add all content, filters, guided progression, local storage, and offline mode
- Deploy to a private HTTPS link
- Install it from Safari using "Add to Home Screen"

### Phase 3: Polish

- Add final illustrations and app icon
- Tune animations and accessibility
- Test offline behavior, repeat prevention, and small-screen layouts

## Acceptance Criteria

- Daniel can open the app from his iPhone Home Screen.
- The app still draws cards without internet access.
- A new session can be started in three taps or fewer.
- Spicy cards never appear unless explicitly enabled.
- The same question does not repeat within a session.
- Guided mode progresses from light to deeper questions.
- Every card has a visually relevant theme.
- The card draw feels smooth and completes in about one second.
- A question can always be skipped without friction.

## Build Options Considered

| Option | Phone experience | Testing and deployment | Recommendation |
| --- | --- | --- | --- |
| Installable PWA | App-like, offline, Home Screen icon | Fastest; private link; no App Store | **Best first build** |
| Expo / React Native | Fully native | More setup; iPhone builds require signing or tethered local testing | Consider later |
| Simple website | Opens in Safari | Very easy, but less app-like and offline support is weaker | Too limited |

## Open Decisions Before Building

1. Final product name: `Drawn Closer`, `Between Us`, or another name
2. Whether saved cards should persist after a date
3. Whether custom questions need bulk import in the first version
4. Preferred visual mood:
   - Cozy night: plum, candlelight, soft gold
   - Playful modern: coral, lavender, graphic shapes
   - Minimal romantic: cream, burgundy, botanical line art

## Sources

- Arthur Aron et al., "The Experimental Generation of Interpersonal
  Closeness: A Procedure and Some Preliminary Findings," 1997:
  https://doi.org/10.1177/0146167297234003
- Esther Perel, official *Where Should We Begin?* product page:
  https://www.estherperel.com/where-should-we-begin-a-game-of-stories
- Apple Support, "Turn a website into an app in Safari on iPhone":
  https://support.apple.com/guide/iphone/iphea86e5236/ios
