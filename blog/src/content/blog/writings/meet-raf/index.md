---
title: "Meet Raf: The WhatsApp Assistant I Built in Four Months (and Who Kept Building Himself)"
description: "A chat buddy that sets reminders, answers in groups and sends the right sticker. Here is how it was built, told in plain words, with no tech background needed."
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

Imagine a friend who lives inside your WhatsApp. You text them "remind me about class at 8" and they do. You send them a PDF and later ask what was in it. You add them to a group and they joke with everyone, but only when someone calls their name.

That friend is **Raf**, and I built him over four months. This is the story of how, told from the record every software project keeps of itself (a log of every change ever made). You don't need to know anything about code to follow it. Whenever a technical word shows up, I'll explain it right there.

I didn't plan for it to get complicated. I wanted a reminder bot. Then, somewhere along the way, Raf was given his own computer and allowed to edit his own code, and a small personal project suddenly needed to be taken seriously.

One thing will repeat through the whole story: **every fix created the next problem.** That's not a flaw in the project. That's just what building something real feels like.

## Day One: A Personal Assistant

The first entry in the log is dated **13 September 2026**. The goal was small: a WhatsApp chat that could save files to my Google Drive (an online filing cabinet), set reminders, put my classes on my calendar and post a Status.

The recipe had four ingredients:

- **A way into WhatsApp.** A free tool called Baileys lets a program sign in to WhatsApp the same way you'd sign in on a laptop, by scanning a code. To WhatsApp, Raf is just another device linked to my account.
- **A brain.** An AI model that reads a message and decides what to do.
- **Hands.** Connections to Google's services, so the brain can actually file a document or add an event.
- **Ears.** A tool that turns voice notes into text.

By the end of that first day, it could post Statuses, understand voice notes, keep a to-do list and send me a morning summary.

Then it sat quiet for six weeks. I used it, and it worked. But I kept hitting the same wall: every new ability meant **me** writing a new piece of code, and deciding in advance exactly what the AI was allowed to do. I was the bottleneck in my own assistant.

---

## The Big Swap: Let a Coding Agent Drive

On **31 October** I changed the whole approach. Instead of giving the AI a short menu of things it could do, I gave it what a human helper would have: a **computer of its own**, with files it can read, a command line it can type into, and web access. Tools like this are called *coding agents*. Now, whenever a WhatsApp message arrived, the agent would sit down at that computer and work out how to help, including with things I had never planned for.

As you'd guess, handing someone the keys to a computer causes four new problems. I solved them in the order they bit me.

**Problem one: it could do anything.** A helper with a full computer can also do risky things, like publish work to the internet. So I made a rule: anything that leaves the computer must be approved by me first. Raf sends me a WhatsApp message asking permission, and I answer with a 👍 or 👎 reaction.

**Problem two: it could break itself.** The agent now lives in a separate, restricted user account on the server, a bit like a guest room where it can work freely but can't get into the owner's bedroom.

**Problem three: it was noisy.** Nobody wants ten "working on it..." texts for every question. So progress became small emoji reactions on my own message (👀 working, ✅ done), and only the final answer arrives as a text.

**Problem four: the bill.** These AI models are paid by how much text they read, and at every step the model re-reads the *entire conversation so far*. Picture re-reading your whole chat history before typing each reply. Long chats got expensive quickly. The fixes were simple and human: summarise old conversation once it gets long, start fresh after hours of silence, and give Raf a **notebook**.

That notebook is the most important idea in this story. It's a folder of plain text notes that Raf reads at the start of every conversation and updates himself. He remembers things **because he writes them down**, not because he's clever. Every time Raf seems to "know" me, it's the notebook doing the work.

Once he could remember, he needed something to be.

---

## Raf Gets a Name

On **11 November**, 18 improvements were merged into the project in a single day, and the assistant became a character. He was named *Raf*, with a personality: casual, dry, short replies. He doesn't reveal what technology sits behind him, and he never pretends to be a human if someone sincerely asks.

A character is only fun if people can talk to him, so Raf joined group chats. That's where he first went wrong. **He answered everything**, and nothing kills a group faster than a bot that replies to every message. So we set a rule: *in groups, Raf speaks only when someone tags him.*

Next came a quiet but tricky problem. In a group, Raf is listening to many people through one single conversation, so he kept mixing them up. The fix was small: every message now gets the sender's name stuck on the front, like name tags at a party. A few days later we added roles (owner, added, guest), checked against the real phone number that sent the message, so a stranger can't simply *claim* to be the boss. Raf also started quoting the message he was replying to, so nobody had to wonder who he was talking to.

We also tried out a deliberately sarcastic voice for one group, adapted from the famous cold, dry computer character GLaDOS. It worked a little too well, so we dialled it back and later replaced it with plain, friendly English. A personality, it turns out, is a **dial**, not a switch.

Groups are also where people send stickers. Which brings us to the bug that ate my week.

---

## The Sticker Saga

Stickers sound like a one-line feature. They were not.

First Raf had to be able to *see* stickers, so we taught him to treat them as pictures. Then he had to *send* them, so we built him a sticker collection he can pick from, and it works in every chat. Then we added a rule I love: **if someone sends Raf a sticker, he answers with a different sticker.** Not the same one back, and no words after it. Just a sticker, like a friend giving you a look.

