---
kind: record
status: live
published: true
---

# What's New — Dior's Builds

The short version. For the full technical write-up, see [CHANGELOG.md](CHANGELOG.md).

> **"Coming soon" was removed 2026-08-20 10:07 EDT** (Harkirat's call) — same reasoning as `CHANGELOG.md`'s removed "Planned & Upcoming" section: it required manual sync with `docs/ROADMAP.md`, nothing caught drift, and the changelog/devlog pages are currently paused off the live site nav, so it had no real audience. Reinstate once the pages go live again or release cadence steadies out — see `docs/db-deferred-list.md`'s 🔔 Reminders.

---

## v3.30.1 — December 12, 2026
- **Added:** 47 new nameplates and avatar decorations from the Discord shop are in the catalogue.

## v3.30.0 — December 11, 2026
- **Added:** the **Series Vault**, a new draw type for the Fallout Series Vault: its own `/draw prices` page with what each reward costs in Golden Vouchers and CP, strategies and a Bottle Caps tip, and `/draw calculator` prices it by the rewards you want.

## v3.29.1 — December 10, 2026
- **Changed (internal):** a project rule for where Harkirat's draw and banner pictures are kept. Nothing players see changes.

## v3.29.0 — December 10, 2026
- **Added:** `/calendar` has its own New Draws and Returning Draws pages, each opening with Sales & Offers; Secret Caches have their own section on the Events page and come first on `/draws`. A sale can be marked for one draw.
- **Changed:** the Double CP badge sits on the Double CP event in Sales & Offers instead of beside a few draws; `/draws` lists what is live first, ending soonest, and says "Ending soon".

## v3.28.0 — December 9, 2026
- **Added:** offers (bundles, store offers, Table Tactics) wear a % badge on `/calendar` and `/today`, and sales wear a CP-on-fire coin.
- **Fixed:** `/calendar`'s Draws page no longer fails when a season has many draws; the 2025 and 2026 World Champs draws are no longer mixed up; an end not announced yet reads "end TBA".

## v3.27.0 — December 7, 2026
- **Changed (internal):** the bot owner's news channel now shows one live status message, with short cards in a thread under it, instead of a card for every post and a daily briefing.

## v3.26.0 — December 6, 2026
- **Added (internal):** the bot now drafts the next season on its own each day before it starts, from news posts and the official season blog, for Harkirat to review before it goes live. Sale events get their own emoji on `/calendar` and `/today`.

## v3.25.0 — November 23, 2026
- **Added:** the Epic Characters Series Armory (Dark Ritual's kind) on `/draw prices` and `/draw calculator`: 85 pulls for a character at 10 / 20 / 30 CP a pull. `d prices epic armory` shows it.

## v3.24.1 — November 22, 2026
- **Changed (internal):** thinking passes no longer use the sequential-thinking tool, which trips a safeguard; the rules and the pre-commit check changed to match. Nothing changes for server members.

## v3.24.0 — November 21, 2026
- **Fixed:** an idle panel can no longer stop Dioreo answering until a restart (it happened for two hours on November 21).
- **Changed:** when something fails, Dioreo says it was on its side, what to try, and gives a Report button and a reference number.

## v3.23.0 — November 17, 2026
- **Changed (owner):** the Draw Index home has Upload Draw (one poster, with its title and type typed in) and Bulk Upload, plus View Indexed Draws, Search Index and Needs My Eyes.
- **Changed (owner):** a search with one result opens that draw, and each draw has one row of actions: Edit, Delete, Picture, Add.
- **Changed (owner):** the saved screen shows what was saved, with its pictures.

## v3.22.0 — November 16, 2026
- **New (owner):** `/bot drawindex` reads draw posters and adds or updates them in the draw index by itself, with a review before anything is saved.
- **New (owner):** Find Draws checks one name or a whole list against the draw index, and a missing draw can be uploaded straight from the result.
- **New:** a draw picture that gets replaced is kept for 7 days, so Revert brings it back.

## v3.21.3 — November 15, 2026
- **New:** the Signal 50 has a build, and typing `s50` finds it.
- **Fixed:** `d list` showed some weapons twice (LW3-Tundra, ODEN).
- **Fixed:** searching for a weapon no longer fills the list with a whole class (typing `mac` showed every LMG), and the weapon you typed comes first.
- **Fixed:** typing a class word like `pistol` or `smg` opens that class instead of one random weapon.
- **Changed:** weapon lists follow the game's class order.

## v3.21.2 — November 15, 2026
- **Nothing changed in the bot.** The design work for the admin website moved forward: its design standard is finished and written down, ready to be built next.

## v3.21.1 — November 14, 2026
- **Fixed:** the owner's news-triage cards answer a button press at once, and say so when something goes wrong instead of freezing.
- **Changed:** build submissions, disputes and Bugs & Suggestions now reach the developer in a private channel of his own server instead of a DM (Privacy Policy 1.15).
- **Fixed:** `/admin` and its help now explain Discord's own permissions correctly: Use External Apps only affects a member's own install, Use Application Commands hides the server's Dioreo, and Server Settings → Integrations can block it per channel or role.

## v3.21.0 — November 12, 2026
- **Fixed:** `/autobuild`'s Save All shows its result again when two screenshots go into one build.
- **New:** a Credit button on each build in `/manage gunsmith`, and saves there show their result in the same panel, with Revert.
- **Improved:** if Discord ever refuses to draw a panel, you are told instead of the panel just not changing.

## v3.20.0 — November 11, 2026
- **New:** Promote to Live shows a review first, carries over draws still running, and confirms what went live.
- **Improved:** `/manage` draws, calendar and gunsmith have one Search and a Selected view for acting on many at once.
- **Fixed:** an end date typed as a day now runs through that day, and Promote's confirmation shows again.
- **New:** the 2X CP emoji marks Double CP events on `/calendar`.

## v3.19.0 — November 10, 2026
- **Improved:** `/manage draws` shows each save's result in the same panel, with Revert, and sets a draw's end date in its own pop-up.
- **New:** search draws by item name, a fix button on every draw that needs a look, and Quick Add for the lines Check Draw Index found.
- **Improved:** `/draws` shows a single draw's picture first.
- **Fixed:** editing a draw that had the placeholder picture no longer saves the placeholder as its picture, and a draw can no longer be in both New and Returning.

## v3.18.0 — November 9, 2026
- **Improved:** staging the next season adds and updates draws and calendar rows instead of replacing them, with a preview first, and every staged draw has its own card.
- **New:** patch notes show their pictures and take uploads; announcements can be ended early, and expired ones found and posted again.
- **New:** `/draws` opens a single draw, and its Filter is a pop-up with rarity, type and search.
- **New:** a draw's end can be typed as the game's countdown, like `13d 23h`.
- **Fixed:** promoting a new season no longer renames last season's patch notes.

## v3.17.0 — November 9, 2026
- **New:** a `/help` on Dioreo Admin for the admin pages, and Misc, Gunsmith Lists and Announcements pages on `/help`.
- **New:** the website's Install button is now **Add bot**.
- **Fixed:** a few admin tools behind the scenes.

## v3.16.1 — November 9, 2026
- **Fixed:** a build saved as Build 1 after other builds now opens first on its card, not last.

## v3.16.0 — November 8, 2026
- **Changed:** draws now list in release order on `/draws`.
- **New:** a placeholder picture where a draw, build, banner or patch-notes season has none yet.
- **Changed:** clearer custom icons on buttons and notices.
- **New (admins):** the next-season draft gets a season emoji box, auto-promote at the season start, its lists shown as players will see them, a Needs a Look check, and one-at-a-time draw editing.

## v3.15.1 — November 8, 2026
- **Fixed (admins):** a date typed on its own in the next-season draft is the season's start, not its end.
- **Fixed (admins):** promoting the next-season draft puts its draws in date order, and the draft panel separates carried-over rows from news and warns about a calendar draw missing from the draw lists.
- **Behind the scenes:** tidier code and checks, with nothing you'll notice. Sapphire Winter's picture is now the official poster, and Botanist Mythic Drop is staged for Season 10.

## v3.15.0 — November 7, 2026
- **New (admins):** every `/manage` section is now one panel: calendar entries by list with a card to edit or delete them, patch notes by season, the live season and the next-season draft with Promote and Discard that confirm first, and announcements shown exactly as players see them. Every section's slash command can go straight to one thing.

## v3.14.0 — November 7, 2026
- **New (admins):** `/manage draws` is one panel: browse draws by list (Active Now, Leaving Soon and more), open one to edit it, change its end date, move it between New and Returning or delete it, and select many to edit as text, export or delete.
- **Fixed (admins):** an exported draw with a picture pastes back, and replacing a draw no longer overwrites a draw with a similar title.

## v3.13.0 — November 7, 2026
- **New (admins):** `/manage gunsmith mp` and `dmz` are one panel: search a build by name and number (`fss 1b`), browse by class, select many builds to edit as text, step through them, delete or export them, and go straight to a build from the slash command.

## v3.12.1 — November 7, 2026
- **Fixed (admins):** news cards read "today's daily reset" as the next reset, and no longer call a draw that is new this season a returning one.

## v3.12.0 — November 7, 2026
- **New:** typing `d gs` on its own opens an MP Gunsmiths page with every class, the lists, Search and Submit a Build.
- **New:** the Nail Gun is in the gunsmith, as the weapon with no attachments or code.
- **Changed:** the lists page and every list card can jump to any listed weapon, not only their own.
- **Changed:** every button reads in Title Case, and "Did you mean" replies stay for 30 seconds with a Search All Builds button.
- **Changed:** when a panel times out, the rows under it disappear and only the panel stays, greyed out.

## v3.11.0 — November 6, 2026
- **New:** short names work when searching: `shv`, `sx9`, `3lr`, `kba` and more for weapons, and `soh`, `mono`, `tacsup` for attachments.
- **New (admins):** builds can carry a comment, `/manage gunsmith` takes a build to open straight away, right-click a gunsmith card to edit it, and /autobuild's Adjust sets the build number and comment.
- **Changed:** a merged build's attachment lists sit closer together.

## v3.10.0 — November 5, 2026
- **New (admins):** posts in the followed CODM news channels now become cards for Dioreo's admins, with a button that opens the right /manage box, and next season's draws, events and dates are drafted into the Next Season Draft for review before they go live.
- **Fixed:** a calendar event with no end date is no longer dropped when the season draft is saved.

## v3.9.0 — November 5, 2026
- **New:** merged builds can be edited and reordered in /manage by number: `2` is Build 2's Option A, `2b` its Option B, and changing the number moves the option.
- **Changed:** when a build is removed, the builds after it move up a number, so a weapon's builds always run 1, 2, 3 with no gap.

## v3.8.6 — November 5, 2026
- **Fixed:** typing part of a weapon name after `d gs` works now, digits and O/0 mix-ups included (`d gs hs0` opens the HS0405), a name nothing matches says so instead of staying silent, and `d top`, `d best` and `d hm` open that list.

## v3.8.5 — November 5, 2026
- **Fixed:** a new picture for a /gunsmith build shows straight away, where before Discord could keep showing the old one for weeks.

## v3.8.4 — November 4, 2026
- **Fixed:** undoing a bulk change in /manage now puts back exactly what was there, Set End Date always opens the right draw, and a new season no longer keeps the old season's end dates.

## v3.8.3 — November 4, 2026
- **Fixed:** new nameplates and decorations render on the live bot again (the server's image tool was older than the one they were tested with).

## v3.8.2 — November 4, 2026
- **Nameplates and decorations:** 24 new ones from the Discord shop: The Nightmare Before Christmas, Día de Muertos and Dead by Daylight.

## v3.8.1 — November 4, 2026
- **Draws:** the draw index now records the year a season released in, since season numbers repeat every year; Quick Add shows it.
- **Draws:** two new free draw types, Secret Cache and Event, for weapons earned in events or by grinding; they are never priced.
- **Next season:** two draws are ready in Quick Add for when they start: Means To An End Mythic Drop (Season 10) and the past Cold Claws Series Armory.

## v3.8.0 — November 4, 2026
- **Draws:** type an end date in the Add and Edit forms and in Add and Replace Multiple (`July 15 - August 20`); Export writes it back, and the draw shows when it ends.
- **Fixed:** editing a draw in /manage no longer fails with "conflict"; `/today` and `/remind` tell the two Street Fighter draws apart; /manage errors read as sentences.

## v3.7.2 — November 3, 2026
- **Season End:** the progress bar under each season is six animated emoji, orange to red as the season runs out.

## v3.7.1 — November 3, 2026
- **Gunsmith lists:** `d meta` and `/gunsmith list` open Current META Weapons: the META weapons by class with a code to copy, and a second page with Best, Top 3, Top 5 and Honorable Mention.
- **Weapon classes:** shown in the game's order everywhere, Assault, Sniper, LMG, SMG, Shotgun, Marksman.

## v3.7.0 — November 3, 2026
- **Build credit:** a build can credit who made it, as their @, their username, a link, or "By *anonymous*", under "Submitted by", "Credit:" or "Build by".
- **Submit a Build:** choose to be credited by your @, your username, or not at all.
- **Gunsmith lists:** a new icon for All lists.

## v3.6.0 — November 2, 2026
- **Gunsmith lists:** one page shows every META, Best, Top 3, Top 5 and Honorable Mention weapon by class. Open it with `/gunsmith list`, `d meta`, `d best`, `d top` or `d hm`; `d meta ak117` jumps to that weapon in the list.
- **Builds with options:** a build with swap options shows each one with its own attachments, code and screenshot.
- **New badges:** new badge icons, and badges read META, Best in class, Top 3 in class, Honorable Mention (formerly Capable).
- **Gunsmith codes:** codes now copy as the weapon's name and the code, like `ISO HEMLOCK-1C2E4E8A9C`.

## v3.5.1 — November 1, 2026
- **Draw prices:** both Advanced Double Legendary pages now say which pair is the main reward and which is the secondary one.

## v3.5.0 — November 1, 2026
- **Draw filters:** `/draws` has a filter menu: New, Returning, Upcoming, Live, Leaving soon and Ended. Also `/draws filter:` and `d draws live`.
- **Quick Add (admins):** type draw names with their dates, one per line, check the draft, and save them to `/draws` and `/calendar` at once.
- **Draw pictures:** when an admin adds a draw without a picture, Dioreo now finds it faster in its own draw list, including draws that ran under another name.
- **Draw type:** a draw added with no type picked takes the type Dioreo already knows for it.

## v3.4.1 — November 1, 2026
- **Draw pictures:** every draw now has its picture and details filed behind the scenes, ready for the bot to use later. Nothing changes in Discord yet.

## v3.4.0 — October 30, 2026
- **Repost announcements:** pick one or several from `/help cmd:announcement`, or type `d announce <word>` (`beta|prefix` for several).
- **Another channel:** `d repost <word> <channel id>` for members with Manage Server.
- **`d help admin`** opens the admin pages.

## v3.3.3 — October 30, 2026
- **New announcement** shows up with your reply, with no edit.

## v3.3.2 — October 30, 2026
- **New announcement** stays on screen when you tap it.
- **Announcements** end with a footer saying who made them and when they were posted.

## v3.3.1 — October 30, 2026
- **Announcements** reach text commands: a **New announcement** button on your reply when one is waiting.
- **`d b`** and **`d bd`** open Gunsmith MP and DMZ.

## v3.3.0 — October 30, 2026
- **Text commands:** type `@Dioreo today`, `d today` or `dior today` in a server Dioreo is in.
- **Server prefix:** admins can swap `d` for their own with `d prefix`.
- **`/help`** has a page for every command, with its typed forms.

## v3.2.1 — October 29, 2026
- **`/help`** opens again.
- **Cooldowns** show a new hourglass.

## v3.2.0 — October 28, 2026
- **`/patch notes`:** the current season reads its start date and "Active", and past seasons show their own season dates.

## v3.1.2 — October 28, 2026
- **`/help cmd:`** suggests `announcement` from the first two letters, so typing `an` no longer shows "No options match".
- **Announcements:** the commands they mention are clickable in every server, not only some.

## v3.1.1 — October 28, 2026
- **`/help cmd:announcement`** now appears as a suggestion as you type, so picking it no longer chooses `/manage`.

## v3.1.0 — October 28, 2026
- **`/patch notes`** now shows each season's real start and end dates.
- **`/settings`** shows when you started using Dioreo without the time of day.
- **`/help cmd:announcement`** posts the current announcement, publicly if you choose.

## v3.0.2 — October 28, 2026
- **Gunsmith codes** that end in O are no longer cut short, and a code that looks incomplete is flagged before it is saved.

## v3.0.1 — October 28, 2026
Fixes from launch night:
- **Button icons** no longer go blank when you page through `/draws` or change a `/settings` option.
- **`/gunsmith mp`** lists every weapon as you type, including ones with no build yet, and its suggestions are in A-Z order.
- **`/draw prices`** has the Double Epic Characters draw for the 20 and 30 CP regions.
- **Submit a Build** is now at the bottom of every `/help` page, and only needs a screenshot.
- Warnings like "no builds were found" are now only shown to you.

## v3.0.0 — October 27, 2026
**Dioreo v3 is here.** The biggest update yet:
- **Add Dioreo to a server.** `/invite` adds it to a server or to just your own apps, and a server's admins choose where its replies stay private with `/admin`.
- **`/gunsmith mp` and `/gunsmith dmz`** replace the old weapon commands: search any weapon, even half-typed, or browse the META. Builds show their badges and the rank modes they suit, and you can copy a build's attachments or its Gunsmith Code.
- **Submit a Build.** A weapon with no build yet has a button to send yours in.
- **`/draw calculator`** plans your CP: save calculations, price Mythic upgrades, the Series Armory and the Advanced draws, and see a suggested purchase. `/draw prices` covers the 10, 20 and 30 CP regions.
- **`/today`** is a daily brief: what released since the daily update, what goes live next, and what's leaving soon. `/calendar` opens on it.
- **`/remind`** sends you one DM a day, right after the daily update, with only what you picked. The bell on each seasonal command opens it.
- **Announcements** carry a *Why am I seeing this?* button, and you can turn them off there, in `/settings` or in `/remind`.
- **`/help`** has a *Bugs & Suggestions* button that sends your note straight to the developer, and a dropdown that jumps to one command. Panels no longer ping the people they name.
- **`/calendar`, `/draws` and `/season end`:** filter the calendar by status, open the calculator from `/draws`, and watch the season-end progress bars. `/patch notes` keeps every season.
- **Right-click tools:** View Colors on a person or a message, and Convert Times on a message.
- **`/timestamp`** reads your saved time zone and understands ranges like "8pm to 10pm".
- **`/settings`** shows when you started using Dioreo, and Your Stats counts your own use (only you see it, and you can reset it).
- **Announcements** say why you're seeing them, and you can turn them off. Report a bug or suggest an idea with **Bugs & Suggestions** in `/help`.
- **Updated Terms of Service and Privacy Policy**, at dioreo.app/terms and dioreo.app/privacy.

## v2.63.1 — August 9, 2026
- **Nothing changed in the bot.** Internal housekeeping on the project's own development tooling: a self-imposed limit on an internal notes file was found never to have been measured and was corrected, and two small automated reminders were added to catch mistakes that were previously only caught by hand.

## v2.63.0 — August 8, 2026
- **Nothing changed in the bot.** A documentation-only release: the project's own notes and reference files were reformatted so they're easier to search, and each one now says at the top what kind of document it is and whether it's published to the website. Purely internal housekeeping — no command, screen or behaviour is different.

## v2.62.1 — August 8, 2026
- **Nothing changed in the bot.** Closed out a batch of automated security scanner findings on the legal/docs site's page generator and its build pipeline — all internal, nothing you'd notice.

## v2.62.0 — August 8, 2026
- **Patch notes have a new "Fix" icon** — typing `f:` in the Additional Info field now shows a dedicated fix icon, alongside the existing buff/nerf shorthand.
- **The "Additional Changes" section heading is now all-caps.**
- **Your accent color now defaults to the Pre-Designed Palette again** — new accounts, or anyone who's never picked an accent style in `/settings`, see each command's own themed color by default. If you've already chosen a style, nothing changes for you.
- **`/calendar`'s header now reads "Season Calendar"** instead of "Events Calendar."

## v2.61.2 — August 7, 2026
- **Nothing changed in the bot.** Fixed one of the project's own internal release checks so it catches a missing design note *before* a merge instead of after — the exact gap that made the previous release (v2.61.1) necessary in the first place.

## v2.61.1 — August 7, 2026
- **Nothing changed in the bot.** Corrected an internal design note that still described the old (now-reversed) calendar-banner behavior from v2.61.0.

## v2.61.0 — August 7, 2026
- **`/manage`'s bulk calendar add/replace now shows exactly which category each event landed in** — no more guessing whether something got filed under the wrong section.
- **`/calendar` page banners no longer quietly break after a day or two** — they're stored more durably now and always show at full quality/resolution.

## v2.60.0 — August 7, 2026
- **Fixed the real cause of `/manage`'s calendar bulk add/replace buttons not working** — a text field was quietly too long for Discord to accept, crashing the popup before it could even open.
- **Fixed buttons occasionally losing their icon** on `/calendar`, `/draw prices`, and `/settings` — those pages will feel a touch slower on page-switches/toggles now, but the icons stay put.
- `/draw prices`' 10/20/30 CP buttons now each have their own icon; `/calendar`'s "Gamemodes" button is now just "Modes" so all three fit on one row; `/settings` got a cleaner, more readable layout.

## v2.59.0 — August 7, 2026
- **Fixed a bug where a newly-released draw could disappear from `/calendar`'s Draws page** if you had Active-Only filtering on — it was being read as "already over" the moment it released.
- **Fixed `/manage`'s bulk calendar add/replace** occasionally showing "didn't respond in time" even though the data saved fine.
- `/draw prices`' region buttons are now blue instead of red; `/calendar`'s section buttons got icons.

## v2.58.2 — August 7, 2026
- **Buttons feel snappier**: draws, calendar, draw prices, and settings pagination/toggles now update in one step instead of two, so the response lands faster.
- Everything else this release is internal housekeeping.

## v2.58.1 — August 7, 2026
- Housekeeping only — nothing about the bot or the site changed.

## v2.58.0 — August 7, 2026
- **`/draw prices` now has a 20 CP region**, with real pricing for every draw — switch between 10 CP, 20 CP, and 30 CP with the new 3-button switcher.
- **New draw type added**: the Advanced Double Legendary Character Draw, on its own page, showing Regular/Advanced purchase pricing and strategy costs the same way the Weapon version already does.

## v2.57.3 — August 6, 2026
- Housekeeping only — nothing about the bot or the site changed.

## v2.57.2 — August 6, 2026
- Housekeeping only — nothing about the bot or the site changed.

## v2.57.1 — August 6, 2026
- Housekeeping only — nothing about the bot or the site changed.

## v2.57.0 — August 6, 2026
- Alert messages now explain themselves in plain English — what happened, whether it fixes itself, and what (if anything) to do — instead of only showing a stack trace.
- The bot now tells you when it **recovers**, not just when something breaks, with how long it was down. Routine reconnects stay quiet, so the channel doesn't fill with noise.
- Nothing about the bot's commands or the site changed.

## v2.56.2 — August 6, 2026
- Housekeeping only — nothing about the bot or the site changed.

## v2.56.1 — August 6, 2026
- Housekeeping only — nothing about the bot or the site changed.

## v2.56.0 — August 6, 2026
- Housekeeping only — nothing about the bot or the site changed.

## v2.55.5 — August 6, 2026
- Housekeeping only — nothing about the bot or the site changed.

## v2.55.4 — August 5, 2026
- Housekeeping only — nothing about the bot or the site changed.

## v2.55.3 — August 5, 2026
- Housekeeping only — nothing about the bot or the site changed.

## v2.55.2 — August 5, 2026
- **The two boxes on the homepage's command line no longer show a gap between them on iPhone.**
- **Sharing a link to the site now shows a proper preview** — the homepage was missing its share info entirely, and the Terms, Privacy, License and Notice pages each have a real description now instead of the same generic line.
- The homepage's browser-tab name is now "Dioreo — COD:M Companion Bot".

## v2.55.1 — August 5, 2026
- Housekeeping only — nothing about the bot or the site changed.

## v2.55.0 — August 5, 2026
- **The homepage types out commands now.** The `/` under the headline cycles through real commands you can actually use — `/draws`, `/patch notes`, `/ar weapon AK117`, `/calendar page Events` and a dozen more — picking a different order and different options every visit.
- **The command, the option, and what you picked are shown separately**, the same way Discord shows them, so it's clear which part is which rather than reading as one long name.
- **The back-to-top button was invisible if you use uBlock Origin.** A filter list meant for hiding ads was hiding our button too. Fixed — no change to how it looks or works.
- **The download button in the mobile section menu no longer cuts text off mid-word** as you scroll past it, and no longer sits flush against the edge of the menu.

## v2.54.0 — August 5, 2026
- **The website has a real domain now: dioreo.app.**
- **Cleaner links.** The Terms, Privacy Policy, License, and Notice pages moved from `dioreo.app/legal/terms` to just `dioreo.app/terms` (same for the other pages). Old links still work — they redirect to the new address.

## v2.53.0 — August 5, 2026
- **The "link to this section" button now actually shows "Copied."** It was copying the link the whole time, just never telling you — fixed.
- **The section download menu got a real redesign** instead of a button that covered up whatever you were reading.
- **The Notice page's dependency list is easier to read on a phone** — each entry is now its own card instead of a squeezed table.
- **The tooltip that pops up near buttons no longer fires from a scroll or swipe** — only from an actual hover or keyboard focus.
- **The Privacy Policy now mentions that the alert log lives in the same database as your preferences**, not just a separate provider — no change to what's collected or for how long.
- New logo colors: the mascot and wordmark switched to the coral palette.

## v2.52.0 — August 4, 2026
- **The bot is now called Dioreo.** Same bot, same person running it, same everything it remembers about you — just a new name. Nothing you agreed to has changed, and nothing new is being stored. The Terms and Privacy Policy both spell this out, and every mention of the old name still counts as a mention of the new one.
- **The website has a proper front page.** It used to open by introducing the legal documents; now it introduces the bot, with the legal documents still one tap away underneath.
- **Easier to read on a phone.** Code examples got a cleaner layout with a copy button that actually sits where you'd expect and tells you when it's copied, the footer spacing was evened out, and the Contributing and Contributors pages got a back-to-top button.
- **You can download the licence and notice files directly** from the menu on those pages, wherever you happen to be scrolled to.

## v2.51.3 — August 4, 2026
- **Nothing changed in the bot.** Made the project's own release tooling a bit safer and smarter.

## v2.51.2 — August 3, 2026
- **Nothing changed in the bot.** Internal housekeeping: tidied up the project's own working notes and to-do list, and fixed a bug in one of the automated checks that made sure open items in those lists don't get forgotten.


## v2.51.1 — August 3, 2026
- **Nothing changed in the bot.** Fixed a MarkEdit note-taking editor bug where pressing Return once could add two blank lines instead of one, and added a standalone timestamp shortcut to the same editor. Also tightened one of the project's own internal writing checks so a placeholder time (like typing "xx" meaning to fill in the real minute later) gets caught immediately instead of slipping through.


## v2.51.0 — August 3, 2026

The site's nav indicator now stirs two colours together. Point at a tab and the pill picks up your cursor's colour — the page's own accent — and mixes it into that tab's, in a slow field that keeps moving while you hover.

- The landing page has its own coral accent instead of borrowing the Terms page's.
- The pointer becomes a proper text cursor over writing, and only over writing — it used to go thin anywhere inside a paragraph's box, including the empty space past the end of a line.
- Hovering a control now shows a small label saying what it does, on 57 of them.
- The dark blob the pointer makes over the Install button now happens in dark mode too, not just light.

## v2.50.4 — August 2, 2026
- **Nothing changed in the bot.** A spellchecking tool kept flagging one of the project's own internal names as a mistake. It now knows the word.


## v2.50.3 — August 2, 2026
- **Nothing changed in the bot, or on the website.** A planned redesign of the Contributing and Contributors pages is on hold, so those pages stay exactly as they are. The ideas from it are written down properly so nothing has to be worked out twice.


## v2.50.2 — August 2, 2026
- **Nothing changed in the bot.** One of the project's internal writing checks was complaining far more often than it was right — roughly four times out of five it was flagging ordinary sentences that simply mentioned a date. It now only speaks up for the cases it was actually meant to catch.


## v2.50.1 — August 2, 2026
- **Nothing changed in the bot.** One of the new safety checks was refusing a legitimate edit — it treated a genuine future deadline as an impossible date. It now understands the difference, and two open questions that had only ever been raised in conversation are written down properly.


## v2.50.0 — August 2, 2026
- **Nothing changed in the bot.** A maintenance release about the project's own safety checks. It turned out the tests written to prove those checks work were never actually being run by anything — so they always looked like they were passing. They now run automatically on every change.
- Running them for the first time uncovered two safety checks that had never worked at all, plus a few that were warning about problems that weren't real. All fixed, and every check now has a test that runs with the rest.


## v2.49.2 — August 2, 2026
- **Nothing changed in the bot.** An internal safety check was running at the wrong time — it only noticed a missing piece of paperwork *after* the work had already been filed, which meant the only way to fix it was to file everything again. It now runs beforehand, so the problem gets caught while it can still be fixed in place.


## v2.49.1 — August 2, 2026
- **Nothing user-facing changed.** A maintenance release: one of the automatic checks was reporting a problem when there wasn't one, and an internal rule about version numbering was out of date.

## v2.49.0 — August 2, 2026
- **Nothing in the bot changed.** Another behind-the-scenes release — this one about the safety checks that run while the bot is being worked on, so nothing you use in Discord is affected.
- **A batch of automatic checks was added** that catch mistakes as they happen rather than after, including one that spots an impossible date being written down and one that catches typos in new text before it is saved.

## v2.48.0 — August 2, 2026
- **Nothing in the bot changed this release.** All of this was behind-the-scenes work on how the project's own notes and history are stored, so nothing you use in Discord looks or behaves any differently.
- **The project's memory got a size limit and a tidy-up.** The file that lists everything the project remembers had grown close to unreadable; it now has a ceiling, a place to retire finished notes, and an automatic check that nothing goes missing.
- **A filing problem was found and fixed.** About a third of the project's saved notes had been filed under the wrong labels — including the entire session that wrote the licence and privacy policy — so searching for them quietly turned up nothing. All of it was recovered, with nothing lost.

## v2.47.1 — August 2, 2026
- **The website now updates itself.** It was still showing an older version of a page even after the change had been finished and released — publishing was a manual step somebody had to remember. It happens automatically now, and it checks that the live site really is the new version afterwards rather than assuming.
- **It skips pointless republishes.** Writing a changelog entry no longer republishes the whole site, since those pages aren't linked from anywhere yet.

## v2.47.0 — August 2, 2026
- **The legal site's navigation buttons often did nothing when you clicked them.** Fixed — a leftover drag gesture was cancelling the click whenever your hand moved a few pixels, which is most clicks.
- **The menu on phones is a swipeable row of tabs** — every page on one line, the one you are reading always visible, and no menu to open first. Tapping one makes the highlight assemble itself out of a swarm of droplets. Buttons no longer get stuck looking "pressed" after you tap them.
- **The header on phones stopped overlapping itself.** "Dior's Builds" was being drawn straight across the buttons beside it; there is room for everything now, and the Discord button says INSTALL rather than being a bare circle that looked like a sign-in.
- **The section list beside long documents no longer has its own scrollbar.** It follows the page as you read, so you never have to scroll it separately.
- **The menu label stopped going unreadable while you hover.** The word turned dark up to half a second before the highlight arrived underneath it, leaving dark text on a dark bar.
- **The opening line on Terms and Privacy read like a sentence cut in half.** It was — fixed.
- **A "back to top" button** on the long documents, with a ring showing how far through you are.
- **Download buttons** for the plain-text licence and notice.
- **Copy buttons** on every code block in the contributing guide.
- **The home page was off centre.** Fixed, along with a pass over its hover effects and spacing.
- **The highlight behind the menu now breaks apart and rebuilds itself** when you move between pages, instead of sliding along as one piece.
- **The moon on the dark/light switch is a proper thin crescent** — it used to be an almost-full moon.
- **The highlight keeps its colour properly now.** Each page has its own accent, and on phones the effect that draws it was washing every one of them out.
- **The menu label was hard to read whenever you pointed at it.** The word went pale on top of the bright pill it was sitting on, and only turned dark again once you moved away. Fixed, along with the page you are on losing its colour, and the first tab of the other group not lighting up at all.
- **The highlight now builds itself when a page loads**, out of droplets that fly inward and join — the same effect the phone menu already had. It plays once, on arrival.
- **Headings stay pinned as you scroll a long document**, so you always know which section you are in, and slide away as the next one arrives.
- **The Contributing and Contributors pages carry the same closing notice as the legal documents**, so the site no longer says the same thing twice in two different ways at the bottom of a page.
- **You can reach the maintainer on Discord from the site** — the handle on the home page and the name in every footer now link to a profile, and the Terms and Privacy Policy list it beside the email.
- **The privacy policy's list of what is stored was incomplete.** Two fields were being stored and not listed, under a heading that said "That's the whole list." Both are listed now. **Nothing about what is collected changed** — the fields were already stored and already described elsewhere in the policy; the list itself was short.
- **The install button's arrow, the email reveal, the ticket cards and the footer** all got a pass: a properly aligned arrow, a subtler highlight, a real tearing animation, and the sign-off lined up with the links instead of hanging below them.

## v2.46.0 — July 31, 2026
- **`/calendar` is now 3 pages — Draws, Events, and Playlists & Modes** — with buttons to switch between them, and Draws is further split into New/Returning sections.
- **A season-end date typo could corrupt every other date on the page.** Fixed — a bad date is now rejected instead of silently guessing "right now."
- **Calendar pages can show a banner image**, set per page. Admin-side.
- **Draws admin panel is smarter about thumbnails** — if you leave the image blank, it'll now reuse a cached one even from a slightly different or typo'd title, not just an exact match.
- **Patch notes' "Additional Info" can auto-format into a real weapons/attachments/changes layout** — admin-side, opt-in, doesn't change anything for existing notes.
- **Behind the scenes: the admin panel's bulk-paste help got a real rewrite** — a proper reference guide instead of a plain-text reply, reachable from every relevant page.

## v2.45.0 — July 30, 2026
- **A draw title with a "/" in it no longer gets half-lowercased.** "Jupiter Cannon/Void Implosion Draw" was showing up as "Jupiter Cannon/void Implosion Draw" — fixed.
- **Draws can now carry a short note.** Admin-side only — lets a "-# comment" line be added to a draw's item list without it getting mistaken for an actual weapon or character name.
- **Patch notes' extra info can now show buff/nerf icons.** Admin-side — typing `b:` or `n:` swaps in the buff/nerf icon automatically.
- **Behind the scenes: a proper way to prep next season ahead of time**, so it's not stuck sharing the same live data as the season that's still running.

## v2.44.0 — July 30, 2026
- **The "Contributing" and "Contributors" pages on the public site got a proper redesign.** They used to be plain walls of text in a box. Now the contributing guide reads as a path you follow, the line you need to agree to the contributor terms has its own copy button, and the credits page shows a real nameplate — with an empty one beside it waiting for the next person's name.
- **The site briefly went down and is back up.** A publish step silently uploaded nothing; the pages kept answering for a while from a cached copy, so it looked fine from the outside. It's fixed, and the checker now tests the front page too, which is what caught it.
- *No changes to the bot itself.*

## v2.43.2 — July 29, 2026
- *Internal only — notes for Dior's own future reference about how the legal-page builder works and one lesson learned from it. Nothing players see, and no change to the bot.*

## v2.43.1 — July 29, 2026
- **The Terms and Privacy pages are now live and public**, at [diors-builds-legal.pages.dev](https://diors-builds-legal.pages.dev). You can read them any time — no Discord account, no GitHub, nothing to sign in to.
- Fixed a batch of links inside those pages that pointed nowhere. If a document says "see the licence," that link should actually take you to the licence — so the licence is published too now.
- *Everything else here is internal tooling. No changes to the bot itself.*

## v2.43.0 — July 29, 2026
- **The bot now has a Terms of Service and a Privacy Policy**, and you can read both as proper web pages. The privacy policy lists *every single thing* the bot stores about you — field by field — where it's kept, and how long for. Short version: your timestamp preference, your region, your colour settings, and a few counters. **The bot cannot read your messages**; it isn't technically able to.
- **Your data is stored in Canada.** Nothing about you is sent to any AI system.
- **Want your data deleted?** Email harkirat117@gmail.com and it'll be done. Honest note: there's no self-serve button for this yet — it's a manual request for now, and building the automatic version is already on the to-do list.
- **The bot's source code now has a proper licence.** You're welcome to read it, study it, audit it for security problems, and run it locally for yourself. You can't deploy your own copy for other people to use, or use it commercially.
- Credit where it's due: some of the custom emoji you see come from **tofooo** on emoji.gg.
- *Nothing about the bot itself changed in this release — no new commands, no fixes, no behaviour differences. It's paperwork, and it's the kind you should be able to actually read.*

## v2.42.2 — July 29, 2026
- *Internal only — fixed a filing mistake in Dior's own development journal (some entries had ended up in the wrong section) and added an automatic check so it can't happen again quietly. Nothing players see.*

## v2.42.1 — July 29, 2026
- *Internal only — tidied up Dior's own repository bookkeeping and wrote down a maintenance task for a future update. Nothing players see.*

## v2.42.0 — July 28, 2026
- *Internal only — added an automatic checker that catches Dior's own documentation going out of date, and fixed a place where the notes claimed something couldn't be checked when it could. Nothing players see.*

## v2.41.4 — July 28, 2026
- *Internal only — recovered some configuration work that was accidentally discarded, and wrote down how to avoid repeating it. Nothing players see.*

## v2.41.3 — July 28, 2026
- *Internal only — corrected an inaccurate figure in Dior's own developer notes. Nothing players see.*

## v2.41.2 — July 28, 2026
- *Internal only — tidied up how Dior's own development journal is indexed so entries can actually be found. Nothing players see.*

## v2.41.1 — July 28, 2026
- *Internal only — added an automatic check so Dior's own notes and documentation can't quietly fall out of date when the bot's code changes. Nothing players see.*

## v2.41.0 — July 28, 2026
- *Internal only — Dior can now see exactly when something went wrong and which version of the bot was running at the time, and the health check finally counts real errors instead of routine reconnects. Nothing players see.*

## v2.40.0 — July 28, 2026
- *Internal only — Dior's project notes now get written up automatically-checked, so the behind-the-scenes record stops falling behind. Nothing players see.*

## v2.39.2 — July 28, 2026
- *Internal only — wrote up the behind-the-scenes notes for the previous update. Nothing players see.*

## v2.39.1 — July 28, 2026
- *Internal only — fixed two out-of-date notes in Dior's own documentation. Nothing players see.*

## v2.39.0 — July 28, 2026
- *Internal only — the safety checks that keep Dior's build process honest are now saved with the project itself, so they can't get lost. Nothing players see.*

## v2.38.3 — July 28, 2026
- *Internal only — wrote up the behind-the-scenes notes for the two previous updates. Nothing players see.*

## v2.38.2 — July 28, 2026
- *Internal only — removed two unused access keys for old hosting services Dior no longer uses. Nothing players see.*

## v2.38.1 — July 28, 2026
- *Internal only — removed a stray empty file. Nothing players see.*

## v2.38.0 — July 28, 2026
- *Internal only — Dior's project notes were being kept in a folder the tools had stopped looking in, and were found only because a reminder pointed the way each time. They've been moved to the folder that gets checked automatically. Nothing players see.*

## v2.37.0 — July 27, 2026
- *Internal tooling-only — the groundwork branch for the bot's next big version now keeps itself up to date automatically. Nothing players see.*

## v2.36.3 — July 27, 2026
- *Internal docs-only — added an automatic safety check to Dior's own release tooling. Nothing players see.*

## v2.36.2 — July 27, 2026
- *Internal docs-only — a verification pass over Dior's own project records. Nothing players see.*

## v2.36.1 — July 27, 2026
- *Internal docs-only — housekeeping on Dior's own code branches. Nothing players see.*

## v2.36.0 — July 27, 2026
- *Internal docs-only — tidied up how Dior's own release history is recorded, so each update is now a single clean entry in the project's history instead of two. Nothing players see.*

## v2.35.15 — July 27, 2026
- *Internal docs-only — automated a check over Dior's own project records and fixed an instruction that had never matched what actually happens. Nothing players see.*

## v2.35.14 — July 27, 2026
Behind-the-scenes only — nothing changes for you.

The bot's old backup host (which it moved off of back on July 17) has now been shut down for good, after checking the current server had been running cleanly. The bot itself wasn't touched or restarted — it kept running the whole time.

---

## v2.35.13 — July 27, 2026
- *Internal ops-only — checked the server hosting the bot is healthy and worked out exactly what a pending bit of housekeeping needs. Nothing players see; the bot was not restarted.*

## v2.35.12 — July 27, 2026
- *Internal docs-only — tidied Dior's own planning notes so the same to-do can't quietly exist in two places with two different answers. Nothing players see.*

## v2.35.11 — July 27, 2026
- *Internal docs-only — a developer note that had gone out of date the same day it was written. Nothing players see.*

## v2.35.10 — July 27, 2026
- *Internal docs-only — developer notes brought in line with how the next big version will be built. Nothing players see.*

## v2.35.9 — July 27, 2026
- *Internal safety fix — Dior's test copy of the bot could accidentally change or delete the real bot's saved images. It can't anymore. Nothing changes for you, but your loadout and patch-note images are safer.*

## v2.35.8 — July 27, 2026
- *Internal tooling-only — the bot's code now gets automatically checked for errors every time a change is proposed. Nothing players see, but it makes broken updates less likely to reach you.*

## v2.35.7 — July 27, 2026
- *Internal docs-only — a note-to-self about finishing setup on Dior's private planning board. Nothing players see.*

## v2.35.6 — July 27, 2026
- *Internal planning-only — wrote down how the next big version of the bot will be built without disturbing the one you're using. Nothing players see.*

## v2.35.5 — July 27, 2026
- *Internal docs-only — corrected a wrong file count in the developer notes and wrote down a cosmetic GitHub issue to look at later. Nothing players see.*

## v2.35.4 — July 27, 2026
- Fixed patch notes' release date/time showing the wrong day/time when a specific time was entered — it now correctly reflects the time you typed.

## v2.35.3 — July 26, 2026
- *Internal tooling-only — a maintenance script for Dior's test copy of the bot. Nothing players see.*

## v2.35.2 — July 26, 2026
Behind-the-scenes only — nothing changes for you.

Tidied up the bot's startup messages and trimmed a tool it only needs for maintenance out of what it installs to run.

---

## v2.35.1 — July 26, 2026
- *Internal docs-only — jotted down a list of developer tools to look at later. Nothing players see.*

## v2.35.0 — July 26, 2026
Behind-the-scenes only — nothing changes for you.

The bot now refuses to start a second copy of itself by accident, so a leftover test run can't sneak in and cause the bot to act inconsistently.

---

## v2.34.1 — July 26, 2026
- *Internal docs-only — kept Dior's own developer notes pointing at the right bits of code after the last update renamed a couple of them. Nothing players see.*

## v2.34.0 — July 26, 2026
Behind-the-scenes only — nothing changes for you.

Dior's Builds now has a **private test copy of itself** that runs on Dior's own computer. Changes can be tried out there first, instead of going straight to the bot you use. Fewer surprises, faster fixes.

---

## v2.33.6 — July 26, 2026
- *Internal docs-only — wrote down how Dior's own code changes get labelled, so the project's history stays consistent and machine-readable. Nothing players see.*

## v2.33.5 — July 26, 2026
- **`/draw prices` — the Advanced Double Legendary page is a little cleaner.** The NOTE about Regular purchases being cheaper than a Normal Draw is gone; the important warning (THE TRAP) stays exactly where it was.

## v2.33.4 — July 26, 2026
- *Internal docs-only — built a lightweight GitHub project board for tracking Dior's roadmap, and fixed a few stale references left over from the last reorg. Nothing players see.*

## v2.33.3 — July 26, 2026
- *Internal docs-only — finished the to-do-list reorganization v2.33.2 started, and moved the old archives out of the way. Nothing players see.*

## v2.33.2 — July 25, 2026
- *Internal docs-only — reorganized where Dior's own to-do/tech-debt list lives. Nothing players see.*

## v2.33.1 — July 25, 2026
- *Internal/admin-only — an options tweak to Dior's private build-import tool. Nothing players see.*

---

## v2.33.0 — July 24, 2026
- *Internal only — nothing players see or interact with changed.* Switched how updates get built and released (proper git branches + review before anything goes live), and fixed a behind-the-scenes data gap in how admin loadout edits sync to Cloudinary.

---

## v2.32.0 — July 24, 2026
- **Patch notes now span multiple seasons.** Dior can start a fresh season's patch notes (with past seasons kept editable) and set a placeholder season title when notes go out before the new season's name is announced — so the patch notes you see always show a sensible title. *(Mostly an admin-side tool; the player-visible effect is simply correctly-titled, up-to-date patch notes.)*

---

## v2.31.0 — July 22, 2026
- *Internal only — nothing players see or interact with changed.* Reorganized the project's own developer documentation (the giant `CLAUDE.md` was split into focused, on-demand files) so future work stays fast and well-organized. Also added behind-the-scenes cost tracking for the AI image-reading used by `/autobuild` (a log line per call, so spend is easy to audit) — invisible to players; no commands, draws, loadouts, or on-screen behaviour changed.

---

## v2.30.2 — July 21, 2026
- **Fixed a crash that could break whole commands.** On pages with exactly two sub-pages, the ◀ ▶ arrows could make Discord reject the entire message — so `/settings`, `/draws`, `/calendar`, the colour panel and `/alerts` could fail to open. They work again (on a 2-page view the arrows simply grey out at the ends).

---

## v2.30.1 — July 21, 2026
- **Small `/draw prices` fix.** Tidied the Advanced Double Legendary page to match the intended layout — removed a few extra divider lines and corrected the "Strategy" heading.

---

## v2.30.0 — July 21, 2026
- **`/draw prices` got a visual refresh.** The Advanced Double Legendary Weapon Draw page is redesigned to a cleaner layout — three clearly-labelled purchase modes, the "note" and "trap" tips called out, and the strategy guide broken into its own easy-to-read lines (both CP regions).
- **Every draw's heading is now in FULL CAPS** (the lines with the legendary/mythic icon), so the whole `/draw prices` list reads consistently.

---

## v2.29.0 — July 21, 2026
- **Fixed swapped loadout pictures** — the L-CAR 9 and Crossbow builds were showing each other's screenshots; they now show the right ones.
- Behind the scenes: another round of fixes to the admin `/autobuild` tool (reads the weapon name and attachments more accurately) and some loadout data tidy-up. Nothing else players interact with directly.

---

## v2.28.0 — July 21, 2026
- **New in `/draw prices`: the Advanced Double Legendary Weapon Draw.** A full breakdown for both CP regions of the three ways to spin it — **Regular Purchase**, **Advanced Purchase**, and the "Trap" — with per-pull costs, running totals, and a strategy guide for getting all 4 items, just the 2 Legendaries, or 1 random Legendary at the lowest CP. It's on its own page — page through with the ◀ ▶ arrows.
- **Pagination arrows now loop.** Anywhere the bot has ◀ ▶ page arrows (draws, calendar, draw prices, settings, colours, loadout builds), pressing Next on the last page now wraps around to the first instead of doing nothing — and Prev on the first page jumps to the last.
- Behind the scenes: a round of fixes to the admin `/autobuild` tool and richer Cloudinary image organisation (nothing players interact with directly).

---

## v2.27.0 — July 21, 2026
- Backend/ops only — nothing changes for players. Quieted the routine "reconnecting to Discord" status pings in Dior's private alert channel (they still get logged, just no longer posted) so a real problem stands out. Listed here only so no version number is skipped.

---

## v2.26.0 — July 20, 2026
- **New admin tool: `/alerts`.** The bot already messages Dior privately when something goes wrong (a crash, losing the Discord connection, a database hiccup). Now every one of those alerts is saved with a short ID (like `Jul20-03`), and `/alerts` lets Dior browse recent ones, download the full log as a file, and read a plain-language guide to what each colour (🟢🟡🟠🔴) means.
- **Clearer alerts.** "Bot online" now says whether it was a deliberate deploy/restart or an automatic recovery; the "reconnecting" alert makes clear the bot didn't crash (just the connection blipped); and how-long-it's-been-running reads naturally now (e.g. `2D 22H` instead of a raw minute count).
- Admin-only — nothing changes for players.

---

## v2.25.0 — July 20, 2026
- **New admin tool: near-1-click loadout adding.** Submit a build screenshot and the bot reads off the weapon name, Gunsmith code, and attachments automatically instead of typing each one by hand — shows a review screen first (edit or cancel before anything saves), then uploads the image and creates the real loadout entry. Built, deployed, and live — Dior hasn't run the real end-to-end test in Discord yet, so treat this as "should work" rather than "confirmed working" until he has.
- Behind the scenes: switched the image-reading AI from a separate paid Google AI Studio balance (which ran dry) to billing against the same Google Cloud account that already runs the bot's hosting — no visible change, just a billing fix so the feature can actually run.

---

## v2.24.0 — July 20, 2026
- **Fixed `/patch notes`' broken images.** The current season's screenshots had gone dark (the original hosting link expired) — replaced with fresh, permanently-hosted copies, so they display reliably for everyone instead of only looking fine to whoever happened to still have cached access.
- Behind-the-scenes Cloudinary cleanup — tidied up file organization so everything shows up properly grouped in the admin dashboard.

## v2.23.0 — July 18, 2026
- **The admin panel's weapon-build page is finally clear about images.** It now explains right there that build screenshots have to be uploaded to Cloudinary separately (not through the bot), and that whatever name Cloudinary gives the file has to be typed in exactly. Adding or editing a build now also warns right away if that image can't be found yet, instead of silently saving a broken picture you'd only discover later.

## v2.22.0 & v2.22.1 — July 18, 2026
- **`/settings` now goes quietly inactive after 10 minutes of no use** — leave the panel open and forget about it, and its buttons/dropdowns just stop responding on their own (no error message, nothing to click). Actively using it — clicking around, changing a setting — keeps it alive indefinitely; it's only a full 10 minutes of silence that puts it to sleep. Just run `/settings` again for a fresh one.
- *(v2.22.1 was a docs-only point release — no bot changes.)*

## v2.21.0 & v2.21.1 — July 18, 2026
- **`/settings` finally has a hide option** — just like every other command, so you can keep your settings panel private if you want.
- **Better weapon search** — typing a short or partial name (like `loc`) now works instead of just failing; if it could mean more than one weapon, the bot tells you which ones instead of guessing.
- **Command descriptions are tidier** so they don't get cut off on mobile anymore.
- **Download your avatar or banner in full resolution** straight from the color menu, right next to the Refresh Colors button.
- **Dior can no longer get accidentally locked out** of someone else's settings/color panel while helping out — without ever seeing or changing that person's own data.
- Friendlier, clearer messages when an action gets blocked.
- `/timestamp`'s `format` option renamed to `view` — clearer about what it actually controls.
- **Smarter weapon search** — typing a weapon-class word like "pistol", "smg", or "assault rifle" now shows every matching weapon in that category, not just ones whose own name happens to contain that word. (`/secondaries` stays exactly as its own command — we just made it easier to find.)
- *(v2.21.1 was a docs/ops-only point release — no bot changes.)*

## v2.20.0 — July 17, 2026
- **Fixed the admin Edit tool.** Editing an existing loadout (or draw/calendar entry) from the `/manage` panel was silently failing with a "didn't respond in time" error — now it opens the edit form correctly.
- **The bot keeps a closer eye on itself.** On top of the instant crash/outage alerts, it now sends a quiet daily "still healthy" check-in (uptime, servers, latency, memory), and its new-home server now tracks memory usage over time — so a slow problem gets noticed early, not just a sudden one.
- **Clearer health alerts** (admin-side): colour-coded by real severity and timestamped, so a routine self-recovering blip is easy to tell apart from an actual problem.

## v2.19.0 — July 17, 2026
- **The bot is much more reliable now.** It moved to a new, always-on home (Google Cloud) after the old free host kept dropping its connection to Discord — which is what caused those "application did not respond" errors. On the new host it connects in seconds and stays up.
- Behind the scenes: the bot now watches its own health and alerts Dior instantly if anything goes wrong, so outages get caught fast instead of going unnoticed.

## v2.18.0–v2.18.3 — July 14–16, 2026
- **The admin panel (`/manage`) is now locked down to Dior only** — no one else can press its buttons anymore, even if the panel ends up visible to others.
- **`/settings` is now locked to whoever ran it**, and the panel now expires after 15 minutes so an old, forgotten-about settings screen can't be clicked later.
- The **"Share Publicly" button is now "Show Everyone"**, with a new custom icon.
- **`/timestamp` can now show plain, copyable text** instead of the usual styled panel — add `format: Text` when using the command.
- *(v2.18.1–v2.18.2 were docs/tooling point releases; v2.18.3 added admin-side connection diagnostics — nothing players interact with directly.)*

## v2.17.0–v2.17.3 — July 13, 2026
- Fixed "This interaction failed" errors that could hit any command — the new color panel was overloading the bot's free hosting and making unrelated commands time out. It's now much lighter.
- The color panel's Banner, Display Name, and Nameplate previews are now sized consistently.
- *(v2.17.2 was a small memory optimization; v2.17.3 was docs-only.)*

## v2.16.0 — July 13, 2026
- **New `/colors` command** (and a "View Colors" button in `/settings`): see the real colors pulled from your avatar, banner, display name, nameplate, and decoration, each with a tap-to-copy hex code.
- Two new accent-color styles you can pick in `/settings`: your Nitro **display-name gradient**, or a **random one** from your profile each time.

## v2.14.0–v2.15.0 — July 13, 2026
- Patch-notes screenshots no longer break when the original image link dies — they're backed up now.
- Accent colors pulled from your avatar/banner look richer and truer to the image.

## v2.13.0 — July 13, 2026
- Loadout cards got a **"Browse other builds"** dropdown so you can jump between weapons without re-running the command.
- `/all` now lists weapons in alphabetical order.

## v2.12.0–v2.12.1 — July 12, 2026
- Fresh color scheme across the seasonal commands (Calendar, Draws, Draw Prices, Patch Notes, Season End) and clearer, more consistent command wording.
- Fixed a crash when editing an item in the admin panel.

## v2.10.0–v2.11.1 — July 12, 2026
- Big redesign of **`/draw prices`** (cleaner per-draw breakdowns, 2 pages), the **`/manage`** admin panel (safer edits with confirm/undo steps), and **`/settings`** (2 pages, more preferences).
- Draw images are now backed up so they don't break when the original link dies.
- *(v2.11.1 was a follow-up polish pass across those same commands.)*

## v2.9.0 — July 9, 2026
- The admin `/update` command was folded into `/manage`, so there's one admin command instead of two.

## v2.8.0 & v2.8.1 — July 9, 2026
- DMZ builds can now show range-based rank badges (Best/Top Close Range, Best/Top Mid-Long Range).
- *(v2.8.1 was a small fix to how those DMZ badges are scoped.)*

## v2.7.0 & v2.7.1 — July 9, 2026
- Fixed DMZ loadouts showing a fake "Gunsmith Code" that couldn't actually be used in-game.
- Added a big batch of real weapon data: full DMZ builds for the first time ever (SO-14, Type 19, AS VAL, AK117, Fennec, J358, Outlaw), extra builds for PKM and SKS, and several new Secondaries (Machine Pistol, Crossbow, Dobvra, Shorty) plus a new Shotgun (R9-0).
- Fixed two weapons that had the wrong name saved: "GS50" is actually **.50 GS**, and "LCAR" is actually **L-CAR 9**.
- *(v2.7.1 was an internal repo change only.)*

## v2.6.0 — July 8, 2026
- 7 weapons that only had a badge (no real build yet) now show up in the bot with a "Coming Soon" placeholder instead of not appearing at all.
- Added this very changelog system.

## v2.5.1 — July 8, 2026
- Added a new **"Toxic"** badge for unbalanced/cheese weapon builds.
- Badges added in bulk to 28 weapons across every category.

## v2.5.0 — July 8, 2026
- Behind-the-scenes speed and stability improvements. Nothing visually different.

## v2.4.0 — July 8, 2026
- Badge system got smarter — categories aren't stuck at "Top 3" anymore, some can go up to Top 5+.
- Editing a weapon's badges now updates ALL builds of that weapon, not just one.
- Search got more forgiving — typos and missing spaces (like "dlq" for "DL Q33") now still find the right weapon.

## v2.3.1 — July 7, 2026
- Wrote up the previous update's design decisions for the record. No user-facing change.

## v2.3.0 — July 7, 2026
- Big redesign of the weapon loadout card: weapon name front and center, new badges shown under it, a new "Copy Attachments" button, and cleaner section headings.

## v2.2.1 — July 7, 2026
- Weapon categories (AR, SMG, Sniper, etc.) each got their own accent color.
- Groundwork laid for a future `/secondaries` command.

## v2.2.0 — July 7, 2026
- Fixed a couple of real crashes that could take the bot offline.
- Fixed "Share Publicly" not working in some servers.
- General visual cleanup across several commands.

## v2.1.0 — July 7, 2026
- Fixed the bot not showing up at all when DMed directly or added as a personal app — it now works everywhere it's supposed to.

## v2.0.0 — July 6, 2026
- Complete visual overhaul of the entire bot using Discord's newest UI system.
- Weapon loadouts moved to a proper database instead of a spreadsheet.
- This is the point Harkirat started building the bot together with Claude.

---
### Earlier history (solo-built)

## v1.7.0 — July 4, 2026
- Added the `/timestamp` command for converting dates/times across timezones.

## v1.6.0–v1.6.1 — May 17, 2026
- Fixed the bot going to sleep on its free hosting plan.

## v1.5.0 — April 8, 2026
- Added screenshots for weapon loadouts.

## v1.4.0 — April 8, 2026
- Big bug-fix pass, plus fuzzy search, inline fields, and a green Copy button. The point the bot felt like a real, usable release.

## v1.3.0 — April 8, 2026
- Built out the original embed-design system the bot used before Components V2 existed.

## v1.2.0–v1.2.1 — April 8, 2026
- Added autocomplete, fuzzy search, and per-category weapon commands, plus follow-up bug fixes.

## v1.1.0 — April 8, 2026
- Added most of the weapon loadout data, stored in a spreadsheet.

## v1.0.0 — April 8, 2026
- Original bot launch: just one weapon (LOCUS), to prove the bot worked at all.
