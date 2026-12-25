"use strict";
var __extension = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/fr/aralosbd/index.ts
  var index_exports = {};
  __export(index_exports, {
    default: () => index_default
  });

  // sdk/helpers.ts
  async function send(request) {
    const response = await Honya.request(request);
    if (response.status < 200 || response.status > 299) {
      throw new Error(`HTTP ${response.status} for ${response.url}`);
    }
    return response;
  }
  async function fetchText(request) {
    return (await send(request)).body;
  }
  async function fetchJSON(request) {
    return JSON.parse(await fetchText(request));
  }
  function queryParams(url) {
    const query = /\?([^#]*)/.exec(url)?.[1] ?? "";
    return query.split("&").filter(Boolean).map((pair) => {
      const [name, value = ""] = pair.split("=");
      const decode = (text) => {
        try {
          return decodeURIComponent(text.replace(/\+/g, " "));
        } catch {
          return text;
        }
      };
      return [decode(name), decode(value)];
    });
  }
  function queryParam(url, name) {
    return queryParams(url).find(([key]) => key === name)?.[1];
  }
  var namedEntities = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    hearts: "♥",
    hellip: "…",
    mdash: "—",
    ndash: "–",
    lsquo: "‘",
    rsquo: "’",
    ldquo: "“",
    rdquo: "”"
  };
  function unescapeEntities(text) {
    return text.replace(/&(?:#(\d+)|#x([\da-f]+)|([a-z][a-z\d]*));/gi, (entity, decimal, hex, name) => {
      if (name) return namedEntities[name] ?? (Honya.parseHTML(entity).text() || entity);
      const code = decimal ? Number(decimal) : parseInt(hex, 16);
      return code > 0 && code <= 1114111 ? String.fromCodePoint(code) : entity;
    });
  }

  // sdk/dates.ts
  var relativeWords = [
    [words("year", "año", "ano", "năm", "yıl", "سنة", "سنوات"), 31536e6],
    [words("month", "mes", "tháng", "ay", "شهر", "أشهر", "شهور"), 2592e6],
    [words("week", "semana", "tuần", "hafta", "أسبوع", "أسابيع"), 6048e5],
    [words("day", "día", "dia", "jour", "hari", "gün", "ngày", "giorni", "أيام", "天"), 864e5],
    [words("hour", "hora", "heure", "jam", "saat", "giờ", "ore", "ساعة", "ساعات", "小时"), 36e5],
    [words("minute", "minuto", "min", "menit", "dakika", "phút", "دقيقة", "دقائق"), 6e4],
    [words("second", "segundo", "sec", "detik", "saniye", "giây", "ثانية", "ثوان"), 1e3]
  ];
  function words(...list) {
    return new RegExp(`(?<!\\p{L})(?:${list.map(escape).join("|")})`, "u");
  }
  function escape(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // sdk/crypto.ts
  var md5Constants = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0);
  var sbox = new Uint8Array(256);
  var inverseSbox = new Uint8Array(256);
  {
    let p = 1, q = 1;
    const rotate = (x, n) => (x << n | x >> 8 - n) & 255;
    do {
      p = p ^ p << 1 & 255 ^ (p & 128 ? 27 : 0);
      q ^= q << 1;
      q ^= q << 2;
      q ^= q << 4;
      q &= 255;
      if (q & 128) q ^= 9;
      sbox[p] = q ^ rotate(q, 1) ^ rotate(q, 2) ^ rotate(q, 3) ^ rotate(q, 4) ^ 99;
    } while (p !== 1);
    sbox[0] = 99;
    for (let i = 0; i < 256; i++) inverseSbox[sbox[i]] = i;
  }

  // src/fr/aralosbd/index.ts
  var baseUrl = "https://aralosbd.fr";
  var linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  var boldRegex = /\*+\s*([^*]*)\s*\*+/g;
  var italicRegex = /_+\s*([^_]*)\s*_+/g;
  var iconRegex = /:+[a-zA-Z]+:/g;
  function cleanString(string) {
    return unescapeEntities(string).split("---")[0].replace(linkRegex, (_match, _label, url) => url).replace(boldRegex, (_match, text) => text).replace(italicRegex, (_match, text) => text).replace(iconRegex, "").trim();
  }
  function lastSundayUtc(year, month) {
    const lastDay = new Date(Date.UTC(year, month + 1, 0));
    return Date.UTC(year, month, lastDay.getUTCDate() - lastDay.getUTCDay(), 1);
  }
  function parseChapterDate(text) {
    const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(text ?? "");
    if (!match) return void 0;
    const [year, month, day, hour, minute, second] = match.slice(1).map(Number);
    if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59 || second > 59) {
      return void 0;
    }
    const local = Date.UTC(year, month - 1, day, hour, minute, second);
    const dstStart = lastSundayUtc(year, 2);
    const dstEnd = lastSundayUtc(year, 9);
    const asCest = local - 2 * 36e5;
    const asCet = local - 36e5;
    if (asCest >= dstStart && asCest < dstEnd) return asCest;
    return asCet;
  }
  function idFromUrl(url) {
    const id = queryParam(url, "id");
    if (!id) throw new Error(`URL AralosBD sans identifiant : ${url}`);
    return id;
  }
  async function searchMangas(url, page) {
    const searchResult = await fetchJSON(url);
    return {
      mangas: searchResult.mangas.map((manga) => ({
        url: `${baseUrl}/manga/display?id=${manga.id}`,
        title: manga.title,
        thumbnailUrl: `${baseUrl}/${manga.icon}`
      })),
      hasNextPage: page < searchResult.page_count
    };
  }
  var source = {
    info: {
      // md5("aralosbd/fr/1"), as Mihon computes it (no id or versionId override).
      id: "7086384324753337104",
      name: "AralosBD",
      lang: "fr",
      version: "1.0.0",
      baseUrl,
      supportsLatest: true,
      // contentWarning = SAFE in build.gradle.kts.
      nsfw: false
    },
    // Sorted by total views (title + chapters)
    async getPopularManga(page) {
      return searchMangas(`${baseUrl}/manga/search?s=sort:allviews;limit:24;-id:3;page:${page - 1};order:desc`, page);
    },
    // A new title will always have a greater ID, so we can sort by ID. Using year would not
    // be accurate because it's the release year. Last updated is not yet in the API.
    async getLatestUpdates(page) {
      return searchMangas(`${baseUrl}/manga/search?s=sort:id;limit:24;-id:3;page:${page - 1};order:desc`, page);
    },
    async searchManga(page, query) {
      return searchMangas(
        `${baseUrl}/manga/search?s=page:${page - 1};sort:id;order:desc;text:${encodeURIComponent(query)}`,
        page
      );
    },
    // Manga.url already holds the absolute URL, as the Kotlin stores it.
    getMangaUrl(manga) {
      return manga.url;
    },
    async getMangaDetails(manga) {
      const id = idFromUrl(manga.url);
      const dto = await fetchJSON(`${baseUrl}/manga/api?get=manga&id=${id}`);
      return {
        title: dto.main_title,
        author: dto.authors?.map((author) => author.name).join(", "),
        description: cleanString(`${dto.description}

${dto.fulldescription ?? ""}`),
        genres: dto.tags?.map((tag) => tag.tag) ?? [],
        thumbnailUrl: `${baseUrl}/${dto.icon}`
      };
    },
    async getChapterList(manga) {
      const id = idFromUrl(manga.url);
      const chapters = await fetchJSON(`${baseUrl}/manga/api?get=chapters&manga=${id}`);
      return chapters.filter((chapter) => chapter.chapter_released === 1).map((chapter) => ({
        url: `${baseUrl}/manga/chapter?id=${chapter.chapter_id}`,
        name: `${chapter.chapter_number} - ${chapter.chapter_title}`,
        dateUpload: parseChapterDate(chapter.chapter_release_time),
        // chapter_number is a string and it can be 2.5.1 for example, so no
        // chapterNumber: the app reads what it can from the name, as Mihon does.
        scanlator: chapter.chapter_translator ?? void 0
      }));
    },
    async getPageList(chapter) {
      const id = idFromUrl(chapter.url);
      const pages = await fetchJSON(`${baseUrl}/manga/api?get=pages&chapter=${id}`);
      return pages.links.map((link) => ({ url: `${baseUrl}/${link}` }));
    }
  };
  var index_default = source;
  return __toCommonJS(index_exports);
})();
globalThis.source = __extension.default;
