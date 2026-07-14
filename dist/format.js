/**
 * Discogs response formatters.
 * Converts API responses into readable text for LLM consumption.
 */
/** Format search results as readable text. */
export function formatSearchResults(data) {
    if (data.results.length === 0)
        return 'No results found.';
    const lines = data.results.map((r, i) => {
        const parts = [`${i + 1}. **${r.title}**`];
        if (r.year)
            parts.push(`(${r.year})`);
        if (r.country)
            parts.push(`[${r.country}]`);
        if (r.format?.length)
            parts.push(`— ${r.format.join(', ')}`);
        if (r.label?.length)
            parts.push(`| ${r.label[0]}`);
        parts.push(`| ID: ${r.id}`);
        if (r.cover_image)
            parts.push(`\n   Cover: ${r.cover_image}`);
        else if (r.thumb)
            parts.push(`\n   Thumb: ${r.thumb}`);
        return parts.join(' ');
    });
    const { pagination: p } = data;
    lines.push(`\nPage ${p.page}/${p.pages} (${p.items} total results)`);
    return lines.join('\n');
}
/** Format release details as readable text. */
export function formatRelease(r) {
    const lines = [];
    const artists = r.artists.map(a => a.name).join(', ');
    lines.push(`**${artists} — ${r.title}** (${r.year})`);
    const cover = r.images?.find(img => img.type === 'primary') || r.images?.[0];
    if (cover)
        lines.push(`Cover: ${cover.uri}`);
    lines.push(`Country: ${r.country}`);
    lines.push(`Genres: ${r.genres.join(', ')}`);
    if (r.styles.length)
        lines.push(`Styles: ${r.styles.join(', ')}`);
    if (r.labels.length) {
        lines.push(`Labels: ${r.labels.map(l => `${l.name} (${l.catno})`).join(', ')}`);
    }
    if (r.formats.length) {
        lines.push(`Format: ${r.formats.map(f => `${f.qty}x ${f.name}${f.descriptions?.length ? ` (${f.descriptions.join(', ')})` : ''}`).join(', ')}`);
    }
    if (r.tracklist.length) {
        lines.push('\nTracklist:');
        for (const t of r.tracklist) {
            lines.push(`  ${t.position}. ${t.title}${t.duration ? ` (${t.duration})` : ''}`);
        }
    }
    if (r.community) {
        const c = r.community;
        lines.push(`\nCommunity: ${c.have} have, ${c.want} want | Rating: ${c.rating.average.toFixed(1)}/5 (${c.rating.count} votes)`);
    }
    if (r.lowest_price) {
        lines.push(`Lowest price: €${r.lowest_price} (${r.num_for_sale} for sale)`);
    }
    lines.push(`\nDiscogs ID: ${r.id}`);
    return lines.join('\n');
}
/** Format collection items as readable text. */
export function formatCollection(data) {
    if (data.releases.length === 0)
        return 'Collection is empty.';
    const lines = data.releases.map((item, i) => {
        const r = item.basic_information;
        const artists = r.artists.map(a => a.name).join(', ');
        const format = r.formats.map(f => f.name).join(', ');
        const added = item.date_added.slice(0, 10);
        const line = `${i + 1}. **${artists} — ${r.title}** (${r.year}) [${format}] — added ${added}`;
        return r.thumb ? `${line}\n   Thumb: ${r.thumb}` : line;
    });
    const { pagination: p } = data;
    lines.push(`\nPage ${p.page}/${p.pages} (${p.items} items total)`);
    return lines.join('\n');
}
/** Format wantlist items as a markdown table. Notes column appears only when present. */
export function formatWantlist(data) {
    if (data.wants.length === 0)
        return 'Wantlist is empty.';
    const esc = (s) => s.replaceAll('|', '\\|');
    const hasNotes = data.wants.some(item => item.notes);
    const header = ['#', 'Artist', 'Release', 'Year', 'Format', 'Added'];
    if (hasNotes)
        header.push('Notes');
    const lines = [
        `| ${header.join(' | ')} |`,
        `| ${header.map(() => '---').join(' | ')} |`,
    ];
    data.wants.forEach((item, i) => {
        const r = item.basic_information;
        const row = [
            String(i + 1),
            esc(r.artists.map(a => a.name).join(', ')),
            esc(r.title),
            String(r.year),
            esc(r.formats.map(f => f.name).join(', ')),
            item.date_added.slice(0, 10),
        ];
        if (hasNotes)
            row.push(item.notes ? esc(item.notes) : '');
        lines.push(`| ${row.join(' | ')} |`);
    });
    const { pagination: p } = data;
    lines.push(`\nPage ${p.page}/${p.pages} (${p.items} items total)`);
    return lines.join('\n');
}
//# sourceMappingURL=format.js.map