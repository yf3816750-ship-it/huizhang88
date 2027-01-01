// 迅雷字幕 (Xunlei) subtitle source for Yingxia. No account or key needed.
// API: GET https://api-shoulei-ssl.xunlei.com/oracle/subtitle?name=<file name>
const api = 'https://api-shoulei-ssl.xunlei.com/oracle/subtitle';

function language(item) {
    const text = (item.languages || []).join(' ') + ' ' + (item.simple_name || '') + ' ' + (item.name || '');
    if (/简体|简中|CHS|双语/.test(text)) return 'zh-Hans';
    if (/繁体|繁中|CHT/.test(text)) return 'zh-Hant';
    if (/英语|英文|ENG/i.test(text)) return 'en';
    if (/日语|日文/.test(text)) return 'ja';
    if (/韩语|韩文/.test(text)) return 'ko';
    return '';
}

function format(item) {
    const ext = String(item.ext || '').toLowerCase();
    if (ext === 'ass' || ext === 'ssa') return 'ass';
    if (ext === 'srt') return 'srt';
    if (ext === 'vtt') return 'vtt';
    return undefined;
}

function episodeOf(name) {
    const text = String(name || '');
    const match = text.match(/[Ss](\d{1,2})[ ._-]?[Ee](\d{1,4})/) || text.match(/第\s*(\d{1,4})\s*[集话話回]/);
    if (!match) return {};
    return match.length > 2 && match[2]
        ? { season: Number(match[1]), episode: Number(match[2]) }
        : { episode: Number(match[1]) };
}

const subtitleSource = {
    manifest: {
        schema: 1, id: 'xunlei', name: '迅雷字幕', version: '1', minimumHost: 1,
        domains: ['xunlei.com', 'geilijiasu.com'],
        languages: ['zh-Hans', 'zh-Hant', 'en'],
    },

    async search(hint, context) {
        const name = hint.fileName || hint.title || '';
        if (!name) return [];
        const response = await $http.get(api, { query: { name } });
        if (!response.ok) throw SubtitleError.from(response, '迅雷字幕搜索');
        const answer = response.json();
        const items = Array.isArray(answer.data) ? answer.data : [];
        return items
            .filter(item => item.url && format(item))
            .sort((a, b) => (b.score || 0) - (a.score || 0))
            .slice(0, 30)
            .map(item => ({
                id: String(item.gcid || item.cid || item.url),
                title: item.simple_name || item.name || '',
                language: language(item),
                format: format(item),
                ...episodeOf(item.name),
                url: item.url,
                token: JSON.stringify({ url: item.url, name: item.name || '', format: format(item) }),
            }));
    },

    async resolve(candidate, context) {
        const saved = candidate.token ? JSON.parse(candidate.token) : null;
        const url = saved?.url || candidate.url;
        if (!url) throw new SubtitleError('downloadFailed', '迅雷字幕没有下载地址');
        return { url, name: saved?.name || candidate.title || '', format: saved?.format || candidate.format };
    },
};
