---
kind: legal
status: live
published: true
---

# Privacy Policy — Dioreo

**Effective date:** 11 December 2026
**Version:** 1.17
**Applies to:** the Dioreo Discord applications, the public **Dioreo** app and its companion **Dioreo Admin** app (together, the "Bot"), and this documentation website (the "Site")



## 0. The short version

We store **your Discord user ID**, **your display preferences** — timezone, visibility toggles, region, and colour settings — and *(from v3)* **counts of how you use the Bot**, which only you see on `/settings`' Your Stats page and can reset at any time. That's essentially it.

**We don't keep your messages.** In a server the Bot has been added to, Discord tells it each time a message is posted (who posted it, where and when). Discord sends it the message's text when the message mentions the Bot and, where Discord has granted the Bot its Message Content permission (it has), for every message in a channel the Bot can see. The Bot uses that text only to tell whether the message starts by addressing it as a text command (`@Dioreo today`, or `d today` or `dior today`); it answers those and ignores every other message as soon as it arrives. One more reader, in the developer's own server only: **Dioreo Admin** reads the posts that two Call of Duty: Mobile news channels it follows deliver there, to draft calendar and draw entries: the next season's go into the Bot's staged Next Season Draft, which no one sees until the developer reviews it and makes it live, and the current season's wait for the developer to check them (§5.1). Those posts come from the news channels' own announcement webhooks, not from you, and nothing anyone writes anywhere else is read for this. **No message is ever stored.** The other exception is a message someone deliberately right-clicks and runs one of the Bot's Apps on (for example **Convert Times**): Discord hands that one message to the Bot for that one action. It is used to answer and is not stored. See §3.

**Your data is stored in Canada.** No advertising, no ad-tech tracking, no cookies on the Bot or this website, no third-party analytics service, and no profiling — nothing is sold or shared for marketing, and nothing is ever used to personalise what you individually see, apart from showing you your own counts on Your Stats (§2.1e). We *do* keep our own record of how the Bot is used — which commands are run, how fast they were, whether they worked — identified by a **keyed hash** rather than your Discord ID. That is described in full in §2.4b.

**This website stores exactly one thing on your device:** whether you chose light or dark mode. It never leaves your browser and identifies nobody — see §2.6.

You can have everything deleted by emailing **harkirat117@gmail.com** — see §9.

*This summary is for convenience. The sections below are the actual policy.*



## 1. Who is responsible for your data

The **data controller** is:

