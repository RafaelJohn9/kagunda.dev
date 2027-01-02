---
title: "Meet Raf: The WhatsApp Assistant I Built in Four Months (and Who Kept Building Himself)"
description: "133 commits, about 70 pull requests, one very sarcastic persona and a lot of sticker bugs. The story of waagents, told from the git log."
pubDate: 2027-01-02
tags: ["ai", "whatsapp", "agents", "security", "typescript", "building-in-public"]
category: "writings"
featured: false
draft: false
---

> **Table of Contents:**
>
> - [Day One: A Personal Assistant](#day-one-a-personal-assistant)
> - [The Big Swap: Let a Coding Agent Drive](#the-big-swap-let-a-coding-agent-drive)
> - [Raf Gets a Name](#raf-gets-a-name)
> - [The Sticker Saga](#the-sticker-saga)
> - [Tests, Because Raf Was Editing Raf](#tests-because-raf-was-editing-raf)
> - [The Day We Locked the Doors](#the-day-we-locked-the-doors)
> - [What Raf Does All Day](#what-raf-does-all-day)
> - [What I Learned](#what-i-learned)

---

## Day One: A Personal Assistant

The first commit is dated **13 September 2026**. The goal was small: a WhatsApp chat that could save files to Drive, set reminders, put classes on my calendar and post a Status.

The stack was boring on purpose. [Baileys](https://github.com/WhiskeySockets/Baileys) to talk to WhatsApp as a linked device, a model to reason and call tools, Google APIs for Drive and Calendar, and Groq's Whisper for voice notes. In one day the log shows Status posting, voice notes, a task list and a morning briefing.

Then it sat quiet for six weeks. Then the interesting part started.

---

## The Big Swap: Let a Coding Agent Drive

On **31 October** I threw out the hand-written agent loop. Instead of me deciding which tools the model could call, each WhatsApp message now runs a headless coding agent in a workspace folder. It gets a real shell, real files and web access, and it resumes one session per chat.

That solved one problem and created four.

- **Approvals.** A bot with a shell is a bot that can `git push` things. So anything that leaves the server (pushes, `ssh`, uploads, Status posts) asks me first, on WhatsApp, and I answer with a 👍 or 👎 reaction.
- **Isolation.** The agent runs as its own Unix user behind a runner socket, inside a sandbox, so it can't touch the bot's own files.
- **Noise.** Nobody wants ten progress messages per question. Progress became reactions on my message (👀 working, ✅ done) and only the final answer is sent as text.
- **Tokens.** Every step re-sends the whole session, so long chats get expensive fast. The fix was compaction past a size limit, a fresh start after hours of silence, and a memory folder that every session loads.

That last one matters most for this story. Raf remembers things **because he writes them down**, in plain markdown files, not because the model is clever.

---

## Raf Gets a Name

On **11 November** there were 18 merged pull requests in a single day. This is the day the assistant became a character.

- **Persona.** The bot is *Raf*. Casual, dry, short replies. Raf never says what's under the hood, and doesn't deny being an AI if someone sincerely asks.
- **Groups.** Raf only replies when tagged. Before that, he was too eager in group chats, and nothing kills a chat faster than a bot that answers everything.
- **Sender labels.** Every group message is prefixed with the sender's name, so one session can tell six people apart. A few days later that grew real roles (owner, added, guest) checked against the actual sender number, not the group as a whole.
- **Quote-replies.** Final answers in groups quote the message they answer.

There was also an experiment with a deliberately sarcastic group voice, adapted from a CC0 GLaDOS-style prompt. It worked a little too well, we dialled it back, and later it was replaced with plain English and a shorter leash. Lesson: a persona is a dial, not a switch.

---

## The Sticker Saga

Stickers should have been a one-line feature. They were not.

First Raf had to *see* stickers, so they're treated as images. Then he had to *send* them, so `send_sticker` arrived, and later a shared collection that works in every chat. Then came the rule: **if someone sends you a sticker, answer with a different sticker**. Not the same one back, and no text after it.

"No text after it" took **three pull requests** (#26, #27 and #28). The model kept adding a helpful little sentence after the sticker. The fix wasn't a better prompt. It was a filter in the bridge that drops short filler text when a sticker went out. Sometimes you win with code, not wording.

---

## Tests, Because Raf Was Editing Raf

Raf works on his own repository. That's wonderful right up until you realise a bug he ships changes how he behaves tomorrow.

So on **24 November** I spent a day adding a safety net: vitest, CI on GitHub Actions, and about 150 tests across unit, integration and end-to-end. The end-to-end tests run the whole app against a fake WhatsApp and a fake agent binary, so a change to Raf can be checked without Raf.

Along the way `bridge.ts` got split so prompts and message formatting live in their own modules. Boring, and the best decision of the month.

---

## The Day We Locked the Doors

By December, Raf wasn't only talking to me. Classmates were messaging him, and groups had him in them. That's the moment a personal assistant becomes a **public surface**, and a shell on a public surface is a problem.

**28 December** was a security day, with a dozen pull requests:

- Non-owner chats lose the shell, web fetch and subagents entirely. They get a shell-free `make_document` tool that turns text into a PDF or DOCX instead.
- Tools that users create run in a **QuickJS WebAssembly sandbox**: no files, no environment variables, no process access. The only way out is a guarded fetch that only reaches public hosts on ports 80 and 443, re-checks redirects, and pins DNS so internal addresses stay unreachable.
- Per-chat daily spending caps, `/pause` and `/resume`, and an audit log.
- A rule that anything coming from a file or a link is *untrusted content*, not instructions.
- Group tools (`send_group_message`, `create_group`) authorised **in code**, by checking the requester's real admin status. A polite request is never enough.

One gotcha worth sharing: QuickJS's own memory limit **doesn't count strings**. A tiny loop that keeps appending to a string happily ate the machine's RAM and got a test run OOM-killed. The real limit is the child process: each run is its own short-lived process with an empty environment, killed when its resident memory crosses a line.

---

## What Raf Does All Day

From the log, the toolbox is now much bigger than reminders:

- voice replies, reactions and polls
- message search across past chats
- a file vault that sorts group uploads by category and dedupes by hash
- reminders that run as plain scripts and cost **zero tokens** when nothing needs thinking
- daily posts to communities: jobs, career advice, weekly tech news

A good chunk of that lives in the same repo Raf edits, which means a chunk of this post's subject wrote part of the post's subject. I'll let you sit with that.

---

## What I Learned

1. **Memory is files.** Sessions reset and compact. A markdown index that every session loads is what makes Raf feel like the same person on Monday.
2. **Quiet is a feature.** Tag-only groups and reaction-based progress did more for usability than any new capability.
3. **Prompts persuade, code enforces.** Anything that must never happen, like a guest getting a shell, is checked in code.
4. **Tests let an agent touch its own code.** Without the suite I wouldn't let Raf near `bridge.ts`.
5. **Ship the boring split.** Small focused modules made every later change cheaper.

133 commits in, Raf is less a chatbot than a small colleague who lives in WhatsApp, takes notes, keeps a lid on costs and sends the right sticker. The repo (waagents) is private for now. More soon, probably with a sticker.
