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

  // src/fr/sushiscan/index.ts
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
  async function fetchHTML(request) {
    const response = await send(request);
    return Honya.parseHTML(response.body, response.url);
  }
  function relativeUrl(url) {
    const match = /^[a-z][a-z\d+.-]*:\/\/[^/?#]*(.*)$/i.exec(url);
    const path = match ? match[1] || "/" : url;
    try {
      return decodeURI(path);
    } catch {
      return path;
    }
  }
  function queryString(params) {
    return params.map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(String(value))}`).join("&");
  }
  var base64Alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function base64Decode(text) {
    const clean2 = text.replace(/[\s=]/g, "").replace(/-/g, "+").replace(/_/g, "/");
    const bytes = new Uint8Array(Math.floor(clean2.length * 3 / 4));
    let buffer = 0, bits = 0, length = 0;
    for (const char of clean2) {
      const value = base64Alphabet.indexOf(char);
      if (value < 0) throw new Error(`not base64: ${char}`);
      buffer = buffer << 6 | value;
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        bytes[length++] = buffer >> bits & 255;
      }
    }
    return bytes.subarray(0, length);
  }
  function utf8Decode(bytes) {
    let text = "";
    for (let i = 0; i < bytes.length; ) {
      const byte = bytes[i++];
      let code;
      if (byte < 128) code = byte;
      else if (byte < 224) code = (byte & 31) << 6 | bytes[i++] & 63;
      else if (byte < 240) code = (byte & 15) << 12 | (bytes[i++] & 63) << 6 | bytes[i++] & 63;
      else code = (byte & 7) << 18 | (bytes[i++] & 63) << 12 | (bytes[i++] & 63) << 6 | bytes[i++] & 63;
      text += String.fromCodePoint(code);
    }
    return text;
  }
  function imgAttr(element) {
    if (element.hasAttr("data-cfsrc")) return element.absUrl("data-cfsrc");
    if (element.hasAttr("data-src")) return element.absUrl("data-src");
    if (element.hasAttr("data-lazy-src")) return element.absUrl("data-lazy-src");
    if (element.hasAttr("srcset")) {
      const first = element.attr("srcset").trim().split(/\s+/)[0].replace(/,$/, "");
      if (/^https?:\/\//i.test(first)) return first;
      return element.absUrl("srcset").split(/%20|\s/)[0].replace(/,$/, "");
    }
    return element.absUrl("src");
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

  // src/themes/mangathemesia.ts
  var selector = (template, contains) => contains.map((word) => template.replaceAll("%s", word)).join(", ");
  var defaultAuthorSelector = selector(
    ".infotable tr:contains(%s) td:last-child, .tsinfo .imptdt:contains(%s) i, .fmed b:contains(%s)+span, span:contains(%s)",
    ["Author", "Auteur", "autor", "Mangaka"]
  );
  var defaultArtistSelector = selector(
    ".infotable tr:contains(%s) td:last-child, .tsinfo .imptdt:contains(%s) i, .fmed b:contains(%s)+span, span:contains(%s)",
    ["artist", "Artiste", "Artista"]
  );
  var defaultStatusSelector = selector(
    ".infotable tr:contains(%s) td:last-child, .tsinfo .imptdt:contains(%s) i, .fmed b:contains(%s)+span span:contains(%s)",
    ["status", "Statut", "Estado"]
  );
  var frenchMonths = {
    janvier: 0,
    février: 1,
    fevrier: 1,
    mars: 2,
    avril: 3,
    mai: 4,
    juin: 5,
    juillet: 6,
    août: 7,
    aout: 7,
    septembre: 8,
    octobre: 9,
    novembre: 10,
    décembre: 11,
    decembre: 11
  };
  var englishMonths = {
    january: 0,
    february: 1,
    march: 2,
    april: 3,
    may: 4,
    june: 5,
    july: 6,
    august: 7,
    september: 8,
    october: 9,
    november: 10,
    december: 11
  };
  function parseChapterDate(text, french) {
    if (!text) return void 0;
    const trimmed = text.trim();
    let match = /(\d{1,2})\s+([A-Za-zÀ-ÿ]+)\s+(\d{4})/.exec(trimmed);
    if (match) {
      const month = (french ? frenchMonths : englishMonths)[match[2].toLowerCase()] ?? englishMonths[match[2].toLowerCase()] ?? frenchMonths[match[2].toLowerCase()];
      if (month !== void 0) return Date.UTC(Number(match[3]), month, Number(match[1]));
    }
    match = /([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})/.exec(trimmed);
    if (match) {
      const month = englishMonths[match[1].toLowerCase()];
      if (month !== void 0) return Date.UTC(Number(match[3]), month, Number(match[2]));
    }
    const parsed = Date.parse(trimmed);
    return Number.isNaN(parsed) ? void 0 : parsed;
  }
  function parseStatus(text) {
    if (!text) return "unknown";
    const value = text.toLowerCase();
    if (["ongoing", "on going", "en cours", "en cours de publication", "publishing", "updating"].some((s) => value.includes(s))) return "ongoing";
    if (["completed", "complété", "fini", "achevé", "terminé", "finished", "one-shot"].some((s) => value.includes(s))) return "completed";
    if (["canceled", "cancelled", "discontinued"].some((s) => value.includes(s))) return "cancelled";
    if (["hiatus", "on hold", "en pause", "en attente"].some((s) => value.includes(s))) return "onHiatus";
    return "unknown";
  }
  var clean = (text) => {
    const value = text?.trim();
    return !value || value === "-" || value.toLowerCase() === "n/a" || value === "Unknown" ? void 0 : value;
  };
  function mangaThemesiaSource(options) {
    const { baseUrl: baseUrl2 } = options;
    const directory = options.mangaUrlDirectory ?? "/manga";
    const authorSelector = options.seriesAuthorSelector ?? defaultAuthorSelector;
    const artistSelector = options.seriesArtistSelector ?? defaultArtistSelector;
    const statusSelector = options.seriesStatusSelector ?? defaultStatusSelector;
    function searchParse(document) {
      const mangas = document.select(".utao .uta .imgu, .listupd .bs .bsx, .listo .bs .bsx").map((element) => {
        const anchor = element.selectFirst("a");
        const img = element.selectFirst("img");
        return {
          url: relativeUrl(anchor.absUrl("href")),
          title: anchor.attr("title") || anchor.text(),
          thumbnailUrl: img ? imgAttr(img) : void 0
        };
      }).filter((manga) => manga.title !== "");
      return {
        mangas,
        hasNextPage: document.selectFirst("div.pagination .next, div.hpage .r") !== null
      };
    }
    function defaultSearchUrl(page, query, order) {
      const params = [];
      if (query) params.push(["title", query]);
      params.push(["page", String(page)]);
      if (order) params.push(["order", order]);
      return `${baseUrl2}${directory}/?${queryString(params)}`;
    }
    async function detailsDocument(manga) {
      return fetchHTML(baseUrl2 + manga.url);
    }
    const source = {
      info: {
        id: options.id,
        name: options.name,
        lang: options.lang,
        version: options.version ?? "1.0.0",
        baseUrl: baseUrl2,
        supportsLatest: true,
        nsfw: options.nsfw,
        rateLimits: options.rateLimits
      },
      async getPopularManga(page) {
        const url = options.popularUrl?.(page) ?? defaultSearchUrl(page, "", "popular");
        return searchParse(await fetchHTML(url));
      },
      async getLatestUpdates(page) {
        const url = options.latestUrl?.(page) ?? defaultSearchUrl(page, "", "update");
        return searchParse(await fetchHTML(url));
      },
      async searchManga(page, query, filters) {
        let order;
        for (const filter of filters) {
          if (filter.type === "select" && filter.id === "order") {
            order = filter.options[filter.selected]?.value || void 0;
          }
        }
        if (options.searchUrl && !order) {
          return searchParse(await fetchHTML(options.searchUrl(page, query)));
        }
        return searchParse(await fetchHTML(defaultSearchUrl(page, query, order)));
      },
      getFilterList() {
        return [
          {
            type: "select",
            id: "order",
            name: "Trier par",
            options: [
              { label: "Par défaut", value: "" },
              { label: "A-Z", value: "title" },
              { label: "Z-A", value: "titlereverse" },
              { label: "Dernière mise à jour", value: "update" },
              { label: "Dernier ajout", value: "latest" },
              { label: "Populaire", value: "popular" }
            ],
            selected: 0,
            listings: { popular: "popular", latest: "update" }
          }
        ];
      },
      async getMangaDetails(manga) {
        const document = await detailsDocument(manga);
        const details = document.selectFirst("div.bigcontent, div.animefull, div.main-info, div.postbody");
        if (!details) return { title: manga.title };
        const genres = details.select("div.gnr a, .mgen a, .seriestugenre a").map((a) => a.text().trim()).filter(Boolean);
        const thumb = details.selectFirst(".infomanga > div[itemprop=image] img, .thumb img");
        return {
          title: details.selectFirst(".entry-title, .ts-breadcrumb li:last-child span")?.text() ?? manga.title,
          author: clean(details.selectFirst(authorSelector)?.ownText()),
          artist: clean(details.selectFirst(artistSelector)?.ownText()),
          description: clean(details.selectFirst(".desc, .entry-content[itemprop=description]")?.text()),
          genres: genres.length ? genres : void 0,
          status: parseStatus(details.selectFirst(statusSelector)?.text()),
          thumbnailUrl: thumb ? imgAttr(thumb) : manga.thumbnailUrl
        };
      },
      async getChapterList(manga) {
        const document = await detailsDocument(manga);
        return document.select("div.bxcl li, div.cl li, #chapterlist li, ul li:has(div.chbox):has(div.eph-num)").map((element) => {
          const anchor = element.selectFirst("a");
          const name = element.selectFirst(".lch a, .chapternum")?.text() || anchor.text();
          return {
            url: relativeUrl(anchor.absUrl("href")),
            name: name.trim(),
            dateUpload: parseChapterDate(
              element.selectFirst(".chapterdate")?.text(),
              options.frenchDates ?? false
            )
          };
        }).filter((chapter) => chapter.url !== "" && chapter.name !== "");
      },
      async getPageList(chapter) {
        const document = await fetchHTML(baseUrl2 + chapter.url);
        const pages = document.select("div#readerarea img").map((img) => imgAttr(img)).filter((url) => url !== "").map((url) => ({ url }));
        if (pages.length) return pages;
        const script = document.selectFirst("script[src^=data:text/javascript;base64,dHNfcmVhZGVyLnJ1bih7]");
        const encoded = script?.attr("src").split("base64,")[1];
        const text = encoded ? utf8Decode(base64Decode(encoded)) : document.html();
        const match = /["']?(?:images|imageUrls)["']?\s*[:=]\s*(\[.*?\])/.exec(text);
        if (!match) return [];
        try {
          const urls = JSON.parse(match[1]);
          return urls.map((url) => ({ url: url.startsWith("/") ? baseUrl2 + url : url }));
        } catch {
          return [];
        }
      }
    };
    return source;
  }

  // src/fr/sushiscan/index.ts
  var baseUrl = "https://sushiscan.net";
  var index_default = mangaThemesiaSource({
    id: "6516188872647980679",
    name: "Sushi-Scan",
    lang: "fr",
    baseUrl,
    nsfw: true,
    rateLimits: [{ host: "sushiscan.net", permits: 2, periodMs: 1e3 }],
    mangaUrlDirectory: "/catalogue",
    frenchDates: true,
    seriesAuthorSelector: ".infotable tr:contains(Auteur) td:last-child",
    seriesStatusSelector: ".infotable tr:contains(Statut) td:last-child",
    popularUrl: (page) => `${baseUrl}/catalogue/?page=${page}&order=popular`,
    latestUrl: (page) => `${baseUrl}/catalogue/?page=${page}&order=update`,
    searchUrl: (page, query) => `${baseUrl}/page/${page}/?s=${encodeURIComponent(query)}`
  });
  return __toCommonJS(index_exports);
})();
globalThis.source = __extension.default;