**Harkirat Mangat**, also known as **"dior"** or **"diorswrld"**, an individual based in Ontario, Canada. 📧 **harkirat117@gmail.com** 💬 **Discord:** [diorswrld](https://discord.com/users/1139845545754632283)

This is a hobby project run by one person. There is no company, no data protection officer (none is required — our processing is small-scale, the one systematic record we keep is pseudonymised (§2.4b), and none of it monitors people), and no privacy team. Email reaches a real person.

**The Bot was called Dior's Builds until 4 August 2026.** That was a change of name, nothing more. **The controller did not change** — it is the same individual named above, at the same address, and no data was sold, transferred, shared, or disclosed to anyone as a result. Nothing about what is stored, why it is stored, who receives it, or how long it is kept was affected. Under GDPR terms: there is no new controller, no new processor, no new recipient, and no new purpose. A request you sent to Dior's Builds is a request to Dioreo and is handled the same way.

### 1.1 EU representative

We have not appointed an EU representative under **GDPR Article 27**. We rely on the exemption in **Article 27(2)(a)**: our processing is small-scale, pseudonymised where it is systematic (§2.4b), does not include special-category or criminal-conviction data on any scale, and is unlikely to result in a risk to the rights and freedoms of individuals.

If that assessment ever stops being accurate, we will appoint a representative and update this policy. EU and UK users can reach us directly at the address above, and we answer.



## 2. What we collect

### 2.1 Information stored about you

Everything below lives in a single `UserPreference` record keyed to your Discord user ID. **A record is only created once you actually use the Bot.**

| Data | What it is | Why we have it |
|---|---|---|
| **Discord user ID** | Your permanent numeric Discord ID | The key linking your preferences to you. Required. |
| **Timezone** | An IANA timezone you set (e.g. `America/Toronto`), and *(from v3)* when you last chose it | So `/timestamp` and countdowns show correct local times, and so `/remind` shows times in your zone only once you have picked one (UTC until then) |
| **Timestamp style** | Your preferred timestamp format | Remembers your `/timestamp` choice |
| **Visibility settings** | Public or private replies, per feature group | Remembers whether you want replies others can see |
| **Region preference** | Your CP pricing region, and whether it's pinned | Shows the right prices without re-selecting |
| **Accent colour style** | Which colour source you've chosen | Controls how your messages are coloured |
| **Cached colour values** | Hex codes and 6-swatch palettes derived from your Discord profile images | Avoids re-analysing your avatar on every command |
| **Colour source hashes** | The Discord asset hash a cached colour was computed from | Detects when you change your avatar so the cache refreshes |
| **Seen announcements** | The IDs of any bot-wide announcements you've already been shown | So an announcement is delivered to you once, not repeatedly |
| **Announcement delivery counts** | For a bot-wide announcement configured to repeat, how many times you've been shown it and when you were last shown it | So a repeating announcement stops once you've seen it enough times, with at least a day between showings |
| **Announcements off** | Whether you turned announcements off, kept only while they are off | So Dioreo stops showing announcements after your commands. Turning them back on (in `/settings`, `/remind` or under an announcement) deletes it |
| **CP currency preference** | Which storefront `/draw calculator` quotes prices from | Shows the right purchase recommendation for your currency without re-selecting |
| **First command date** | When you first ran a command yourself (a slash command or a right-click). Clicking a button on someone else's message doesn't count | Shown in `/settings` as "Dioreo User Since" |
| **Your Stats** | Counts of your own use of the Bot — see §2.1e | Shown back to you on `/settings`' Your Stats page |

**Is a Discord user ID personal data?** Yes — we treat it as such. It's a persistent unique identifier that can be linked back to you, which brings it within GDPR Art. 4(1) and PIPEDA's definition of personal information. We say so rather than arguing otherwise.

### 2.1a Settings that belong to a server, not to you

If you administer a Discord server, you can use `/admin` to decide where the Bot answers publicly and where it answers only to the person who asked. Those choices are stored in a separate `GuildSettings` record keyed to the **server's** ID, not to yours, and **a record is only created once an admin actually saves a rule.**

| Data | What it is | Why we have it |
|---|---|---|
| **Server ID** | The server's permanent numeric Discord ID | The key linking the rules to the server. Required. |
| **Channel and role IDs** | The channels and roles named in the rules an admin set | Without them a rule cannot say *where* or *for whom* it applies |
| **Command settings** | Which of the Bot's commands have their own settings there, and those settings: a default (public or private) and any channel or role exceptions | Applies the admin's choice |
| **Text-command settings** | Whether the Bot answers text commands there by default, any channel, role or command exceptions, and a prefix the server chose in place of `d` | Applies the admin's choice |
| **Last editor's Discord user ID** | The single ID of whoever most recently saved a change | So a server's other admins can see who changed a shared setting |
| **Change log** | One entry per saved change: the server ID, the Discord user ID of whoever made it, whether it was one of the server's admins or the Bot's owner (acting on a server admin's request), when, and what changed (for example "Default: Public → Private", naming channels, roles and commands by ID) | So a server's admins can export a record of who changed what. It cannot be cleared from Discord, so a change cannot be hidden by whoever made it |

Only the editor IDs are personal data: the last editor's ID on the settings record, and the ID on each change log entry. The rest describes a server's configuration. The settings record's ID is overwritten each time the settings are saved; the change log keeps one entry per change and **deletes each entry 60 days after it was written** (§7). **It is not linked to your `UserPreference` record, is never used to personalise anything, and is not shared with anyone** — it exists so that an admin who finds a rule they did not set can tell which of their colleagues set it. If you would rather it were not stored, §9 applies to it in the same way as to everything else.

**A short notice when a server rule changes your answer.** If you asked for a public answer and a server's rule made it private, the Bot tells you why in a private message, at most twice after each change to that server's rules. To count to two it keeps one small record per person per server: a keyed hash of your Discord user ID (the same one §2.4b uses, never the ID itself), the server ID, which version of the server's rules it last told you about, and how many times. It is deleted 90 days after the notice was last shown.

**Kept by the Bot's developer about a server, not by its admins.** Counts, per day, of the Bot's own text-command answers that nobody used there (a "Did you mean" card nobody pressed, a "No match" line), each naming only the command the Bot answered for and the form that reached it (`d`, `dior` or a mention), never who typed it or what they typed, deleted after 30 days, so a word that sets the Bot off in ordinary chat can be fixed; any limit the developer set on how many text-command replies the Bot posts there in 10 seconds; and, if the developer blocked the server, its ID, so the Bot leaves it again if it is re-added. None of it identifies a person.

**These settings never override your own.** A server rule can only make the Bot *quieter* — it can require that an answer be shown privately. It cannot make an answer public if you asked for a private one, and it cannot read or change any preference in §2.1.

### 2.1b Records about who administers the Bot, and what's been announced

Two more small records, neither of which most people ever appear in. Both are keyed to a Discord user ID and both exist to run the Bot's own admin tooling, not to build a profile of anyone using it.

| Data | What it is | Why we have it |
|---|---|---|
| **Admin allowlist entry** | The Discord user ID of someone the Bot's owner has granted admin access, which specific admin pages/commands they can use, an optional note, and the ID of whoever granted it | Lets the owner delegate parts of the Bot's data-management tools without a code change per person |
| **Announcement record** | Text written by the owner or a granted admin for a bot-wide notice, when it was posted, who posted it, when it expires, and an optional banner image URL and an optional number of times to repeat it | Lets the Bot tell every user about something once (or, if configured, a limited number of times), without a message per person |
| **Change log entry** | A record of one action taken through the Bot's own admin data-entry tool (`/manage`) — which admin did it, what kind of action, which section of data, and a short human-readable description of what changed | Lets the owner see who changed what in the Bot's own data, for accountability over the Bot's content rather than over any user |
| **Screenshot batch** | While an admin is turning Gunsmith screenshots into builds with `/autobuild`: that admin's Discord user ID and what was read from each screenshot, waiting for them to save or discard it | Lets an admin come back to unfinished work after a pause or a restart; **deleted once every build in it is saved or discarded** |

None of these records is linked to your `UserPreference` record or used to personalise anything — the allowlist entry only exists for someone the owner has explicitly granted access to, the announcement record's only personal data is who wrote it, the change log entry's only personal data is which admin performed a data-entry action, and a screenshot batch's only personal data is which admin it belongs to. You can read the schemas yourself: [`models/AdminUser.js`](../../models/AdminUser.js), [`models/Announcement.js`](../../models/Announcement.js), [`models/ChangeLog.js`](../../models/ChangeLog.js), [`models/AutobuildBatch.js`](../../models/AutobuildBatch.js).

### 2.1c Records the web admin portal keeps

The Bot's owner and any admin granted access can sign into a browser-based management portal at `portal.dioreo.app`. **This portal is not reachable by ordinary users** — it is not linked from the public site, and signing in requires already holding admin access described in §2.1b. Two records back it, both created only once an admin actually uses the portal.

| Data | What it is | Why we have it |
|---|---|---|
| **Portal session** | A hashed session id, your Discord user ID, your Discord username and display name, your avatar image hash, when you signed in, when you were last active, and a short device/browser string (e.g. "Mozilla/5.0 ...") | Keeps you signed in for up to 12 hours, lets the owner see and end active sessions from the Access page, and shows your username and avatar in the portal's own header so you can see which account is signed in |
| **Staged change (Changeset)** | The Discord user ID of whoever staged it, which part of the portal it belongs to, the pending edits themselves, and their status (draft, staged, blocked, or committed) | Lets a multi-step edit be composed, previewed and committed as one action, and survive a session expiring before it's finished |

**The session id itself is never stored** — only a one-way hash of it. A database compromise cannot be turned into a working login. The device/browser string is a category of data this policy has not previously described; it identifies your browser and operating system, not you personally, and exists solely so the owner can distinguish one active session from another on the Access page (e.g. "which of my two logged-in sessions is this").

**Neither record is linked to your `UserPreference` record and neither is used to personalise anything.** They exist purely to run the portal's own login and staging mechanics for a small number of admins. If you would rather your portal session record were not stored, §9 applies to it in the same way as to everything else described in this policy. You can read both schemas yourself: [`models/PortalSession.js`](../../models/PortalSession.js) and [`models/Changeset.js`](../../models/Changeset.js).

### 2.1d Saved draw calculations

`/draw calculator` saves a **calculation** — an ordered list of the draws you're pricing out and how far along you are on each, so you can close the panel and come back to it instead of starting over. **A record is created as soon as you pick your first draw**, not only when you name one: the calculator remembers what you were filling in so that your result is still there when you return.

| Data | What it is | Why we have it |
|---|---|---|
| **Discord user ID** | The owner of the calculation | So only you (or, per §2.1's admin override, the owner) can load, edit or delete it |
| **Calculation name** | An optional label you give it | Lets you tell two saved calculations apart on the calculator's first screen |
| **Draw list** | Which draws you're pricing, in the order you put them, and how far you are on each: pulls done, and for a Series Armory how many items it holds and the spins you've done toward the next one. A draw you picked from this season's list also keeps that draw's title | This IS the calculation — the whole point of saving one |
| **Region, CP balance, Mythic Card and Coin balances, upgrade toggle and per-draw upgrade levels, 2X entitlements** | The same settings the calculator's setup form asks for | Recomputes the cost breakdown and purchase recommendation without re-entering them every time |
| **Whether you have pressed Calculate** | A single true/false flag | So reopening the calculator shows your finished breakdown rather than making you fill the form in again |

**An unnamed calculation is temporary — it is automatically deleted 30 days after creation.** Naming it exempts it from that expiry, on the theory that giving something a name is the signal you intend to keep coming back to it. Deleting a calculation yourself (via the calculator's own delete control) removes it immediately, no 30-day wait required. You can read the schema yourself: [`models/DrawBasket.js`](../../models/DrawBasket.js).

### 2.1e Your Stats

From the v3 release, your `UserPreference` record also keeps a small set of counts about **your own** use of the Bot, so `/settings` can show them back to you on its **Your Stats** page:

- how many commands you've run, and how many times each one
- which weapon builds you've opened, and how often
- the total CP of the draw calculations you've calculated, and the biggest one
- which hours of the day you use the Bot, in your own time zone; how many days you've used it; your current and best streak of days in a row
- how many panels you've shared with Show Everyone, and when you last used the Bot

**Who sees it:** you. The page shows only your own counts, publicly only if your `/settings` replies are public. It also says which number user you are by first command and what share of counted users you've out-used; that comparison reads everyone's totals but shows nobody else's.

**What it does not do:** it decides nothing and changes nothing the Bot does for you. It is a **separate record**, never built from the interaction records in §2.4b, which stay keyed by a hash. Counting started with v3; nothing earlier was counted.

**Reset or delete:** the **Reset My Stats** button on the page clears every count at once (Dioreo User Since stays). Deleting your data (§9) deletes it with the rest of your record.

### 2.1f Reminders

If you turn on a reminder with `/remind` or the bell on a command, the Bot keeps a small record so it can send you one DM a day, a minute after the game's daily update (00:01 UTC), with only what you picked. Nothing is stored for anyone who never turns a reminder on.

| Data | What it is | Why we have it |
|---|---|---|
| **Discord user ID** | Your permanent numeric Discord ID | So the Bot knows whom to DM. Required. |
| **What you follow** | The reminder categories you turned on (for example "New draws" or "BP ending"), and any single draw, event or playlist you asked about, with whether you want to hear when it releases or when it is leaving | This IS the reminder |
| **Delivery state** | The day the last reminder was sent, when the one-time tip to set your timezone was sent (only if you had none), and, if Discord refused a DM, when that started, whether you have been told, and whether your reminders were turned off because DMs kept failing | So you get one DM a day at most, and so the Bot can tell you on your next command that a DM could not reach you, and turn your reminders off after a few more failed days instead of trying forever (you set them again once DMs work) |

**Stop all** in `/remind` deletes the whole record immediately, and turning off the last thing you follow deletes it too. A one-off reminder (one draw's release, say) removes itself once it has been sent. You can read the schema yourself: [`models/ReminderSubscription.js`](../../models/ReminderSubscription.js).

### 2.1g Builds you submit or dispute

If you send a build through **Submit a Build** (on `/gunsmith`'s card for a weapon Dioreo has no build for yet), or claim a submitted build through **Dispute a Build** (in `/help`), the Bot keeps what you sent and sends it to Dioreo's developer as a Discord message in a private channel of the developer's own server, or as a DM if that message cannot be sent. Nothing is stored for anyone who never uses either.

| Data | What it is | Why we have it |
|---|---|---|
| **Discord user ID** | Your permanent numeric Discord ID | So the developer can DM you the outcome, and so a dispute can be checked. Kept **even if you chose to stay anonymous**: anonymous means your name is not shown on the build, not that the developer cannot see who sent it |
| **What you sent** | For a submission: the weapon, the Gunsmith Code, the attachments, your notes, how you want to be credited (your @, your username, or anonymous) and, if by username, your Discord username as it was when you sent it, and whether you attached a screenshot. For a dispute: which build, whether you want it removed or credited to you, your proof link, your notes, and whether you attached a screenshot | This IS the submission or dispute |
| **Your screenshot** | The image you attached, if any | It is sent to the developer inside that message; the Bot does not keep its own copy. If your build is approved, it becomes the build's image, like any other build's |
| **Its outcome** | Pending, approved or denied (removed, credited or denied for a dispute), when, and which build it became | So it is acted on once, and so you are told |

**If your submission is approved**, the build keeps your Discord user ID with it (`submittedBy`), and its credit line (`credit`) shows "Submitted by" your @ or your username, as you chose; otherwise it shows "By *anonymous*". You get a DM thanking you; a denied submission sends nothing. For a dispute, you get a DM with every outcome. One submission or dispute per person every 10 minutes. You can read the schemas yourself: [`models/BuildSubmission.js`](../../models/BuildSubmission.js) and [`models/BuildDispute.js`](../../models/BuildDispute.js).

**Credit added by hand.** Dioreo's developer and admins can also credit a build themselves: to a Discord user (shown as their @, or by their username), to a name, or to a link with a name (a creator's channel, say), under "Submitted by", "Credit:" or "Build by", or as "By *anonymous*". It is stored with the build as `credit`: how it shows, and the Discord user ID, name or link it names. This happens without the person credited doing anything, so if a build credits you and you want it changed or removed, use **Dispute a Build** or ask us (§9).

**Bugs & Suggestions.** If you send a note through **Bugs & Suggestions** (under `/help`), the Bot sends it to Dioreo's developer the same way (that private channel, or a DM): what kind of note it is, your words, your Discord user ID and username, when you sent it, and a screenshot if you attached one. The Bot stores none of it; that message is the only copy, and the developer deletes it if you ask. To stop one person sending many at once, the Bot remembers in memory only when you last sent one, for 10 minutes.

### 2.1h Text-command spam penalties, and the developer's lists

If someone sends text commands fast enough to flood a channel, the Bot stops answering their text commands for a while, in every server: one minute the first time in a day, then longer each time, up to 12 hours (Terms §6). Nothing is kept about anyone who doesn't reach that.

| Data | What it is | Why we have it |
|---|---|---|
| **A short score, in memory only** | How many text-command replies and "slow down" notes the Bot gave you in the last 60 seconds, and which step of the ladder you reached today. Never written down; cleared at 00:00 UTC and by a restart | To tell a flood from ordinary use |
| **A penalty record, while one runs** (`TextPenalty`) | Your Discord user ID, the step (1 minute to 12 hours), when it ends, the server and channel where it started, and the ID of the Bot's own countdown message there | So a restart doesn't lift it, and so the countdown message is deleted when it ends. **Deleted when the penalty ends**, and a day later at the latest. Never the words of any message |
| **A note to the developer** (in that private channel, or a DM) | At the 6-hour and 12-hour steps: your user ID and the server's name | So a likely hijacked account or bot is looked at by a person |
| **The developer's lists** (`BotControls`) | The user IDs the developer has exempted from penalties, and the user IDs the developer has blocked from using the Bot | An exemption for someone wrongly caught; a block for abuse a penalty doesn't stop (Terms §13.2). A blocked person's text commands are ignored, and their slash commands get one private line saying the Bot isn't available to them. Kept until the developer removes them |

You can read the schemas yourself: [`models/TextPenalty.js`](../../models/TextPenalty.js) and [`models/BotControls.js`](../../models/BotControls.js).

### 2.2 About the colour data specifically

If you use the accent-colour or "View Colors" features, the Bot downloads your Discord **avatar, banner, avatar decoration, or nameplate image** and analyses it to extract dominant colours.

If you have set a **server profile** — Discord's per-server override for any of those images, or for your Display Name colours — the Bot uses that server's version while you are using it in that server, and your ordinary profile everywhere else. Discord includes your server profile in the data it sends with each command you run in a server. The colours derived from a server profile are cached separately from the ones derived from your ordinary profile, so both are kept rather than one replacing the other; nothing about how they are stored, why, or for how long differs between the two.

- **The images themselves are never stored.** Fetched, analysed in memory, discarded.
- **Only the resulting colour values are saved** — hex codes and palettes.
- **Display Name colours** are the two colours you picked in Discord's Nitro settings, stored as-is rather than extracted from an image.
- The stored "source" value is Discord's own asset hash, used purely to notice when you've changed your image.
- **Someone else can look at your colours**: right-click your name → Apps → **View Colors** shows your palette to whoever asked. If you use Dioreo, it is read from and saved to your own preference record, as above. If you don't, **nothing is saved about you**: the colours are cached for 30 days in a separate table keyed only by a one-way fingerprint of the image (built from Discord's asset hash), with **no Discord user ID or name**, so the same picture loads quickly the next time anyone views it. Someone who already knows your current avatar could match it to its cached colours; the cached entry itself never says whose it was. See [`models/ColorCache.js`](../../models/ColorCache.js).

### 2.3 Temporary data held in memory

Exists only in the server's memory while it runs, and is **lost on every restart or deploy** (typically hours to days):

- Anti-spam cooldown timestamps (your user ID → time of your last interaction)
- A short-lived cache of your Discord profile data
- A per-message colour choice, so a message keeps its colour when you click buttons
- For the admin-only right-click Apps (§3): the text and images of the message an admin right-clicked, for up to 30 minutes while they decide what to keep
- For a server the Bot is installed in: the server's name, channels and roles, as Discord sends them
- In a server the Bot is installed in: the Discord user and member details (name, avatar, roles) that arrive with each message posted there, cleared every hour. The messages themselves are not kept, not even in memory (§3)
- For text commands (§3): your last text command and when you ran it, when the Bot last answered in each channel, which messages it has already answered, the words after a command that it looked up as a weapon or a season (so the same words don't search again), and a button's choices when they are too long to fit in the button, each cleared within a quarter of an hour; and whether it has already told you it can't post in a channel, kept for a day

### 2.4 Operational logs and alerts

The Bot keeps an **alert log** of technical events — crashes, database problems, gateway disconnects, daily health checks — recording the alert level, a description, timestamps, process memory use, and uptime. Alerts are also posted to a **private Discord channel** that only the administrator can see, via a Discord webhook.

These concern the *bot's health*, not you, with one deliberate exception: **when a command fails, the alert names the Discord user ID of the person whose command it was**, the server it ran in (or that it was a DM), how the Bot was installed there and which of its two apps answered, together with the error. That is so the administrator can tell who was affected and, where it helps, follow up. At most one such alert is sent per command every ten minutes. Separately, an error captured in a crash report could incidentally contain a Discord user ID. These logs are never used to analyse or profile users.

**Alert logs are automatically deleted after 30 days.**


### 2.4a Server logs (Google Cloud Logging)

The server the Bot runs on ships its console output to **Google Cloud Logging**, where it is retained for **30 days** and then automatically deleted. These are operational logs — startup and shutdown events, command routing, errors and stack traces, database connection state, and the running version and commit.

From the v3 release (27 October 2026) each log line also carries the context of whatever the Bot was doing when it was written: an interaction ID, which command was running, which part of the Bot handled it, which source file emitted the line, and a **keyed hash** standing in for the person whose command it was. This is deliberate and systematic rather than incidental, and it is what makes a fault traceable to the thing that caused it. **The keyed hash is the same one described in §2.4b, and the same limits apply**: it is not your Discord ID, it cannot be reversed into one without a secret key held outside the database, and it is never used to build a picture of any individual. These logs still purge on the same 30-day schedule.

**When a command fails, the error line deliberately names the Discord user ID of the person whose command it was**, the server it ran in (or that it was a DM), how the Bot was installed there and which app answered. A keyed hash cannot be turned back into a person, and after a fault the administrator needs to know who it affected. An error or stack trace could also contain a raw Discord user ID incidentally. These logs are readable only by the administrator, purge on the same 30-day schedule, and are never used to analyse or profile users.

**Google Cloud Error Reporting** (enabled 6 August 2026) reads those same server logs and groups repeated errors together so the administrator can see that one fault occurred fifty times rather than scrolling fifty near-identical stack traces. It is a **view over the logs already described above** — the same data, in the same Google Cloud project, in the same region, processed by the same provider. It introduces **no new collection**: nothing is sent to it that was not already being logged, and no software from it runs inside the Bot. Error Reporting keeps its copy for **30 days**, the same period as the logs it reads.

### 2.4b Interaction records (how the Bot is used)

From the v3 release (27 October 2026) the Bot keeps a record of each interaction with it — each slash command, text command, button press, dropdown choice and search. One record per interaction, held in the same MongoDB Atlas database §5 already names. This is our own first-party record; **no third-party analytics service, SDK or tracking technology is involved**, and none ever has been.

**Each record holds:** a **keyed hash** standing in for you (see below), the server ID if you were in a server, whether the Bot was installed to that server or to your own account, which command and subcommand you used, whether you arrived by slash command, text command, button, dropdown, autocomplete or modal (and, for a text command, which form you used: a mention of the Bot, a mention of its role, or the `d` or `dior` prefix, and whether a typo was forgiven), how the interaction turned out (it worked, it errored, it timed out, a server rule made it private, a rapid double-click was ignored), how long the Bot took to answer, how long each external service it called took, the Bot's version and commit, and the time.

**Your identifier is a keyed hash, not your Discord ID.** Before anything is written, your Discord user ID is put through **HMAC-SHA256** with a secret key that lives only on the server and never in the database. What is stored is the 64-character result. The same person always produces the same hash, so we can tell that one person ran five commands, without the record containing anything that names them. Being honest about what this does and does not protect: it defeats someone who obtains the database alone, because there is nothing in it to reverse. It does **not** defeat someone holding both the database **and** the key, who could hash candidate IDs and match them. We do not consider that a reason to overstate it. The server ID is stored as-is, because a server is not a person.

**What it is for:** understanding which features are actually used, finding what is slow, and seeing what breaks and how often. **It is never used to personalise what you individually see, never used to build a profile of you, never used for advertising, and never shared.** Your Stats (§2.1e) is a separate record and is never built from these. The Bot behaves identically for everyone regardless of what these records say.

**Search text is included, and here is exactly what that means.** When you type into one of the Bot's own search fields — a weapon name in `/gunsmith`, for instance — the text you typed is recorded, **once per search rather than once per keystroke**, lowercased and cut off at 100 characters. This is how we find out that people type `kilo` when the weapon is called `KILO 141` and nothing came back, which is the only way that gets fixed. A separate summary table counts how often each term was searched and how often it found nothing, and that table holds **no user identifier at all**, not even a hash.

⚠️ **This is not message content, and we will not blur that line.** Text you type into a slash command's own field is text you are deliberately sending to the Bot — that is how commands work, and Discord delivers it to us for that purpose. Search text comes only from those fields. **Nothing from a message is recorded here**: for a text command the record holds which command ran and which form you used, never the words of your message, and every other message is ignored, as §3 says.

**Retention:** these records are kept indefinitely, alongside daily summaries. §7 says so plainly rather than implying otherwise. If you ask us to delete your data (§9), we hash your ID and delete every matching record.

The schemas are readable at [`models/AnalyticsEvent.js`](../../models/AnalyticsEvent.js) and [`models/SearchTerm.js`](../../models/SearchTerm.js). A third record, [`models/BootRecord.js`](../../models/BootRecord.js), is written once each time the Bot starts up and contains **nothing about any user at all** — a version, a commit, how many servers, and whether startup went cleanly.

### 2.5 If you use GitHub

Filing an issue or pull request on our GitHub repository means GitHub processes your data under [GitHub's Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). That's GitHub's processing, not ours, and it is entirely separate from using the Bot.

**The repository's visibility may change at any time, without notice.** It may be public or private at any given moment, at the maintainer's discretion. If it is public, anything you post there is visible to anyone. **This policy, the Terms of Service, and the Bot's behaviour do not depend on that setting** — they apply identically either way, and these documents remain published at their permanent public URLs regardless.

### 2.6 This website, and the two things it stores on your device

These documents are served as a static website. It has no accounts, no forms, no analytics, no third-party scripts, and no server-side session of any kind — the hosting provider serves files and nothing else.

It stores **two** items in your browser's own storage, and neither one ever leaves it:

| Name | Where | Value | Purpose | Expires |
|---|---|---|---|---|
| `db-theme` | Local storage | `light` or `dark` | Remembers the appearance you picked, so the site does not reset to dark every time you open a page | Never — it stays until you clear it |
| `db-booted` | Session storage | `1` | Set on the What's New, Changelog and Devlog pages so their opening animation plays once per browsing session instead of on every page you open | When you close the tab |

Three things follow from that, and they are the whole of it:

- **Neither is a cookie.** Cookies are transmitted to the server with every request; local and session storage never leave your browser. The provider serving this site never receives either one, and neither do we.
- **Neither identifies anybody.** One holds one of two words, the other holds the digit `1`. They contain no identifier, are not combined with anything else, and cannot distinguish you from any other reader.
- **Only one of them is written because you asked.** `db-theme` is written when you press the light/dark switch and at no other time — never touch the switch and it is never written. `db-booted` is different, and we would rather say so plainly: it is written when you open What's New, the Changelog or the Devlog, without your asking, and its only purpose is to stop those pages replaying their opening animation each time you move between them. It holds no information about you and it is gone when you close the tab.

**Why there is no consent banner.** Consent rules for storing things on your device are technology-neutral — they cover local and session storage, not only cookies, so "it isn't a cookie" would not on its own be a defence. The exemption that applies is for storage strictly necessary to provide a service you have explicitly asked for. A display preference you set by pressing a switch is plainly that. `db-booted` rests on the same exemption for a different reason: it carries nothing about you, it exists only so that the pages you asked for behave sensibly on the second and third visit within one session, and it is discarded when that session ends. Neither item is used for analytics, advertising, measurement, or tracking of any kind, so no other basis is needed.

**To remove them:** clear site data for this domain in your browser settings, or use private browsing. `db-booted` also clears itself when you close the tab. Removing them costs you nothing but the appearance setting and one replayed animation.

**This section describes `dioreo.app` only.** The separate admin portal at `portal.dioreo.app` is a different application on a different subdomain, reachable only by the Bot's owner and granted admins, and it sets two cookies, both used only for signing in: `portal_oauth_state`, a random value set when someone opens the portal's sign-in link and kept for at most 10 minutes so the sign-in cannot be forged, and `portal_session`, the signed-in session described in §2.1c, kept for at most 12 hours. Neither is set on `dioreo.app`, and neither is used for anything else. Nothing here about "no cookies" was ever meant to describe that portal, and we say so explicitly now that it exists, rather than let a general statement about the public Site read as broader than it is.

**Until you press the switch, no appearance preference is stored at all** — the Site simply follows whatever light or dark setting your operating system or browser is already using. That happens through an ordinary CSS media query: your browser applies one set of colours or the other while drawing the page. We are not told which it chose. There is no server-side component that could be told — these are static files.

The one place the Site reads that setting in code, it does so only to keep the switch's on/off state honest for screen readers, in your own browser. **It is never stored, never written to a log, never combined with anything else, and never sent anywhere.** We mention it because a colour-scheme preference is one of the signals that *can* be used to help fingerprint a browser when it is collected and transmitted, and we would rather state plainly that this one is not.



## 3. What we do NOT collect

| ❌ We do not have | Why |
|---|---|
| **Your messages** | The Bot runs with the `Guilds` and `GuildMessages` gateway intents, plus Discord's Message Content intent where Discord has granted it. So in a server it has been added to, Discord tells it when a message is posted (who, where, when), and sends the message's text when it mentions the Bot and, with Message Content, for every message in a channel the Bot can see. The Bot only checks whether a message starts by addressing it (a mention of the Bot, or the prefix `d` or `dior`) and answers those as text commands; it ignores every other message the moment it arrives. **It stores no message**, and its message cache is switched off, so not even a copy stays in memory. Running a text command keeps what the same slash command keeps about you (§2), including its count in Your Stats (§2.1e), plus the interaction record in §2.4b. If the Bot can't post in the channel where you ran one, it sends you one direct message saying so, at most once a day per channel. **And a message someone runs a right-click App on.** Discord delivers that single message (its text and attachments) with the action, as it does for every app. Convert Times reads its dates and times; View Colors reads only who wrote it; the admin-only Apps (Add to Patch Notes, Add to Draws, Add to Calendar, Autobuild Loadout) read its text or images to pre-fill an admin form. **None of them stores the message.** An admin form may save text or images the admin chose to keep as the Bot's own game content (patch notes, draws, calendar, loadouts). |
| **Your DMs** | The Bot has no direct-message intent, so Discord never sends it the messages in your DMs, apart from one you run a right-click App on, as above. The Bot only ever *sends* you a DM, and only if you turned on a reminder (§2.1f), sent a build or a dispute (§2.1g), or ran a text command in a channel where it can't post (once a day per channel, as above). |
| **Your email address** | Never requested, never received from Discord. |
| **Your real name** | Never requested. |
| **Your Discord username or display name** | Used momentarily to render a response, never written to the database, except in an admin's own portal session (§2.1c). |
| **Your IP address** | Discord handles the Bot's connection; we never see it. Loading *this website* is a normal web request, so the host that serves it necessarily processes your IP the way any web server does — that is described in §5, and it never reaches us or our database. The admin portal does not record it either. |
| **Payment information** | The Bot is free and has no payment feature. |
| **A list of your servers** | Not collected or stored. |
| **Third-party analytics or tracking data** | No analytics SDK, no tracking pixel, no ad network, no fingerprinting, no cross-site or cross-app tracking of any kind. The Bot's own first-party record of how it is used, identified by a keyed hash rather than your Discord ID, is described in §2.4b — it never leaves our own database and is never used to personalise anything. |
| **Cookies** | None on the Bot or the public Site. The Bot runs inside Discord. The admin portal sets two sign-in cookies for the admins who use it (§2.6). This documentation website sets no cookies; it stores a single light/dark preference in your browser, which is described in full in §2.6 and is never transmitted. |
| **Voice data, location, contacts, or biometrics** | Not applicable, not collected. |

We do **no** profiling of individuals, no behavioural advertising, and **no automated decision-making producing legal or similarly significant effects** (GDPR Art. 22). Nothing in §2.4b changes this: those records are read in aggregate to improve the Bot, and no output of them is ever applied back to an individual person. Your Stats (§2.1e) only counts your own use and shows it back to you; it decides nothing about you, and you can reset it.



## 4. Why we process it, and our legal basis

| Purpose | Legal basis (GDPR Art. 6) |
|---|---|
| Remembering your preferences | **Consent** — you chose to set them (Art. 6(1)(a)) |
| Making the Bot work when you invoke a command | **Contract** — the Terms of Service (Art. 6(1)(b)) |
| Keeping the Bot secure and stable (cooldowns, crash logs) | **Legitimate interests** — running a functioning, non-abused service (Art. 6(1)(f)) |
| Receiving notice of messages in a server the Bot was added to, to answer the ones addressed to it as text commands, and telling you when it can't post where you asked (§3) | **Legitimate interests** — answering people who address the Bot where its slash commands are hidden (Art. 6(1)(f)) |
| Interaction records and search text (§2.4b): understanding which features are used and what breaks | **Legitimate interests** (Art. 6(1)(f)) |
| Reading a non-user's profile image for View Colors (§2.2), and the server-settings "last edited by" field and change log (§2.1a) | **Legitimate interests** (Art. 6(1)(f)) |
| Saved calculations (§2.1d), reminders (§2.1f) and build submissions (§2.1g) | **Contract** — the feature you asked for (Art. 6(1)(b)) |
| Text-command spam penalties, exemptions and blocks (§2.1h) | **Legitimate interests** — keeping channels usable and the Bot non-abused (Art. 6(1)(f)) |
| Complying with legal obligations | **Legal obligation** (Art. 6(1)(c)) |

No **special category** data (Art. 9) is processed — no health, biometric, racial or ethnic origin, political, religious, or sexual-orientation data.

Under **PIPEDA**, our basis is your **implied consent**: you install the Bot and set a preference, and we store it for the obvious purpose of honouring it. You can withdraw consent at any time (§9).

> **A note on PIPEDA's scope.** PIPEDA applies to organisations collecting personal information "in the course of commercial activity." This Bot is free and non-commercial, so PIPEDA arguably doesn't bind us at all. **We comply with it regardless**, and don't rely on that argument to hold anything back.



## 5. Who your data is shared with

**We do not sell your data. We do not share it for advertising or cross-context behavioural advertising. We do not disclose it to data brokers.** We have never done so, and we have no plans to.

| Provider | What it handles | Where |
|---|---|---|
| **Discord Inc.** | The platform itself — your ID, your interactions | Per [Discord's Privacy Policy](https://discord.com/privacy) |
| **MongoDB Atlas** (MongoDB, Inc.) | **Stores your preference record, the per-server settings described in §2.1a, the operational alert log described in §2.4, the interaction records described in §2.4b, the admin allowlist / announcement / change log records described in §2.1b, the portal session / staged-change records described in §2.1c, the saved draw calculations described in §2.1d, and the reminders described in §2.1f** | **🇨🇦 Azure Canada Central (Toronto)** |
| **Google Cloud Platform** (Google LLC) | Hosts the server the Bot runs on | 🇺🇸 `us-east1` (South Carolina) |
| **Google Cloud Logging** (Google LLC) | Server logs, 30-day retention | 🇺🇸 United States |
| **Google Cloud Error Reporting** (Google LLC) | Groups repeated errors from those same server logs — no new data, 30-day retention | 🇺🇸 United States |
| **Google Cloud Vertex AI** (Google LLC) | Admin-only Gunsmith screenshot reading, and reading game-news posts in the developer's own server; may include an image from a message an admin chose (§5.1) | 🇺🇸 United States |
| **Cloudinary Ltd.** | Hosts cached **game images** only | 🇺🇸 United States |
| **Cloudflare, Inc.** | Serves these legal documents as a public web page, and carries the admin portal's traffic | Global edge network |

**About Cloudflare:** it hosts *this policy and the Terms of Service* so they are publicly readable, as Discord requires. It has no role in the Bot itself and never sees an ordinary user's Discord data. It also carries the admin portal's traffic for the few admins who use it, including their sign-in cookies. Like any web host, it processes standard request data — including your IP address — when you load these pages, under [Cloudflare's privacy policy](https://www.cloudflare.com/privacypolicy/). Reading this page is the only thing that involves them.

### 5.1 Three clarifications worth making

**Your stored personal data stays in Canada.** The `UserPreference` records — the only place your preferences live — are in an Atlas cluster hosted in **Azure Canada Central, Toronto**. Verified 2026-07-28 21:36 EDT by resolving the cluster's DNS records. The alert log described in §2.4 lives in the same cluster, for the same reason: it is a different collection, not a different provider or region.

**Cloudinary holds no personal data.** The images there are game screenshots and weapon artwork supplied or selected by the owner or a granted admin, plus rendered previews of Discord's own nameplate/decoration cosmetic designs — cached by WHICH DESIGN it is, never by who equipped it, so the same cached image serves every user who has that same design. Your avatar is never uploaded.

**AI reads only Gunsmith screenshots and game-news posts, and only for admins.** `/autobuild` and its **Autobuild Loadout** right-click send a screenshot to a Gemini model on Google Cloud Vertex AI to read a weapon build from it. Only the owner and admins the owner has granted `/autobuild` can use them. The screenshot can be one an admin right-clicked in someone else's message; if it is kept, it is stored as the loadout's game image on Cloudinary. **Dioreo Admin** also sends each post that arrives in the two game-news channels it follows in the developer's own server, and that names a draw, event, mode or patch, to the same model, which drafts entries from it: the next season's are written into the Bot's staged Next Season Draft, which players never see until the developer reviews it and makes it live, and the current season's wait for the developer to check them before anything is saved. Those posts come from the news channels' announcement webhooks, never from a user, and what is kept is only game details (a draw's name and dates, and which post they came from): the cards for 30 days, the staged entries until that season goes live. **Nothing else** (no preferences, commands, ordinary messages or profile images) is ever sent to an AI service.

Two details that matter here:

- We call **Google Cloud Vertex AI** (`aiplatform.googleapis.com`, project-scoped, service-account authenticated) — **not** the consumer Gemini API (`generativelanguage.googleapis.com`). The distinction is important: under the Google Cloud terms that govern Vertex AI, **Google does not use customer data submitted to Vertex AI to train its models.** The consumer Gemini API's free tier has materially weaker terms in this respect. We use the enterprise path.
- Separately, AI tools were used to help *write* this project's code and documentation — see [NOTICE](../../NOTICE) §6. That is development-time assistance, not runtime processing of your data.

### 5.2 If a provider mishandles your data

We choose our providers carefully and rely on their published privacy terms and data processing agreements. But we are one person, and **we have no ability to audit, inspect, or control what Discord, Google, MongoDB, or Cloudinary actually do inside their own systems.**

So, plainly:

- **Discord is an independent controller of its own data**, not our processor. What Discord collects about you through using Discord — far more than we ever see — is governed by [Discord's Privacy Policy](https://discord.com/privacy) and is Discord's responsibility, not ours.
- **Our other providers act as processors** on our instructions, under their own data processing agreements. We do not authorise any of them to use your data for their own purposes, and we have not agreed to any such use.
- **If a provider acts outside those terms**, that is their breach. To the fullest extent the law allows, we are not liable to you for it. Our liability to you in any event is limited by §15 of the [Terms of Service](TERMS.md).
- **What we will do:** if we learn a provider has mishandled your data, we will investigate, tell you where §8.1 requires it, notify the relevant regulator where required, and change provider where that's the right answer.

> **Being honest about a limit of this section.** If data protection law applies to us, we are the **controller**, and a controller carries responsibility for choosing and overseeing its processors that it cannot simply disclaim in a privacy notice. This section allocates *contractual* risk between you and us and tells you the truth about what we can and can't control. It does not, and cannot, override any obligation the law places on us, and we don't pretend otherwise.

### 5.3 Other disclosure

We may disclose information where legally required — a valid court order, subpoena, or law-enforcement request under Canadian law — or where necessary to investigate a security incident or protect someone's rights or safety. Given what we hold, such a request would yield very little. Where we are lawfully permitted to tell you about such a request, we will.

If the Bot were ever transferred to another operator, your data could transfer with it. We would give notice first, and you could delete your data beforehand.



## 6. International transfers

**Your stored preferences do not leave Canada.** They sit in Azure Canada Central.

Some *processing* happens elsewhere: the server that runs the Bot is in the United States (Google Cloud `us-east1`), so your data is handled in memory there while a command runs. Discord operates globally and handles your data under its own policy.

**If you are in the EEA, the UK, or Switzerland:** Canada holds a partial **adequacy decision** from the European Commission for organisations subject to PIPEDA, which means transfers to Canada are recognised as offering adequate protection. For the US-based processing, we rely on Google's transfer mechanisms — Standard Contractual Clauses and the EU–US Data Privacy Framework — as set out in the Google Cloud data processing terms.

Given the data involved is a user ID and colour preferences, the practical risk of these transfers is low.



## 7. How long we keep it

| Data | Retention |
|---|---|
| **Your preference record** | **Kept until you ask us to delete it** — see §9 |
| **Server settings** (§2.1a) | **Kept until a server's admins reset them, or a deletion request is made.** Removing the Bot from the server does not delete them |
| **Admin allowlist entries** (§2.1b) | **Kept while the access is granted**; deleted on revoke |
| **Announcement records** (§2.1b) | **Kept until an admin deletes them.** An expired announcement is no longer shown to anyone, but its record stays until deleted |
| **Alert logs** | **30 days**, then automatically deleted |
| **Server settings change log** (§2.1a) | **60 days** per entry, then automatically deleted (Mongo TTL). Nothing else deletes it: not a server admin, not resetting the server's settings |
| **"Why is this private" notice count** (§2.1a) | **90 days** after the notice was last shown, then automatically deleted (Mongo TTL) |
| **`/autobuild` screenshot batches** (§2.1b) | **Until every build in the batch is saved or discarded** — then automatically deleted |
| **`/manage` change log entries** (§2.1b) | **180 days**, or the newest 5,000 entries, whichever is reached first — then automatically deleted |
| **Web admin portal session** (§2.1c) | **12 hours**, then automatically deleted (Mongo TTL) |
| **Staged change (Changeset)** (§2.1c) | **Kept while in progress; an abandoned draft is automatically deleted after 30 days.** A committed set is not deleted by this rule — the resulting change is recorded exactly as any other `/manage` change log entry, above |
| **Build submissions and disputes** (§2.1g) | **90 days** after they were sent, decided or not, then automatically deleted (Mongo TTL) |
| **The submitter on an approved build** (§2.1g) | **As long as the build exists.** Deleting the build removes it |
| **Text-command spam penalty** (§2.1h) | **Until the penalty ends** (12 hours at most), then deleted; a day after it ends at the latest (Mongo TTL) |
| **The developer's exempt and blocked lists** (§2.1h) | **Kept until the developer removes the ID**, or you ask (§9.4) |
| **Text-command misfire counts** (§2.1a) | **30 days**, then automatically deleted (Mongo TTL). They hold no user identifier |
| **Reminders** (§2.1f) | **Kept while you have a reminder on.** Stop all deletes it immediately, as does turning off the last thing you follow; a one-off reminder removes itself once sent |
| **Saved draw calculator basket** (§2.1d) | **Unnamed: automatically deleted 30 days after creation. Named: kept until you delete it or ask us to** — see §9 |
| **Colours cached by View Colors for a non-user** (§2.2) | **30 days after the image was first seen**, then automatically deleted (Mongo TTL). Holds no user identifier, so there is nothing in it to look up by person |
| **Interaction records** (§2.4b) | **Kept indefinitely**, together with daily summaries. Deleted on request — see §9 |
| **Search-term summary table** (§2.4b) | **Kept indefinitely.** It contains no user identifier of any kind, so there is nothing in it to delete on request |
| **Startup records** | **Kept indefinitely.** They contain nothing about any user |
| **Server logs (Google Cloud Logging)** | **30 days**, then automatically deleted |
| **Grouped errors (Google Cloud Error Reporting)** | **30 days**, then automatically deleted |
| **In-memory caches** | Until the next restart or deploy — hours to days |
| **Cloudinary game images** | Until the underlying content rolls out of the Bot's history |

### 7.1 An honest disclosure about deletion

**There is currently no automated deletion and no self-service delete for your preference record.** Some newer records do expire or can be deleted by you, as §7's table shows: saved calculations and reminders, for example.

Removing the Bot from your Discord account stops all future interaction, but does **not** by itself erase your stored preferences — they simply sit unused.

**Deletion is currently handled manually, on request, by email.** That is a legitimate and compliant route — the law requires that you be able to exercise the right, not that a button exist — but we consider the absence of self-service a shortcoming rather than a design choice. A `/settings` delete option and an automatic clean-up of long-dormant records are planned, and this policy will be updated when they ship.

`/settings` currently lets you **change** stored values, which overwrites them, and its Your Stats page can reset your counts (§2.1e). It cannot delete the record itself.



## 8. Security

What actually protects your data:

- **Credentials** live in environment variables, never committed to the repository; the secrets file is permanently excluded from version control.
- **Database access** is restricted and authenticated.
- **All connections** to Discord, MongoDB, Cloudinary, and Google Cloud use TLS.
- **Administrative tools** are limited to the owner (a single hard-coded Discord ID) and to people the owner has explicitly granted access. Grants are per command and per page, with deleting kept as a separate tier, and every grant is checked on each action. Several owner-only controls can never be granted. The admin commands sit on a separate **Dioreo Admin** app, so ordinary users never see them.
- **Rate limiting and cooldowns** guard against abuse.
- **Only one bot instance** may run at a time, enforced by a database lock.

**The limits, stated plainly:** this is a personal project on a single small server. There is no formal information-security programme, no penetration testing, no SOC 2 audit, and no 24/7 monitoring. No system is perfectly secure, and we cannot guarantee absolute security.

The mitigating factor is that there is very little to lose — a public Discord ID and some colour preferences. No passwords, no emails, no payment details, no message content.

### 8.1 If there's a breach

If a breach creates a **real risk of significant harm**, we will:

1. Report it to the **Office of the Privacy Commissioner of Canada** as PIPEDA requires, and keep a record of it.
2. Notify affected users through the Bot or the project's public channels, without undue delay.
3. For EEA/UK users, notify the relevant supervisory authority within **72 hours** where GDPR requires it, and notify you directly where the risk is high.



## 9. Your rights and how to use them

**Whoever and wherever you are, you can ask us to do all of the following.** We apply the strongest standard to everyone rather than sorting users by jurisdiction.

| Right | What it means |
|---|---|
| 🔍 **Access** | Get a copy of everything stored about you |
| ✏️ **Correction** | Fix anything inaccurate |
| 🗑️ **Deletion** | Have your record erased entirely |
| 📦 **Portability** | Receive your data in a machine-readable format (JSON) |
| ⛔ **Object / restrict** | Object to legitimate-interests processing, or ask us to pause it |
| ↩️ **Withdraw consent** | At any time, without affecting past lawful processing |
| 🚫 **Non-discrimination** | We will not degrade the Bot for you for exercising a right |

### 9.1 How to make a request

**Email harkirat117@gmail.com** with the subject line **"Privacy Request"**, and include:

1. **Your Discord user ID** — the numeric one. In Discord: Settings → Advanced → enable Developer Mode, then right-click your own name and "Copy User ID".
2. **What you want** — access, correction, deletion, a copy of your data, or withdrawal of consent.

**That's the whole process.** There is no form, no account, and no fee.

### 9.2 Verifying it's really you

Because a Discord user ID is public, we need to know the request actually comes from the account holder before we act on it — otherwise anyone could delete someone else's settings.

**We will ask you to confirm the request from the Discord account in question**, normally by sending a direct message to the administrator (`dior`, also seen as `diorswrld`) from that account referencing your email. If we can't reasonably verify you, we may decline to act, and we'll tell you why (GDPR Art. 12(6)).

This step exists to protect you, not to obstruct you.

### 9.3 Timing

- We respond within **30 days**.
- Complex requests may be extended by up to a further **60 days**, and we'll tell you within the first 30 if that happens (GDPR Art. 12(3)).
- Requests are **free**. We may charge a reasonable fee for, or refuse, requests that are manifestly unfounded or excessive — particularly repetitive ones (GDPR Art. 12(5)). We'll explain if we ever do.

### 9.4 What deletion actually does

We delete every record keyed to your Discord ID: your `UserPreference` record, your saved calculations, your reminders, your build submissions and disputes (and your name on any approved build), and, where you appear in them, the server-settings "last edited by" field and any admin or portal records. We also delete every interaction record and daily summary entry matching your keyed hash. Your preferences revert to defaults, and the Bot behaves as though you'd never used it. Nothing is retained in a shadow copy.

Two honest caveats:

- **Interaction records** (§2.4b) are identified by a keyed hash rather than your Discord ID, so deleting them is not guesswork: we put your ID through the same hash and delete every record that matches. The search-term summary table and the startup records hold no user identifier at all, so there is nothing in either to delete.
- **Alert logs and server logs** may briefly contain an incidental user ID (§2.4, §2.4a). Both purge automatically within 30 days, so we do not routinely search them. Ask and we will.
- **Change log entries** (§2.1a, §2.1b) record which admin made a change to a server's settings or to the Bot's own content. They expire on their own (60 and 180 days), and we keep them until then for accountability, unless the law requires otherwise.
- **A block** (§2.1h): if the developer blocked you for abusing the Bot, we may keep your ID on that list after a deletion request, as the record of why, for as long as it is needed to stop the abuse returning (Art. 17(3)(e)). Everything else about you is deleted as above, including any running spam penalty.
- **Database backups** maintained by MongoDB Atlas may retain a copy until they age out on Atlas's own schedule. We cannot selectively edit a backup, which is a normal and accepted limitation.

### 9.5 Complaints

If you're unhappy with how we've handled your data, please tell us first — but you have every right to go straight to a regulator:

- **Canada:** [Office of the Privacy Commissioner of Canada](https://www.priv.gc.ca/) — 1-800-282-1376
- **EEA:** your national data protection authority ([list](https://edpb.europa.eu/about-edpb/board/members_en))
- **UK:** [Information Commissioner's Office](https://ico.org.uk/) — 0303 123 1113
- **Quebec:** [Commission d'accès à l'information](https://www.cai.gouv.qc.ca/)
- **California:** [California Privacy Protection Agency](https://cppa.ca.gov/)

### 9.6 A note on California

The CCPA/CPRA applies to "businesses" meeting thresholds — over $25M in annual revenue, personal information on 100,000+ consumers, or 50%+ of revenue from selling personal information. **We meet none of them**, so the CCPA does not apply to us as a matter of law.

We honour the equivalent rights anyway. For the record, in CCPA terms: the only category of personal information we collect is **identifiers** (a Discord user ID) plus user-set preferences; we collect it directly from your use of the Bot; we use it solely to operate the Bot; **we do not and have never sold or shared personal information**; and we do not collect sensitive personal information.



## 10. Children's privacy

The Bot is **not directed at children**. You must meet Discord's minimum age for your country — **13 in most places, and 14, 15, or 16 in parts of the EU and elsewhere**. See §3 of the [Terms of Service](TERMS.md).

We do not knowingly collect data from anyone below that age, and we have no mechanism to verify age beyond Discord's own — we rely on Discord's enforcement of its minimum age.

If you believe a child's data is stored, email **harkirat117@gmail.com** and we will delete it promptly and without requiring the verification steps in §9.2.

Because we never collect names, emails or photographs, and never store message content, the data we hold about any user — including a young one — is limited to a Discord ID, display preferences, and the records of their own use of the Bot's features described in §2.



## 11. Third-party links and content

The Bot displays images and information sourced from third parties and may link elsewhere. **We are not responsible for the privacy practices of any third-party site or service.** Discord's own handling of your data is governed by [Discord's Privacy Policy](https://discord.com/privacy), which is worth reading — it covers far more data than we ever see.



## 12. Changes to this policy

We may update this policy. When we do:

- The **effective date and version** at the top change.
- The full change history is kept in the repository's git log.
- For **material** changes — new data collected, a new recipient, a new purpose — we will make reasonable efforts to give notice before they take effect, and will seek fresh consent where the law requires it.

Continued use after a change takes effect means you accept the updated policy. We will not apply a materially different use of already-collected data retroactively without your consent.

### 12.1 Revision history

Kept here as well as in git, because the repository's visibility can change and a change record you can't reach isn't a change record.

| Version | Effective | What changed |
|---|---|---|
| 1.17 | 11 December 2026 | **Series Vault lines.** A saved `/draw calculator` calculation now also keeps, for a Series Vault line, the rewards it is priced for and the vouchers you traded Bottle Caps for (Appendix A). Same record, same purpose, same 30-day rule for an unsaved one. **New recipients:** none. |
| 1.16 | 21 November 2026 | **Who a failed command affected.** When a command fails, the Bot's error log line and the alert to the developer's private channel now name the Discord user ID of the person whose command it was, the server (or a DM), how the Bot was installed there and which app answered, so a fault can be traced to the people it hit (§2.4, §2.4a). Both are kept 30 days, as before. **New recipients:** none. |
| 1.15 | 14 November 2026 | **Where notes to the developer go.** Submit a Build, Dispute a Build, Bugs & Suggestions and the spam-penalty note now reach Dioreo's developer as a message in a private channel of the developer's own Discord server instead of a DM, and still as a DM if that message cannot be sent (§2.1g). What is sent, what is stored and for how long are unchanged. |
| 1.14 | 4 November 2026 | **Game-news drafts.** Dioreo Admin now reads the posts of two Call of Duty: Mobile news channels it follows in the developer's own server, and sends the ones that name a draw, event, mode or patch to the Vertex AI model §5 already lists, to draft entries: the next season's into the staged Next Season Draft, which goes live only when the developer makes it so, and the current season's for the developer to check (§0, §5, §5.1). The posts come from the channels' announcement webhooks, not from users; only game details are kept (cards for 30 days, staged entries until the season goes live), never a post's text. **New recipients:** none. |
| 1.13 | 3 November 2026 | **Build credit.** A gunsmith build's credit line can now name a Discord user by their @ or their username, a plain name, or a link, under "Submitted by", "Credit:" or "Build by", or read "By *anonymous*" (§2.1g). Submit a Build asks whether to credit you by your @, your username or not at all, and keeps your username only if you chose it. The developer and admins can also credit a build by hand, which stores the credited person's Discord user ID, name or link with the build without their doing anything; §2.1g says how to have it changed or removed. Appendix A lists the new fields (`credit`, `creditAs`, `username`). **New recipients:** none. |
| 1.12 | 28 October 2026 | **Text commands.** The Bot can now answer a message that starts by addressing it (`@Dioreo today`, or `d today`, `dior today` or `/today`), for servers where its slash commands are hidden. To do that, Discord now tells it when a message is posted in a server it is in, and sends it the text of messages that mention it and, with the Message Content permission Discord granted, of every message in a channel it can see. §0 and §3 say what it does with them: it answers the ones addressed to it, ignores the rest, and stores none. §2.3 lists what it holds in memory to do this; §2.4b and Appendix A say an interaction record now notes a text command and the form used; §3 adds the one direct message it may send when it can't post where you asked; §4 gives the legal basis; §10 and Appendix B are corrected to match. **Then, before publishing:** a server's admins can turn text commands off where they want (by channel, role or command) and set the server's own prefix (§2.1a); someone who floods a channel with text commands is silenced for a while, kept as a short penalty record while it runs, and the developer can exempt or block a person (§2.1h); and the developer keeps daily counts of the Bot's own unused text-command answers per server, a reply limit for a server, and blocked servers, none of which names a person (§2.1a). §4, §7, §9.4 and Appendix A are updated for these. **New records:** `TextPenalty` and `BotControls` (§2.1h), and the misfire counts (§2.1a). **New recipients:** none. |
| 1.11 | 27 October 2026 | **Dioreo v3.** Every change made while v3 was in development takes effect together here; none of them was in effect before this date, so they are listed as one version. **New records, each with its own section:** settings a server's admins save with `/admin`, a 60-day change log of who changed them, and a keyed-hash count of the notices telling you a server rule made an answer private (§2.1a); an admin allowlist, announcements (which can now repeat and carry a banner), a change log of the admin data-entry tool, and `/autobuild` screenshot batches (§2.1b); the admin portal's sessions and staged changes (§2.1c); saved draw calculations (§2.1d); Your Stats (§2.1e); reminders by DM (§2.1f); builds you submit or dispute, and notes you send through Bugs & Suggestions, which are sent to the developer by DM and not stored (§2.1g); and colours cached for someone who doesn't use the Bot, keyed only by a fingerprint of the image (§2.2). **New fields on your preference record:** colours from your server profile, kept beside your ordinary ones (§2.2); the announcements you've been shown and how often; your `/draw calculator` currency and visibility; your `/colors` visibility; when you last chose a timezone; and when you first ran a command, shown as "Dioreo User Since" (Appendix A). The old saved `/calendar` default is no longer stored. **A record of how the Bot is used** (§2.4b), identified by a keyed hash rather than your Discord ID and kept indefinitely; server logs now carry the same hash (§2.4a). **This is a genuine expansion of what is collected**, and §2.4b states plainly what the hash does and does not protect. **Corrected before publishing:** the Bot can now be added to a server, and §2.3 says what it then receives; a right-click App receives the one message it is used on, and §0 and §3 now say so; AI reads Gunsmith screenshots for the owner and granted admins, and the screenshot can come from someone else's message (§5.1); admin access is owner plus explicit grants, on a separate Dioreo Admin app (§8); §7 names the retention of server settings, the allowlist and announcements; §9.4 lists every record a deletion removes; §4 gives a legal basis for each new purpose; §1 restates why no EU representative is needed; the admin portal's two sign-in cookies are named (§2.6, §3); and the scope line names both apps. Editorially, this policy kept two change lists that had begun to disagree; this table is now the only one, and the appendix on how each claim was verified is Appendix B. **Announcements can be turned off** from the button under an announcement, `/settings` or `/remind`; that choice is stored as `announcementsOff` only while they are off (§2, Appendix A). **New recipients:** none. Everything new lives in the MongoDB Atlas database §5 already names; Cloudflare, already listed, also carries the admin portal's traffic. |
| 1.10 | 6 August 2026 | **Google Cloud Error Reporting** was enabled and is now named in §2.4a, §5's provider table and §7's retention table. It groups repeated errors out of the server logs §2.4a already described, so the administrator sees one fault with a count instead of fifty near-identical stack traces. **No change to what is collected, why, or how long it is kept** — it reads data that was already being logged, in the same Google Cloud project and region, under the same provider, for the same 30 days, and no software from it runs inside the Bot. It is disclosed because §5 names individual Google *services* rather than only the company, and a service that holds a copy of error data belongs in that list. |
| 1.9 | 5 August 2026 | §5's MongoDB Atlas row said it stores only "your preference record" — true of `UserPreference`, but MongoDB also backs the operational alert log §2.4 already discloses in prose. The row and §5.1 now say so and cross-reference §2.4; §2.4 itself is unchanged, because the alert log's contents and 30-day retention were already described accurately there. **No change to what is collected, why, or how long it is kept** — this closes a gap in *where the provider table said it lives*, not a change to what MongoDB stores. |
| 1.8 | 4 August 2026 | **The Bot was renamed from Dior's Builds to Dioreo.** §1 now records the former name and states plainly that the controller did not change. **Nothing else changed at all** — the same individual holds the same data, for the same purposes, on the same legal bases, shared with the same recipients, for the same retention periods. There is no new controller, processor, recipient or purpose, and Appendix A is identical to version 1.7. A request you sent under the old name is handled exactly as one sent under the new one. |
| 1.7 | 4 August 2026 | Corrected §2.6, which still described the Site as storing **one** item and stated that nothing is written unless you press the light/dark switch. Both had been untrue since `db-booted` was added in version 1.6: that item is written when you open What's New, the Changelog or the Devlog, without being asked for. The consent-banner reasoning was affected too — it argued the strictly-necessary exemption only for a preference you set by pressing a switch, which does not reach `db-booted` at all. Every statement in §2.6 now names which item it applies to, and the exemption is argued for `db-booted` explicitly. **No change to what is stored, why, who receives it, or how long it is kept** — the two items, their values and their lifetimes are exactly as listed in version 1.6. |
| 1.6 | 3 August 2026 | §2.6 and Appendix A began listing the Site's **second** browser-storage item, `db-booted` — a session-storage flag set on the What's New, Changelog and Devlog pages so their opening animation plays once per browsing session. It had been written since those pages launched while the policy described `db-theme` as the only key: the verification note had searched the generator, and the flag is written by a separate file (`scripts/lib/chronicle.js`), so it was never in scope. The note searches the built pages now. **No change to what is collected, why, who receives it, or how long it is kept** — the flag holds `1`, never reaches any server, and is discarded when the tab closes. |
| 1.5 | 1 August 2026 | Appendix A gained `decorationColorHex` and `nameplateColorHex`, which were stored but not listed, and began naming the four palette-source fields (`*PaletteSource`) individually rather than abbreviating them as "(+ source hashes)". **No change to what is collected, why, who receives it, or how long it is kept** — these fields were already stored and already described by §2; the appendix was an incomplete transcription. A build check now compares the appendix against the live schema so it cannot drift again. |
| 1.4 | 1 August 2026 | Added Discord (`diorswrld`) as a second contact route in §1 and §13, alongside the canonical email. A Privacy Request under §9 must still come by email, so that it is on the record. |
| 1.3 | 1 August 2026 | Broadened the closing non-affiliation notice to name TiMi Studio Group, Tencent, and the rights holders of licensed in-game content, matching the notice the Site already carried. No change to any right or obligation. |
| 1.2 | 31 July 2026 | Brought this policy into line with the documentation website. Version 1.1 stated "there is no website" and that nothing similar to a cookie was set on your device; both became inaccurate once the site gained a light/dark switch that remembers your choice. Adds §2.6 describing that item (`db-theme`, in local storage) in full — including how the Site behaves *before* you touch the switch, when it simply follows your operating system's light/dark setting and stores nothing at all — extends the scope line to cover the Site, and corrects the §3 and Appendix B entries. **No change to what the Bot collects, why, who receives it, or how long it is kept** — the stored fields in Appendix A are identical to versions 1.0 and 1.1. |
| 1.1 | 29 July 2026 | Noted the controller's `diorswrld` alias in §1, §9, and §13. **No change to what is collected, why, who receives it, or how long it is kept** — the stored fields in Appendix A are identical to version 1.0. |
| 1.0 | 28 July 2026 | First published version. |



## 13. Contact

**Harkirat Mangat ("dior", "diorswrld")** — Data Controller\
Ontario, Canada\
📧 **harkirat117@gmail.com**\
💬 **Discord:** [diorswrld](https://discord.com/users/1139845545754632283)

Email is the canonical contact and always reaches us; Discord is usually faster for a question. A **Privacy Request** under §9 must come by email, so that it is on the record and we can verify it against the account it concerns. We deliberately don't list a repository link here, because the repository's visibility can change (§2.5) and a contact point in a privacy policy must not be able to go dead.

For privacy requests, use the subject line **"Privacy Request"** and include your Discord user ID.



## Appendix A — Complete data inventory

Every field stored about a user. This mirrors the `UserPreference` schema, which you can read yourself at [`models/UserPreference.js`](../../models/UserPreference.js).

**Identity**
- `discordId` — your Discord user ID

**Preferences**
- `timezone`, `timezoneSetAt` *(from v3: when you last chose a timezone)*, `timestampStyle`
- `loadoutVisibility`, `seasonalVisibility`, `timestampVisibility`, `settingsVisibility`, `colorsVisibility`, `calculatorVisibility`
- `defaultRegion`, `defaultRegionMode`
- `accentColorStyle`
- `cpCurrency`

**Cached colour values** (derived, not raw images)
- `avatarColorHex` / `avatarColorSource`
- `bannerColorHex` / `bannerColorSource`
- `displayNameColorHex` / `displayNameColorSource`
- `decorationColorHex` / `decorationColorSource`
- `nameplateColorHex` / `nameplateColorSource`
- `guildAvatarColorHex` / `guildAvatarColorSource`
- `guildBannerColorHex` / `guildBannerColorSource`
- `guildDisplayNameColorHex` / `guildDisplayNameColorSource`
- `guildDecorationColorHex` / `guildDecorationColorSource`
- `guildNameplateColorHex` / `guildNameplateColorSource`
- `avatarPalette` / `avatarPaletteSource`
- `bannerPalette` / `bannerPaletteSource`
- `decorationPalette` / `decorationPaletteSource`
- `nameplatePalette` / `nameplatePaletteSource`
- `guildAvatarPalette` / `guildAvatarPaletteSource`
- `guildBannerPalette` / `guildBannerPaletteSource`
- `guildDecorationPalette` / `guildDecorationPaletteSource`
- `guildNameplatePalette` / `guildNameplatePaletteSource`

**Announcements**
- `seenAnnouncementIds` — which bot-wide announcements you've already been shown
- `announcementDeliveries` — for a REPEATING announcement only: how many times you've been shown it, and when you were last shown it
- `announcementsOff` — only while you have announcements turned off; removed when you turn them back on

**Account history**
- `firstCommandAt` — when you first ran a command of your own. For records that existed before this was tracked, it was filled in from the record's own creation date
- `stats` — Your Stats (§2.1e): `since`, `lastUsedAt`, `total`, `commands` (count per command), `builds` (count per build opened), `hours` (count per hour of day), `days`, `streak`, `bestStreak`, `lastDay`, `cpPriced`, `biggestCp`, `shares`

**That's the whole list.** It mirrors the schema in the source code rather than paraphrasing it, so it can be checked line-by-line against the software itself. If you have access to the repository you can verify it directly; if you don't, ask and we will show you the relevant file.

**Stored on your device, not on ours:** the documentation website additionally keeps a `db-theme` entry in your own browser's local storage, holding `light` or `dark`, and a `db-booted` entry in session storage on the record pages. They are listed here for completeness only — neither reaches our database or any server, and both are described in full in §2.6.

**Stored about a server, not about you:** where a server's admins have used `/admin`, a separate record described in §2.1a holds that server's own settings — its ID, the channel, role and command names its rules refer to, its text-command switch and prefixes (`textRules`, `textPrefixes`), and the Discord user ID of whoever last saved a change. It is listed separately because it is keyed to a server rather than to a person, and only that last field identifies anyone. You can read the schema yourself at [`models/GuildSettings.js`](../../models/GuildSettings.js). Two more records sit beside it, both described in §2.1a: a **change log** (`GuildSettingsLog`: `guildId`, `actorId`, `source`, `changes`, `createdAt`, each entry deleted after 60 days) and a **notice count** (`PolicyNotice`: `userHash`, `guildId`, `rulesAt`, `shown`, `lastShownAt`, deleted 90 days after the last notice), which holds a keyed hash rather than your ID.

**Recorded about your use of the Bot, described in §2.4b — and identified by a keyed hash, not by you:** for each interaction, the hash, the server ID (if any), whether the Bot is installed to that server or to your account, the command and subcommand, how you triggered it (for a text command, which form: a mention, a role mention or a prefix), the outcome, how long it took, how long each external service it called took, any typed search text (lowercased, capped at 100 characters), and the Bot's version, commit and host. Listed separately from the inventory above because it is not keyed to you: the raw Discord ID is never written to it, so it cannot be looked up by user without first hashing an ID you already know. See [`models/AnalyticsEvent.js`](../../models/AnalyticsEvent.js). The accompanying search-term summary — [`models/SearchTerm.js`](../../models/SearchTerm.js) — holds only a term, which command and field it was typed into, and counts; it carries **no user identifier at all**. [`models/BootRecord.js`](../../models/BootRecord.js), written once per startup, holds nothing about any user.

**Administrative records, described in §2.1b:** a screenshot batch (the Discord user ID of the admin it belongs to and what was read from each screenshot, deleted once every build in it is saved or discarded); an admin allowlist entry (the Discord user ID of someone the Bot's owner has granted admin access, which pages/commands they can use, an optional note, and who granted it), an announcement record (text, when it was posted, who posted it, when it expires, and an optional banner image URL and an optional repeat count), and a change log entry (which admin performed a data-entry action through `/manage`, what kind of action, which section of data, and a short description of the change — retained 180 days or the newest 5,000 entries, whichever comes first, then automatically deleted, same as the alert log in §2.4). All three are administrative tooling rather than something built from your own use of the Bot — see [`models/AdminUser.js`](../../models/AdminUser.js), [`models/Announcement.js`](../../models/Announcement.js), and [`models/ChangeLog.js`](../../models/ChangeLog.js).

**Builds you submit or dispute, described in §2.1g:** a submission (your Discord user ID, the weapon, the Gunsmith Code, the attachments, your notes, whether to show your name, whether a screenshot was attached, its outcome and the build it became) or a dispute (your Discord user ID, the build, removal or credit, your proof link, your notes, whether a screenshot was attached, its outcome), each deleted 90 days after it was sent; and, on an approved build, `submittedBy` (the submitter's Discord user ID and whether to show their name), kept with the build. A submission also keeps `creditAs` (your @, your username, or anonymous) and, when you chose your username, `username`. Every build may carry `credit`: how its credit line shows (`show`, `prefix`) and the Discord user ID (`discordId`), name (`name`) or link (`url`) it names, set by a submission or by hand (§2.1g), kept with the build.

**Text-command spam penalties and the developer's lists, described in §2.1h:** while a penalty runs, a record holding a `discordId`, the `step`, when it ends (`until`), the `guildId` and `channelId` where it started, the Bot's own countdown message (`noteMessageId`) and its deletion time (`expireAt`); and, in one record for the whole Bot, the user IDs exempted from penalties (`exemptUsers`) or blocked from the Bot (`blockedUsers`).

**Saved draw calculations, described in §2.1d:** a discordId, an optional name, the ordered draw list (each entry a `drawKey`, a pull count, for a Mythic draw the upgrade level it has and the one it is planned up to, for a Series Armory its item count (`size`) and the spins done toward the next item (`spinsIn`), for a Series Vault the rewards it is priced for (`vaultWant`) and the vouchers you traded Bottle Caps for (`capVouchers`), for an Advanced Double Legendary draw the goal it is priced to (`goal`) and which of its spun sets you got both items from (`bothSets`) and which of those you finished with a later purchase (`laterSets`), and for a draw picked from this season's list that draw's `title`), region, CP balance, the Mythic Cards and Mythic Coins you hold, the currency you picked for that calculation when it differs from your `/settings` default (`currency`), upgrade toggle, 2X-entitlement selections, a `submitted` true/false flag recording whether you have pressed Calculate, for an unsaved working copy the id of the saved calculation it was opened from (`sourceId`), after you press New Calculation a copy of the calculation you cleared (or the id of the saved one you left) so you can restore it, kept until you next press Calculate (`previous`), and the time the calculation last changed (`updatedAt`), which is how running `/draw calculator` again reopens the one you used last. Created as soon as you pick your first draw. You can read the schema yourself: [`models/DrawBasket.js`](../../models/DrawBasket.js).

**Reminders, described in §2.1f:** a discordId, the reminder categories turned on (`categories`), the one-thing follows as a kind (`release` or `leaving`) and a title (`follows`), the day the last daily reminder was sent (`lastSentDay`), and, when a DM is refused, when that began (`failingSince`), whether a note is waiting to be shown (`noteDue`), when it was shown (`noteShownAt`), when reminders were turned off because DMs kept failing and whether that note was shown (`pausedAt`, `pauseNoteShown`), and when the one-time timezone tip was sent (`tzNudgedAt`), plus the record's created and updated times. Deleted by Stop all, or when nothing is left on. You can read the schema yourself: [`models/ReminderSubscription.js`](../../models/ReminderSubscription.js).

**Colours cached for someone who doesn't use the Bot, described in §2.2**: a one-way key built from an image's Discord asset hash, the colour values the View Colors panel worked out for that image (hex codes, a palette, and the asset hash they came from), and when the image was first seen. **No Discord user ID, name or other identifier.** Deleted 30 days after first seen. See [`models/ColorCache.js`](../../models/ColorCache.js).

**Web admin portal records, described in §2.1c:** a portal session (a hashed session id, your Discord user ID, your Discord username, display name and avatar hash, sign-in/last-active timestamps, and a device/browser string) and, if you have staged an edit and not yet committed or abandoned it, a changeset (your Discord user ID, which part of the portal it belongs to, and the pending edits). Both exist only for the small number of people with admin access, and neither is linked to your `UserPreference` record.



## Appendix B — How each claim was verified

A privacy policy is a set of **enforceable representations**. Saying more than is true is worse than saying nothing. Every factual claim in this policy was checked against the running software rather than asserted, and this table records how.

| Claim | How it was verified |
|---|---|
| We don't keep your messages | The public client is constructed with `GatewayIntentBits.Guilds` and `GatewayIntentBits.GuildMessages`, with its message cache set to 0 (`MessageManager: 0`), in `index.js`; `bot/textCommands.js` adds `GatewayIntentBits.MessageContent` before login only when the application's flags show Discord granted it. The Dioreo Admin client has `Guilds` only. `utils/textCommands/parse.js` returns no verdict for a message that does not start with a mention of the Bot or a configured prefix, and `bot/textCommands.js` then does nothing with it. No model in `models/` has a field that stores a message's text, and `models/AnalyticsEvent.js` records only `entry: 'text'` and the form used (`via`). A right-click App receives its one message through `interaction.targetMessage` (`utils/patchNoteSource.js`); no model in `models/` has a field that stores it, and `models/AnalyticsEvent.js` has no target field. |
| No third-party analytics, telemetry, or tracking | Searched the codebase for third-party analytics and error-reporting SDKs (Sentry, PostHog, Mixpanel, Google Analytics). **None present.** The Bot's own interaction records (§2.4b) are written to our own MongoDB Atlas database by `utils/eventStore.js` and reach no one else. |
| The interaction record never contains a raw Discord ID | An automated test (`scripts/eventStore.test.js`) serialises a finished record and **string-searches it** for the raw ID — not a field-by-field review, which would miss one carried inside a detail value or an embedded component identifier. It is wired into the project's test suite, and it was itself verified to fail when the protection is disabled. |
| The hash cannot be reversed from the database alone | `utils/requestContext.js` computes HMAC-SHA256 with `ANALYTICS_HMAC_KEY`, which is read from the server's environment and is never written to any collection. |
| The exact fields we store | Read directly from the `UserPreference` Mongoose schema. Appendix A is a transcription of it, not a summary. |
| Alert logs deleted after 30 days | `RETENTION_DAYS = 30` in `utils/alertStore.js`, with a matching `deleteMany` on `createdAt`. |
| Server logs deleted after 30 days | Google Cloud Logging default retention, as relied on by `scripts/vmstatus.sh`. |
| Your data is stored in Canada | Resolved the Atlas cluster's DNS records to `mtm-azure-**canatral**-…` — Azure Canada Central, Toronto. |
| Cloudinary stores in the US | Cloudinary's published documentation: standard accounts default to US storage; EU residency is an Enterprise option. |
| We use Vertex AI, not the consumer Gemini API | The request endpoint in `utils/visionExtract.js` is `aiplatform.googleapis.com`, project- and location-scoped — not `generativelanguage.googleapis.com`. |
| AI reads only admin-chosen Gunsmith screenshots | `utils/visionExtract.js` is the only AI call site. It is reached from `/autobuild` and the Autobuild Loadout right-click, both gated on the `autobuild` grant (`utils/adminAccess.js`, `core/permissions.js`). |
| Admin tools are owner plus explicit grants | `ALLOWED_ADMIN_ID` in `utils/owner.js` is the owner; every other admin action is checked by `utils/adminAccess.js` against `core/permissions.js`, and `core/changeset.js` re-checks each commit. |
| **There is no automated deletion of your preference record** | Searched for every `deleteOne` / `deleteMany` / `findOneAndDelete` in the codebase. **None operates on `UserPreference`.** This is why §7.1 discloses a shortcoming instead of claiming a capability. |
| `/settings` cannot delete your record | `commands/settings.js` overwrites individual values, and its Your Stats page's Reset clears only the `stats` counts. Nothing in it deletes the record. |
| No cookies on the Bot or the Site | The Bot has no web surface. Checked the generated site for `document.cookie` — no occurrences. The admin portal's two sign-in cookies are set in `portal/auth.js` (`portal_oauth_state`, 10 minutes; `portal_session`, 12 hours). |
| Two storage items on the Site | Searched the built pages, not just the generator, for `localStorage`, `sessionStorage` and `document.cookie`: `db-theme` (`light`/`dark`, written by `THEME_JS`/`THEME_BOOT` in `scripts/buildLegalPages.js`) and `db-booted` (`1`, written by `scripts/lib/chronicle.js` on the three record pages). No cookies are set. Nothing else is stored, and nothing is sent anywhere. |

**Where we could not verify something, we said so rather than guessing** — see the backup-retention caveat in §9.4 and the honest limits stated in §5.2, §7.1, and §8.

You are welcome to check any of this yourself, or to ask us to show you the relevant code.



*Dioreo is an unofficial fan project and is not affiliated with Activision Publishing, Inc., TiMi Studio Group, Tencent, Discord Inc., or with the rights holders of any content the game features under licence.*
