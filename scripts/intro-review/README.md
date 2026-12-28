# Opening comic review

Run from the repository root with the game dependencies installed and Node 22.6+.

```sh
npm run build
python3 scripts/intro-review/server.py
```

In a second terminal run `python3 scripts/intro-review/capture.py` with Python Playwright and Chromium at `/usr/bin/chromium`. This generates the twelve lettered frames from the game. Visit http://localhost:3000/review/ to comment. After changing the intro, rebuild, restart the server, recapture and refresh the review.

Use a private network or authenticated preview. Everyone with access can read and edit the same notes. They save to Kestrel-intro-comments.json one directory above the repository. Set REVIEW_NOTES to choose a different file outside the served directory. Set PORT to change the server port and pass the corresponding game URL to capture.py as its first argument.
