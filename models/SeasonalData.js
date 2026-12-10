const mongoose = require('mongoose');

const SeasonalDataSchema = new mongoose.Schema({
    docType: { type: String, default: 'global', unique: true },

    // NOTE (added during review): these four titles are set by the "Initialize New Season" and "Edit Season Titles" admin modals (handlers/manage/season.js's modal_wipe_season and modal_season_titles_deadlines handlers), and read as fallback display text in seasonend.js and draws.js — but were missing from the schema, so .save() was silently discarding them every time (Mongoose only persists declared paths).
    currentSeasonTitle: { type: String, default: '' },
    // The season's own emoji (2026-10-19 09:30 EDT), typed in front of the title in /manage and split off by core/ops/season.js so the title stays plain. Blank falls back to emojiMap's season{N} (utils/seasonEmoji.js).
    currentSeasonEmoji: { type: String, default: '' },
    bpTitle: { type: String, default: 'Battle Pass' },
    rankTitle: { type: String, default: 'Ranked Series' },
    dmzTitle: { type: String, default: 'DMZ Season' },

    // /seasonend dates
    bpEnd: { type: Date },
    rankEnd: { type: Date },
    dmzEnd: { type: Date },
    // Start dates (2026-10-21 10:17 EDT, Harkirat: a progress bar on all three seasons in /season end). Entered as a range on the same /manage line ("Battle Pass, Aug 6 - Nov 17"); no start, no bar.
    bpStart: { type: Date },
    rankStart: { type: Date },
    dmzStart: { type: Date },
    // Returning draws the owner was already DM'd about for a missing end date (utils/drawEndReminder.js, 2026-10-21 14:39 EDT), lowercased titles, trimmed to the current returningDraws on each write.
    drawEndReminders: { type: [String], default: [] },
    // TBD state (added 2026-07-31 14:00 EDT) -- typing the literal word "TBD" into a deadline field now sets this flag + nulls the Date, instead of silently corrupting the date (the L194 bug -- see adminParser.js's parseAdminDate). Distinct from "not set yet" (both fields default false/undefined): TBD means "known to be undecided," so seasonend.js shows "TBD" rather than "Date has not been set yet," and anything checking whether the season/an "All Season" calendar event has ended (calendar.js's isEventEnded) treats a TBD end as indefinitely running rather than comparing against a null date.
    bpEndTBD: { type: Boolean, default: false },
    rankEndTBD: { type: Boolean, default: false },
    dmzEndTBD: { type: Boolean, default: false },

    // /patchnotes
    patchNotes: [{
        title: { type: String }, // Now holds just the season # & name (e.g. "Season 6: Take Your Heart"),
        // not the full "Balance Changes for..." string — see patchnotes.js. Kept auto-synced to currentSeasonTitle for the current entry (see handlers/manage/season.js's modal_season_titles_deadlines) -- titleOverride below is what actually decides what's DISPLAYED. The season emoji carried onto the current entry beside its title, by the same sync that keeps `title` matching currentSeasonTitle (2026-10-19 09:30 EDT).
        emoji: { type: String, default: '' },
        titleOverride: { type: String, default: '' }, // Manual per-entry title override (2026-07-24,
        // /manage "Add New Season"/"Past Seasons" edit) -- lets Harkirat set a placeholder season title on a patch entry when the real season title isn't finalized yet (e.g. patch notes released before the new season's name is announced). Blank = no override, falls back to `title` above. Every display site must read `titleOverride || title`, never `title` alone -- see patchnotes.js's exported `displayTitle()`.
        description: { type: String, default: '' }, // Optional extra info; left blank shows nothing
        releaseDate: { type: Date },
        // The season's own dates, its Battle Pass start and end (2026-10-28, Harkirat: "The BP start/end is the season start/end"). Only the LIVE season's Battle Pass dates sit at the top of this document, so they are copied onto the outgoing season's entry when Promote to Live rotates it (core/ops/season.js), and /patch notes' dropdown reads them for a past season. Blank = the entry predates this, and the dropdown falls back to release date to next release date.
        seasonStart: { type: Date },
        seasonEnd: { type: Date },
        // Cloudinary URLs (2026-07-13) -- re-hosted from whatever external URL the admin typed, via utils/patchNotesCache.js, keyed by this subdocument's own `_id` (see that file for why: season-based retention, not the draws' 45-day age window -- an image stays cached as long as this entry is still one of the 5 most recent in patchNotes[], pruned once it rolls off /patch notes' own history dropdown regardless of age).
        images: [{ type: String }]
    }],

    // /draws
    newDraws: [{
        title: { type: String },
        date: { type: Date },
        thumbnailUrl: { type: String },
        priceType: { type: String, default: '' }, // The /draw prices type this draw is priced as (2026-10-18 11:06 EDT, utils/drawTypes.js): a quick-jump key, '' when not set
        items: [{
            tier: { type: String }, // Maps to L, M, LL, E shorthands
            name: { type: String }
        }]
    }],
    returningDraws: [{
        title: { type: String },
        date: { type: Date },
        thumbnailUrl: { type: String },
        priceType: { type: String, default: '' }, // The /draw prices type this draw is priced as (2026-10-18 11:06 EDT, utils/drawTypes.js): a quick-jump key, '' when not set
        items: [{
            tier: { type: String },
            name: { type: String }
        }]
    }],

    // /calendar
    calendar: [{
        title: { type: String },
        date: { type: Date }, // start date
        endDate: { type: Date }, // optional — null/absent when isOngoing is true
        isOngoing: { type: Boolean, default: false }, // true for "All Season" bulk entries
        // 3-section calendar redesign (2026-07-31 12:10 EDT) -- draw/event/playlist, set via the bulk parser's d•/p•/e• prefix (adminParser.js's parseBulkEvents) or the single add/edit modal. Defaults to 'event' so every pre-existing un-prefixed entry keeps rendering in the same section it always has. calendar.js also synthesizes 'draw' entries at RENDER time from newDraws/ returningDraws for anything with no explicit calendar row -- those are never saved here.
        category: { type: String, enum: ['draw', 'event', 'playlist'], default: 'event' },
        // Marks a live 2X CP event so /draw calculator can offer double-CP pricing without the user having to know an event is on. An explicit flag rather than matching the title text: a title pattern fails SILENTLY the first season the wording changes, and a silent miss here means quoting someone the wrong purchase. Set from /manage's Calendar Add/Edit modal.
        isDoubleCP: { type: Boolean, default: false },
        // A sale (season-auto-draft, 2026-12-06 19:58 EST; his pick of option B): an event row that wears the percent-seal sale emoji on /calendar and /today, as a Double CP row wears 2X CP.
        isSale: { type: Boolean, default: false },
        // An offer (2026-12-09 20:49 EST, Harkirat: "use the % badge for \"offers\" and the cp on fire emoji for \"sales\". so table tactic, the bundle, etc are \"offers\""): an event row that wears the % badge, where a sale (a discount event like 12 Days of Deals) wears the CP-on-fire emoji. At most one of the two.
        isOffer: { type: Boolean, default: false },
        // The draw a sale or offer is for, from /manage's Section box ("sale: <draw>"); empty = for everything (bot-tweaks, 2026-12-10 02:05 EST, utils/salesOffers.js).
        forDraw: { type: String, default: '' }
    }],

    // Per-page /calendar banners (added 2026-07-31 17:20 EDT, the notes file follow-up) -- ONE banner per page (Draws/Events/Playlists), independently settable via /manage's Calendar "Banners" action. Re-hosted through utils/calendarBannerCache.js (same Cloudinary caching philosophy as draw thumbnails/patch images). Blank/'' = show nothing for that page, not a placeholder.
    drawsBannerUrl: { type: String, default: '' },
    eventsBannerUrl: { type: String, default: '' },
    playlistsBannerUrl: { type: String, default: '' },

    // Next-season staging area (added 2026-07-30 22:24 EDT) -- lets the admin prep an entire upcoming season (title/deadlines/draws/calendar) WITHOUT it going live, then flip it live in one shot via /manage's "Promote to Live" action. Exists because this whole document is a single global doc (`docType: 'global'`) -- editing newDraws/calendar/bpEnd directly during the overlap window between "current season not over yet" and "new season announced" immediately overwrote what was still publicly live, and an "All Season" calendar event's displayed end always reads the LIVE bpEnd (see calendar.js), so a draft entry prepared before bpEnd was updated would show the OLD season's end date until promoted. Mirrors the shape of the live fields it stages, minus patchNotes (patch notes already has its own overlap-safe system -- "Add New Season" pushes a new entry without touching the current one).
    draft: {
        active: { type: Boolean, default: false }, // true once any draft field has been set
        currentSeasonTitle: { type: String, default: '' },
        currentSeasonEmoji: { type: String, default: '' }, // promoted with the title (2026-10-19 09:30 EDT)
        bpTitle: { type: String, default: 'Battle Pass' },
        rankTitle: { type: String, default: 'Ranked Series' },
        dmzTitle: { type: String, default: 'DMZ Season' },
        bpEnd: { type: Date },
        rankEnd: { type: Date },
        dmzEnd: { type: Date },
        bpStart: { type: Date }, // promoted with the end dates (2026-10-21 10:17 EDT)
        rankStart: { type: Date },
        dmzStart: { type: Date },
        bpEndTBD: { type: Boolean, default: false },
        // Auto-promote at the Battle Pass start (2026-11-08 12:09 EST, the Promote pop-up): utils/autoPromote.js promotes the draft once bpStart passes, as autoPromoteBy. Draft only; Promote clears the draft with it.
        autoPromote: { type: Boolean, default: false },
        autoPromoteBy: { type: String, default: '' },
        // The rows news triage added, by list group and title (season-auto-draft, 2026-12-06 19:35 EST), so one he removed is never drafted again (utils/newsTriage/draftMerge.js removedByHim). Draft only.
        newsWritten: { type: [new mongoose.Schema({ list: String, title: String }, { _id: false })], default: undefined },
        newsSeasonSet: { type: mongoose.Schema.Types.Mixed, default: undefined }, // the season fields news triage set itself, with each one's source rank and value, so a better source may replace them and one he changed is left alone (the fresh review R1, 2026-11-05 20:14 EST). Draft only: Promote to Live does not copy it.
        rankEndTBD: { type: Boolean, default: false },
        dmzEndTBD: { type: Boolean, default: false },
        newDraws: [{
            title: { type: String },
            date: { type: Date },
            thumbnailUrl: { type: String },
            priceType: { type: String, default: '' }, // The /draw prices type this draw is priced as (2026-10-18 11:06 EDT, utils/drawTypes.js): a quick-jump key, '' when not set
            items: [{ tier: { type: String }, name: { type: String } }],
            newsSource: { type: new mongoose.Schema({ channelId: String, messageId: String, rank: Number, dated: Boolean, carried: Boolean, noEnd: Boolean, sig: String }, { _id: false }), default: undefined }, // news triage's own rows (2026-11-04 23:59 EST, utils/newsTriage/draftMerge.js): which post wrote it, how good a source, and what it wrote, so a later post may update it and a row he edited is left alone. Draft only: Promote to Live copies into the live lists, whose schema has no such field, so it is dropped there.
        }],
        returningDraws: [{
            title: { type: String },
            date: { type: Date },
            thumbnailUrl: { type: String },
            priceType: { type: String, default: '' }, // The /draw prices type this draw is priced as (2026-10-18 11:06 EDT, utils/drawTypes.js): a quick-jump key, '' when not set
            items: [{ tier: { type: String }, name: { type: String } }],
            newsSource: { type: new mongoose.Schema({ channelId: String, messageId: String, rank: Number, dated: Boolean, carried: Boolean, noEnd: Boolean, sig: String }, { _id: false }), default: undefined }, // news triage's own rows (2026-11-04 23:59 EST, utils/newsTriage/draftMerge.js): which post wrote it, how good a source, and what it wrote, so a later post may update it and a row he edited is left alone. Draft only: Promote to Live copies into the live lists, whose schema has no such field, so it is dropped there.
        }],
        calendar: [{
            title: { type: String },
            date: { type: Date },
            endDate: { type: Date },
            isOngoing: { type: Boolean, default: false },
            category: { type: String, enum: ['draw', 'event', 'playlist'], default: 'event' },
            // Was missing (v3-pre-release review, finding #2): draft.calendar is a hand-copied duplicate of the LIVE calendar sub-schema above, and never received this field when it was added -- Mongoose silently dropped it, so Promote to Live flattened every staged 2X CP event and /draw calculator quoted normal pricing during a live double-CP window. Keep this in sync with the live calendar sub-schema by hand until the two are extracted into one shared sub-schema (filed as follow-up cleanup).
            isDoubleCP: { type: Boolean, default: false },
            isSale: { type: Boolean, default: false }, // see the live calendar's isSale (2026-12-06 19:58 EST)
            isOffer: { type: Boolean, default: false }, // see the live calendar's isOffer
            forDraw: { type: String, default: '' }, // see the live calendar's forDraw
            newsSource: { type: new mongoose.Schema({ channelId: String, messageId: String, rank: Number, dated: Boolean, carried: Boolean, noEnd: Boolean, sig: String }, { _id: false }), default: undefined }, // news triage's own rows (2026-11-04 23:59 EST, utils/newsTriage/draftMerge.js): which post wrote it, how good a source, and what it wrote, so a later post may update it and a row he edited is left alone. Draft only: Promote to Live copies into the live lists, whose schema has no such field, so it is dropped there.
        }],
        drawsBannerUrl: { type: String, default: '' },
        eventsBannerUrl: { type: String, default: '' },
        playlistsBannerUrl: { type: String, default: '' }
    }
});

module.exports = mongoose.model('SeasonalData', SeasonalDataSchema);