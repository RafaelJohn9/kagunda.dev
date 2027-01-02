---
title: "Meet Raf: I Built a WhatsApp Assistant, Then Things Got Interesting"
description: "It started as a small WhatsApp assistant. Four months, 133 changes and quite a few unexpected problems later, Raf had become something much bigger."
pubDate: 2027-01-02
tags:
  - whatsapp
  - ai
  - agents
  - security
  - typescript
  - building-in-public
category: writings
featured: false
draft: false
---

# Meet Raf

I wanted a WhatsApp assistant.

Nothing particularly ambitious. Just something I could message when I needed a reminder, wanted to save a file, or needed to remember something on my calendar. It would be nice if it could understand voice notes too.

I started building it in September 2026.

Somewhere along the way, it got a name: Raf. It joined group chats, learned to send stickers, started remembering conversations and eventually got access to its own computer.

That last part is where things got interesting.

At some point, Raf was allowed to edit his own code. Which sounds rather exciting until you realise that a mistake he makes today could change how he behaves tomorrow.

This is the story of how a small personal project grew into something I had to take rather seriously. I went through the project's Git history (a record of every change made to the code) to put this together. There were 133 changes worth looking back on, and quite a few lessons I didn't expect to learn.

You don't need a programming background to follow along. I'll explain the technical bits as we go.

## It started with a simple idea

The first commit was on 13 September 2026.

I wanted a WhatsApp chat that could save files to Google Drive, set reminders, add my classes to Google Calendar and post WhatsApp Status updates.

The initial setup was fairly straightforward. I needed four things:

- **A connection to WhatsApp.** I used Baileys, a library that lets a program connect to WhatsApp by linking it like a normal device.
- **A brain.** An AI model that could understand messages and decide what needed to happen.
- **A way to get things done.** Connections to Google services so it could actually save files and create calendar events.
- **A way to hear me.** A transcription service that could turn voice notes into text.

By the end of that first day, Raf could already post Status updates, understand voice notes, maintain a to-do list and send me a morning summary.

Not bad for a first day.

Then development slowed down. For about six weeks, I mostly just used it.

The problem wasn't that it didn't work. It was that every time I wanted it to do something new, I had to write another piece of code and explicitly decide what the AI could and couldn't do.

I was essentially building a personal assistant whose abilities depended on how many instructions I had remembered to write.

I wanted something more flexible.

## Giving Raf a computer

On 31 October, I changed the approach.

Instead of giving the AI a fixed list of actions, I gave it something closer to what a human assistant would have: its own computer.

It could read and write files, use a command line, browse the web and run programs. It could figure out how to approach a task instead of waiting for me to have implemented that exact task beforehand.

This is where coding agents come in. They're AI systems that can use tools and interact with computers rather than simply responding with text.

It was a significant change, but giving an AI access to a computer comes with a few complications.

The first was obvious: **it could do almost anything.**

That included things I didn't necessarily want happening without my knowledge. So I introduced an approval system. Whenever Raf wanted to do something that affected the outside world, it had to ask me first.

It would send me a WhatsApp message, and I could approve or reject the action using a simple thumbs-up or thumbs-down reaction.

The second problem was isolation.

I didn't want an error in Raf's code to affect the rest of my server. I moved the agent into a separate, restricted Linux user account. Think of it as giving someone their own room in a house without handing them the keys to every other room.

Then there was the messaging problem.

An assistant that sends ten progress updates for every task quickly becomes annoying. I changed that so Raf would react to my original message while working, using 👀 to indicate that it was working and ✅ when it was done. The actual response would arrive as a normal message.

Finally, there was the cost.

AI models charge based on how much text they process. In a long conversation, the model can end up reading a lot of the same history repeatedly. It's a bit like having to reread an entire notebook every time someone asks you a question.

I introduced conversation summaries, automatic resets after long periods of inactivity and something that would become one of Raf's most important features: memory.

Not some complicated database of everything he'd ever seen. Just a folder of ordinary text files.

Raf reads these notes when a conversation starts and updates them when something is worth remembering. That's how he can retain information between conversations.

It turns out that sometimes a notebook is all the memory you need.

With the foundations in place, I started thinking about something beyond a collection of useful commands.

I wanted Raf to feel like Raf.

