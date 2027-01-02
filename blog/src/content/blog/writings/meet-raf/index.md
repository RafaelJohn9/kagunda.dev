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

This is the story of one project where every fix created the next problem. It started as a chat that could set a reminder, and four months later it is a small colleague who lives in WhatsApp. I'm telling it straight from the git log, because the log never forgets and never flatters.

## Day One: A Personal Assistant

The first commit is dated **13 September 2026**. The goal was small: a WhatsApp chat that could save files to Drive, set reminders, put my classes on the calendar and post a Status.

The stack was boring on purpose. [Baileys](https://github.com/WhiskeySockets/Baileys) to talk to WhatsApp as a linked device, a model to reason and call tools, Google APIs for Drive and Calendar, and Groq's Whisper for voice notes. By the end of that first day the log already showed Status posting, voice notes, a task list and a morning briefing.

Then it sat quiet for six weeks. I used it, it worked, and I kept hitting the same wall: every new ability meant me writing another tool by hand and deciding in advance what the model was allowed to do. I was the bottleneck in my own assistant.

---

## The Big Swap: Let a Coding Agent Drive

So on **31 October** I threw out the hand-written agent loop. Instead, each WhatsApp message now runs a headless coding agent inside a workspace folder. It gets a real shell, real files and web access, and it resumes one session per chat. Suddenly the assistant could do things I never wrote code for.

That freedom brought four new problems, and I solved them in the order they bit me. A bot with a shell can run `git push`, so anything that leaves the server now asks me first, and I answer on WhatsApp with a 👍 or 👎 reaction. A bot with a shell can also break itself, so the agent runs as its own Unix user behind a runner socket, inside a sandbox. Then the chat got noisy, because nobody wants ten progress messages per question, so progress became reactions on my message (👀 working, ✅ done) and only the final answer arrives as text.

The last problem was the bill. Every step re-sends the whole session, so long chats get expensive fast. The fix was compaction past a size limit, a fresh start after hours of silence, and a memory folder that every session loads. That one mattered most for everything that follows: Raf remembers things **because he writes them down** in plain markdown files, not because the model is clever.

Once he could remember, he needed something to be.

---

## Raf Gets a Name

On **11 November**, 18 pull requests merged in a single day, and the assistant became a character. The persona is *Raf*: casual, dry, short replies. He never says what's under the hood, and he doesn't deny being an AI if someone sincerely asks.

A character is only fun if people can talk to him, so Raf moved into group chats. That's where he first went wrong. He answered everything, and nothing kills a group faster than a bot that answers everything. So the rule became: **in groups, reply only when tagged.** Then, because one session was now listening to six people at once, every message got prefixed with the sender's name. A few days later that grew real roles (owner, added, guest), checked against the actual sender number instead of treating the whole group the same. Final answers also started quoting the message they were answering, so nobody wondered who Raf was talking to.

We even tried a deliberately sarcastic group voice, adapted from a CC0 GLaDOS-style prompt. It worked a little too well, so we dialled it back, and later it was replaced with plain English and a shorter leash. A persona, it turns out, is a dial and not a switch.

Groups are also where people send stickers. Which brings us to the bug that ate my week.

---

## The Sticker Saga

Stickers should have been a one-line feature. First Raf had to *see* them, so they're treated as images. Then he had to *send* them, so `send_sticker` arrived, and later a shared collection that works in every chat. Then came the rule: **if someone sends you a sticker, answer with a different sticker.** Not the same one back, and no text after it.

"No text after it" took **three pull requests** (#26, #27 and #28). The model kept adding a helpful little sentence after the sticker. The fix wasn't a better prompt. It was a filter in the bridge that drops short filler text when a sticker went out. Sometimes you win with code, not wording.

That filter taught me something uncomfortable. I was now patching behaviour every few hours, and Raf has write access to his own repository. He was editing himself.

---

## Tests, Because Raf Was Editing Raf

That is wonderful right up until you realise a bug he ships changes how he behaves tomorrow. So on **24 November** I spent a day on a safety net: vitest, CI on GitHub Actions, and about 150 tests across unit, integration and end-to-end. The end-to-end tests run the whole app against a fake WhatsApp and a fake agent binary, so a change to Raf can be checked without Raf.

Along the way `bridge.ts` got split so prompts and message formatting live in their own modules. Boring, and the best decision of the month, because the next month needed to move fast.

---

## The Day We Locked the Doors

By December, Raf wasn't only talking to me. Classmates were messaging him, and groups had him in them. That's the moment a personal assistant becomes a **public surface**, and a shell on a public surface is a problem. After weeks of adding features, I spent **28 December** taking power away, in a dozen pull requests.

It started with the obvious: non-owner chats lost the shell, web fetch and subagents entirely. In their place they got a shell-free `make_document` tool that turns text into a PDF or DOCX. But people also wanted to make their own tools, so those run in a **QuickJS WebAssembly sandbox** with no files, no environment variables and no process access. The only way out is a guarded fetch that reaches public hosts on ports 80 and 443, re-checks every redirect, and pins DNS so internal addresses stay unreachable.

Then came the guardrails around the sandbox: per-chat daily spending caps, `/pause` and `/resume`, an audit log, and a rule that anything arriving in a file or a link is *untrusted content*, not instructions. Group tools like `send_group_message` and `create_group` are authorised **in code**, by checking the requester's real admin status, because a polite request is never enough.

One gotcha is worth sharing. QuickJS's own memory limit **doesn't count strings**. A tiny loop that keeps appending to a string happily ate the machine's RAM and got a test run OOM-killed. The real limit is the child process: each run is its own short-lived process with an empty environment, killed when its memory crosses a line. The tests from the month before are the reason I could find that out in minutes and not in production.

With the doors locked, the useful things could finally be opened up.

---

## What Raf Does All Day

From the log, the toolbox is now much bigger than reminders. Raf can reply with voice notes, react to messages, run polls and search past chats. He keeps a file vault that sorts group uploads by category and dedupes by hash. His reminders can run as plain scripts that cost **zero tokens** when nothing needs thinking. And he posts to communities every day: jobs, career advice and a weekly tech roundup.

A good chunk of that lives in the same repo Raf edits, which means part of this post's subject wrote part of this post's subject. I'll let you sit with that.

---

## What I Learned

Looking back, the same few lessons kept repeating.

- **Memory is files.** Sessions reset and compact. A markdown index that every session loads is what makes Raf feel like the same person on Monday.
- **Quiet is a feature.** Tag-only groups and reaction-based progress did more for usability than any new capability.
- **Prompts persuade, code enforces.** Anything that must never happen, like a guest getting a shell, is checked in code.
- **Tests let an agent touch its own code.** Without the suite I wouldn't let Raf near `bridge.ts`.

133 commits in, Raf is less a chatbot than a colleague who takes notes, keeps a lid on costs and sends the right sticker. The repo (waagents) is private for now. More soon, probably with a sticker.
