# Pager at 2:13 AM

Checkout is crawling. A release just went out. The engineer who shipped it is awake and ready to roll back. You get three clues before you make the call.

**Pager at 2:13 AM** is a single-player browser game about reading an outage under pressure. It comes with three fictional incidents, from slow checkouts to missing thumbnails and failed exports.

![The dispatch screen with the pixel-art pager and the first incoming incident](preview.jpg)

## How to play

1. Acknowledge the page and inspect up to three of the six evidence sources. Reread a source or select **Show hint** for a nudge. Both are free.
2. Pick a cause and submit your diagnosis. The debrief shows what actually happened, minute by minute.
3. Copy a spoiler-free result to challenge a friend, or open **Case files** for your next incident.

The game saves progress in your browser. A shared case link opens the same mystery with the recipient’s own progress.

## Run locally

Open `index.html` in a modern browser. To serve it over HTTP, run this command from the repository root and visit [localhost on port 8080](http://localhost:8080).

```sh
python3 -m http.server 8080
```

## Publish on GitHub Pages

1. Push these files to the `main` branch of your GitHub repository with `index.html` at the root.
2. Under **Settings → Pages**, choose **Deploy from a branch**. Select **main** and **/ (root)**, then save.
3. Once the deployment finishes, open the site URL shown in **Pages**. The game uses relative asset paths so it also works under a repository subpath.

## Write an incident

Copy an existing incident in [cases.js](cases.js). Give it a unique `id`, a page message, six evidence sources, four possible diagnoses, and a timeline. Set `answer` to the ID of the correct diagnosis. Give players enough evidence to earn the answer within their three-clue budget.

The new incident appears in **Case files** automatically. To jump straight to its dispatch screen, append `?case=your-incident-id` to the site URL.