## Giving him a personality

On 11 November, 18 improvements were merged into the project in a single day.

Raf started becoming a character rather than just a WhatsApp interface for an AI model.

I gave him a name and a personality. Casual, slightly dry, and fond of short replies. He shouldn't expose all the technical machinery behind him, but he also shouldn't pretend to be a human when someone genuinely asks.

Then I added him to group chats.

That was a mistake. Well, not entirely, but I quickly discovered that nobody wants a bot responding to every single message in a group.

Imagine having a conversation with your friends and someone interrupting every few seconds because they have something to say.

So Raf learned some manners: in groups, he only responds when someone mentions or tags him.

There was another issue. Raf was receiving messages from several people, but the AI was treating them as though they all belonged to the same person.

The solution was simple. Every incoming message now includes the sender's name, much like name tags at a party.

I also introduced roles: owner, added user and guest. These roles are checked against the actual phone number sending the message, rather than trusting someone who simply claims to be an administrator.

Raf also learned to quote the message he was responding to. A small detail, but it makes conversations considerably easier to follow.

We experimented with different personalities too. One group got a deliberately sarcastic version inspired by GLaDOS, the famously cold computer character from Portal.

It was amusing for a while. Perhaps a little too amusing.

Eventually, I toned it down and replaced it with plain, friendly English.

A personality is something you adjust depending on the situation. It doesn't have to be permanently switched on at full volume.

And speaking of personalities, we needed to work on something rather important to WhatsApp groups.

Stickers.

## The sticker problem that wouldn't go away

Stickers seemed like a small feature.

I wanted Raf to understand stickers people sent him and respond with stickers of his own. Simple enough, right?

Not quite.

First, he needed to recognise incoming stickers as images. Then he needed a collection of stickers he could choose from and send in any conversation.

I also wanted a particular behaviour: when someone sent Raf a sticker, he should respond with a different sticker.

No explanation. No accompanying sentence. Just a sticker.

That last requirement turned out to be surprisingly difficult.

The AI kept adding little sentences after sending a sticker. Things like a helpful explanation or a comment about the sticker.

I tried correcting it in the instructions. That didn't work reliably.