"No words after it" took **three rounds of fixes** (numbers #26, #27 and #28 in the log). The AI kept adding a helpful little sentence after the sticker, because being helpful is its nature. Asking it nicely didn't work. What worked was a simple filter *outside* the AI that deletes short filler text whenever a sticker has gone out. Some problems you solve by asking better, and some by building a fence.

That fence taught me something uncomfortable. I was now changing Raf's behaviour every few hours, and **Raf is allowed to edit his own code.** He was editing himself.

---

## Tests, Because Raf Was Editing Raf

That is wonderful right up until you realise a mistake he makes today changes how he behaves tomorrow. It's like a surgeon operating on their own brain: you want a very good checklist.

So on **24 November** I spent a day building one. In software these checklists are called **tests**: small automatic checks that prove each part still works the way it should. We wrote about 150 of them, and a robot now runs them every time anyone proposes a change. If a change breaks something, it's stopped before it reaches Raf.

The clever part is the top level. Pilots train on flight simulators before flying real planes, and we built one too: a **pretend WhatsApp and a pretend AI**, so the whole of Raf can be tested without sending a single real message or paying for a single real answer.

While I was there, I also tidied the messiest file, splitting one giant piece of code into smaller, labelled parts. Boring, and the best decision of the month, because the next month needed us to move fast.

---

## The Day We Locked the Doors

By December, Raf wasn't only talking to me. Classmates were messaging him, and he was sitting in group chats. That's the moment a personal assistant turns into something **public**, and a computer with no limits, open to the public, is dangerous. Imagine giving a stranger at a party the keys to your office.

So after weeks of adding features, I spent **28 December** taking power away, across about a dozen changes. Here they are in plain words:

- **Strangers don't get the computer.** For everyone except the owners, Raf can no longer use the command line, browse the web freely or hand work to helpers. Instead they get a safe tool that turns text into a PDF or Word document, because that's what students actually want.
- **Tools built by users live in a glass box.** People wanted to create their own little tools, so we made a sealed space where those tools run: no files, no secrets, no access to the rest of the computer. The only window to the outside world is a guarded one. It lets the tool visit public websites, but never the private "internal doors" of our own server, and it re-checks every redirect along the way.
- **Spending limits.** Each chat has a daily budget, so a busy chat can't run up a huge bill, and I can pause everything with one command.
- **A diary of everything.** Every tool use is written to a record I can review.
- **Don't trust what you're handed.** A file or a web link can contain hidden instructions, like a letter that says "ignore your boss and do this instead". Raf is told to treat anything he's given as *information*, never as *orders*.
- **Powers are checked by the system, not by asking nicely.** If someone wants Raf to post in a group, the system itself checks whether that person is really an admin of that group. A polite request is never enough.

One lesson from that day is a good story. The glass box has a limit on how much memory a tool can use, but it **forgot to count letters and words**. A tiny tool that just kept adding characters to a sentence, over and over, quietly swallowed the computer's memory until it crashed my test. The real fix was a guard *outside* the box: every tool runs as its own short-lived process, and if it grows too big, it's stopped immediately. Thanks to the tests from the month before, I found this in minutes, not in front of real users.

With the doors locked, the useful things could finally be opened up.

---

## What Raf Does All Day

Raf's toolbox is now much bigger than reminders. He can reply with a voice note, react to messages with emoji, run polls and search through past chats. He keeps a shared folder where group files are sorted by topic, without saving the same file twice. He even has reminders that work like an **alarm clock** instead of a thinker: when it's just "ring at 8", there's no need to wake the expensive AI brain at all, so it costs nothing.

And every day he posts to communities, with job openings, career advice and a weekly tech roundup.

A good part of all this lives in the same project Raf is allowed to edit, which means a part of this story's subject wrote part of this story's subject. I'll let you sit with that.

---

## What I Learned

Looking back, four lessons kept repeating, and none of them need a computer science degree.

- **Memory is a notebook.** The AI forgets between conversations. A simple set of notes it reads every morning is what makes Raf feel like the same friend on Monday.
- **Quiet is a feature.** Speaking only when tagged, and showing progress as tiny emoji, improved the experience more than any new ability did.
- **Ask with words, protect with walls.** You can *ask* an AI to behave, but anything that must never happen, like a stranger getting control of the computer, has to be blocked by the system itself.
- **A safety net lets you take bigger risks.** Without the tests, I would never have let Raf touch his own code.
- **Not every problem needs AI.** A reminder for 8am is just an alarm clock. Using a plain scheduled task instead of the AI brain is cheaper, faster and never gets it wrong.

I never set out to build a glass box, a flight simulator or a permissions system. Each one showed up because something real went wrong first, and that's how most good software gets its shape.

One hundred and thirty-three changes later, Raf is less a chatbot than a small colleague who takes notes, watches the budget and sends the right sticker. The project (called *waagents*) is private for now. More soon, probably with a sticker.

---

### Words used in this story

- **Agent:** an AI that doesn't just answer, but takes actions, like opening files or running commands.
- **Command line:** a way of controlling a computer by typing instructions instead of clicking.
- **Server:** a computer that stays switched on somewhere so others can use it. Raf lives on one.
- **Sandbox:** a sealed space where code can run without being able to touch anything outside it.
- **Tests:** automatic checks that confirm each part of a program still works.
- **Log:** the record of every change made to a project.
