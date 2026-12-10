// Sales and offers tied to one draw (bot-tweaks, 2026-12-10 02:05 EST; Harkirat 2026-12-10 00:48 EST: "sales also need to be timed and sometimes they only apply for a specific draw").
// A sale or offer row already has its own dates. It is tied to a draw when /manage's Section box says so ("sale: Cold Claws Series Armory", stored as `forDraw`), else when its title holds a draw's full name. /calendar puts the sale badge beside that draw while the sale runs, and names the draw on the sale's own line.

// The Section box, read: "sale" / "offer" mark the row, and anything after a colon names the draw it is for.
function readSectionBox(text) {
    const raw = String(text || '');
    const isSale = /^\s*sale/i.test(raw);
    const isOffer = !isSale && /^\s*offer/i.test(raw);
    const m = (isSale || isOffer) ? /^\s*(?:sale|offer)s?\s*[:\-–—]\s*(.+)$/i.exec(raw) : null;
    return { isSale, isOffer, forDraw: m ? m[1].trim() : '' };
}

// What the Section box shows for a stored row, so opening and saving it untouched keeps the draw.
function sectionBoxValue(row) {
    const word = row?.isSale ? 'sale' : row?.isOffer ? 'offer' : null;
    if (!word) return row?.category || 'event';
    return row.forDraw ? `${word}: ${row.forDraw}` : word;
}

// The draw a sale or offer row is for, or '' when it is for everything.
function saleDrawTitle(row, seasonalDoc) {
    if (!row || !(row.isSale || row.isOffer)) return '';
    if (row.forDraw) return row.forDraw;
    const title = String(row.title || '').toLowerCase();
    const draw = [...(seasonalDoc?.newDraws || []), ...(seasonalDoc?.returningDraws || [])].find(d => d.title && title.includes(String(d.title).toLowerCase()));
    return draw ? draw.title : '';
}

module.exports = { readSectionBox, sectionBoxValue, saleDrawTitle };