After three separate fixes (commits #26, #27 and #28), I stopped trying to convince the AI and added a filter outside it.

If Raf had already sent a sticker, the system would remove the unnecessary filler text.

Sometimes asking nicely isn't enough. You need to enforce the rule in code.

That little problem exposed something bigger, though.

I was now changing Raf's behaviour quite frequently, and he had permission to edit his own code.

Yes, Raf could modify the same project that controlled Raf.

It was time to take testing seriously.

## When your assistant can edit itself

On 24 November, I spent a day building a proper test suite.

In software development, tests are small automatic checks that verify whether a program still behaves as expected. They're especially useful when you're making frequent changes because they catch mistakes before they reach users.

We ended up with roughly 150 tests.

Whenever someone proposes a code change, an automated process runs these tests. If something breaks, the change is stopped before it reaches Raf.

But I wanted to go a little further.

Testing individual functions is useful, but it doesn't always tell you whether an entire application works correctly.

So we built a simulation.

Think of a flight simulator. Pilots can practise flying without putting an actual aircraft and its passengers at risk.

Our version had a pretend WhatsApp and a pretend AI model. We could send messages, simulate responses and exercise the entire application without sending real WhatsApp messages or paying for actual AI responses.

This made testing much cheaper and safer.

I also took the opportunity to clean up one of the messiest parts of the codebase, splitting a large file into smaller, more manageable pieces.

It wasn't particularly exciting work, but it made subsequent changes easier.

And we were about to need that flexibility.

## Opening the doors meant locking a few

By December, Raf wasn't just talking to me anymore.

Classmates were messaging him, and he was participating in group conversations.

That changed the nature of the project.

A personal assistant operating under your supervision is one thing. An assistant interacting with other people, handling their files and executing code is something else entirely.

I couldn't simply assume that everyone using Raf would have the same intentions or permissions.

On 28 December, I spent a considerable amount of time tightening security. About a dozen changes went into making the system safer.

A few important ones stood out.

**First, not everyone gets access to the computer.**

The owners can use the more powerful capabilities. Other users get a restricted set of tools.

For example, they can ask Raf to generate a PDF or Word document, which is much more useful for students than giving everyone unrestricted command-line access.

**Second, user-created tools need isolation.**

People wanted to build their own little tools for Raf. That's a useful capability, but allowing arbitrary user code to run directly on the server would be a terrible idea.

I introduced a sandbox: an isolated environment where user-created tools can execute without accessing the rest of the server.

They don't get access to private files or secrets. Their network access is also restricted through a guarded layer that only allows public websites and checks redirects along the way.

**Third, there are spending limits.**

Every conversation has a daily budget. This prevents one particularly busy chat from generating an unexpectedly large bill. I can also pause the system when necessary.

**Fourth, everything leaves a record.**

Tool usage is logged so I can inspect what happened and investigate unexpected behaviour.

**Finally, Raf must not blindly trust what people send him.**

A PDF, a web page or even an ordinary-looking message can contain hidden instructions telling an AI to ignore its existing rules.

Raf treats external content as information to process, not instructions that automatically override his own rules.

I also moved important permission checks outside the AI itself. If someone wants Raf to perform an administrative action in a group, the application checks whether that person actually has the required permissions.

An AI saying it will behave responsibly is not a security mechanism. The application has to enforce the rules.

There was one particularly interesting problem with the new sandbox.

We had limited how much memory a user-created tool could consume. However, we hadn't properly accounted for the amount of text it could generate.

A small tool that repeatedly appended characters to a string could quietly consume the server's memory until the process crashed.

The solution was to run each tool in its own short-lived process and enforce resource limits outside the sandbox itself.

Fortunately, the tests we had built in November caught the issue during testing.

That's one of the reasons I now appreciate having a proper test environment. Finding a problem while experimenting is much better than finding it while someone is relying on your application.

## So, what does Raf actually do?

After all that, Raf has become quite a capable assistant.

He can:

- Set reminders and manage to-do lists.
- Work with Google Drive and Calendar.
- Understand voice notes and reply with audio.
- Read documents and help generate PDF and Word files.
- React to messages and send stickers.
- Run polls in group chats.
- Search through previous conversations.
- Organise shared group files by topic without storing duplicate copies.
- Participate in communities with useful daily updates, including job openings, career advice and a weekly technology roundup.

One of my favourite additions is how reminders work.

If I ask Raf to remind me to do something at 8, there's no reason to wake up an expensive AI model just to check the time and send a notification.

A normal scheduled task can handle that perfectly well.

It's a small example of something I've learned while building Raf: not every problem needs AI.

Interestingly, some of the functionality now lives in the same project Raf is allowed to edit.

So, in a small way, part of the project has been helping develop itself.

I'll let you decide how comfortable you are with that.

## Looking back

Four months ago, I wanted a WhatsApp assistant that could save files and remind me about classes.

I didn't start out planning to build an isolated execution environment, a testing simulator or a system for managing permissions across group conversations.

Those things came from problems I encountered while building and using the application.

Looking back, a few things stand out.

**Memory doesn't have to be complicated.** Raf's ability to remember things between conversations comes largely from ordinary text files. Sometimes the simplest solution is the one that works.

**Knowing when to stay quiet matters.** Restricting Raf to responding when mentioned in groups made him considerably more useful. More interaction doesn't necessarily mean a better assistant.

**Instructions aren't security.** You can tell an AI not to do something, but if that action must never happen, the application itself needs to prevent it.

**Testing gives you room to experiment.** I became much more comfortable letting Raf work with his own code once I had a way to check that changes hadn't broken everything else.

There are 133 changes in the project's history so far, and I'm sure there will be many more.

The project is currently called `waagents` and remains private for now.

I'm still figuring out what comes next, but I'm particularly interested in seeing how far this approach can go.

For now, Raf lives on my WhatsApp.

And yes, he still sends stickers.

---

### A few terms used in this article

- **Agent:** An AI system that can take actions, such as reading files or running commands, rather than only generating responses.
- **Command line:** A way of interacting with a computer by typing instructions.
- **Server:** A computer that stays running so applications and services can be accessed.
- **Sandbox:** An isolated environment where code can execute without freely accessing the rest of a system.
- **Tests:** Automated checks that verify whether software behaves as expected.
- **Git history:** A record of changes made to a software project over time.
