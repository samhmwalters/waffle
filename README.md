# Waffle

A bluffing party game for 2 to 12 people. Everyone gets the same obscure word, date, film, person or acronym. Make up a convincing lie about it, then try to spot the truth among everyone else's.

Everyone plays on their own phone, with an optional big screen on the TV. Nothing to install.

### [Play it](https://timetowaffle.netlify.app) · [Watch a round (90 seconds)](https://timetowaffle.netlify.app/?demo)

![Waffle on a phone, and the leaderboard on a TV](docs/waffle.png)

## How a round works

1. Everyone votes on a category.
2. One player, the Dasher, picks a card and sees the real answer.
3. Everyone else writes a fake one.
4. The answers go up together, and everyone votes for the one they believe.
5. You score for finding the truth, and for every person your lie fools.

![The category vote on a TV and a phone](docs/waffle-vote.png)

## How it's built

- **One file.** The whole game is `index.html`: plain HTML, CSS and JavaScript, with no framework and no build step. The heroes, icons and QR codes are all drawn in code.
- **No game server.** Firebase Realtime Database keeps every screen in sync. Any phone can move the game on, and database transactions make sure each step only happens once, so it carries on if somebody's phone drops out.
- **Shared clock.** Countdowns and animations run off the server's time, so every screen in the room moves together.
- **A pretend room for testing.** The preview swaps Firebase for a fake database and shows a phone, a laptop and a TV side by side, with bots playing everyone else. It can jump straight to any moment in the game, with 2 to 12 players.
- **Its own sound.** The music and effects are put together in Python from free (CC0) instrument recordings.

## Try the preview

You need Python 3 and nothing else.

```
python3 preview/serve.py
```

Then open http://localhost:4173.

## What's where

| | |
|---|---|
| `index.html` | The game, including all 368 cards |
| `preview/` | The pretend room, and the script that publishes to Netlify |
| `preview/looks/` | Early designs, before the superhero look won |
| `preview/sound/make/` | The Python that makes the music and effects |

Designed by me and built with [Claude Code](https://claude.com/claude-code). Inspired by Balderdash, with its own name and cards.
