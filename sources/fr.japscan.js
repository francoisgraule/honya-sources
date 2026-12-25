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

  // src/fr/japscan/index.ts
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
  function formBody(fields) {
    return { body: queryString(fields), headers: { "Content-Type": "application/x-www-form-urlencoded" } };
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

  // src/fr/japscan/index.ts
  var baseUrl = "https://www.japscan.foo";
  var chapterPathTypes = /* @__PURE__ */ new Set(["manga", "manhua", "manhwa", "bd", "comic"]);
  var captchaRegex = /window\.__captcha\s*=\s*\{\s*needed\s*:\s*true\s*,?/;
  var chapterNumRegex = /chapitre\s+([\d.]+)/i;
  function parseMangaList(document) {
    const mangas = document.select(".mangas-list .manga-block").flatMap((element) => {
      const anchor = element.selectFirst("a");
      if (!anchor || !anchor.attr("href")) return [];
      return [{
        url: relativeUrl(anchor.absUrl("href")),
        title: anchor.text(),
        thumbnailUrl: anchor.selectFirst("img")?.absUrl("data-src") || void 0
      }];
    });
    return {
      mangas,
      hasNextPage: document.selectFirst(".pagination > li:last-child:not(.disabled)") !== null
    };
  }
  function parseMangaDetails(document) {
    const info = document.selectFirst("#main .card-body");
    if (!info) throw new Error("Page Japscan illisible : bloc d'informations introuvable");
    const details = {
      thumbnailUrl: info.selectFirst("img")?.absUrl("src") || void 0
    };
    for (const el of info.select(".row, .d-flex").flatMap((row) => row.select("p"))) {
      const label = el.select("span").map((span) => span.text()).join("");
      const value = el.text().slice(label.length).trim();
      if (label === "Auteur(s):") details.author = value;
      else if (label === "Artiste(s):") details.artist = value;
      else if (label === "Genre(s):") {
        details.genres = value.split(",").map((genre) => genre.trim()).filter(Boolean);
      } else if (label === "Statut:") {
        const status = value.toLowerCase();
        details.status = status.includes("en cours") ? "ongoing" : status.includes("terminé") ? "completed" : "unknown";
      }
    }
    details.description = info.selectFirst("div:contains(Synopsis) + p")?.ownText() || void 0;
    return details;
  }
  var hiddenStyleTokens = [
    "display:none",
    "visibility:hidden",
    "visibility:collapse",
    "content-visibility:hidden",
    "pointer-events:none",
    "clip-path:inset(100%",
    "clip-path:circle(0",
    "clip-path:ellipse(0",
    "clip-path:polygon(0,0,0,0",
    "clip:rect(0,0,0,0",
    "font-size:0",
    "line-height:0",
    "text-indent:-"
  ];
  var hiddenStyleRegex = new RegExp(
    "(?:^|;)opacity:0(?![.\\d])|filter:opacity\\(0(?![.\\d])|(?:^|;)(?:width|height):0(?![.\\d])|max-(?:width|height):0(?![.\\d])|(?:top|bottom|left|right|inset):-?\\d{3,}|transform:translate(?:3d|x|y)?\\([^)]*-?\\d{3,}|transform:scale(?:3d|x|y)?\\(0[,)]|transform:matrix\\(0,0,0,0"
  );
  function isHidden(el) {
    if (el.hasClass("d-none")) return true;
    if (el.hasAttr("hidden")) return true;
    if (el.attr("aria-hidden").toLowerCase() === "true") return true;
    const style = el.attr("style").replace(/ /g, "").toLowerCase();
    return hiddenStyleTokens.some((token) => style.includes(token)) || hiddenStyleRegex.test(style);
  }
  function isHiddenWithin(el, root) {
    let current = el;
    while (current && current !== root) {
      if (isHidden(current)) return true;
      current = current.parent();
    }
    return false;
  }
  function attributesOf(el) {
    const opening = /^<[^>]*>/.exec(el.outerHtml())?.[0] ?? "";
    const pairs = [];
    for (const match of opening.matchAll(/([\w-]+)\s*=\s*"([^"]*)"|([\w-]+)\s*=\s*'([^']*)'/g)) {
      pairs.push([match[1] ?? match[3], match[2] ?? match[4]]);
    }
    return pairs;
  }
  var months = {
    jan: 0,
    feb: 1,
    mar: 2,
    apr: 3,
    may: 4,
    jun: 5,
    jul: 6,
    aug: 7,
    sep: 8,
    oct: 9,
    nov: 10,
    dec: 11
  };
  function parseChapterDate(text) {
    const match = /(\d{1,2})\s+([A-Za-z]{3})\.?\s+(\d{4})/.exec(text ?? "");
    if (!match) return void 0;
    const month = months[match[2].toLowerCase()];
    if (month === void 0) return void 0;
    return Date.UTC(Number(match[3]), month, Number(match[1]));
  }
  function parseChapter(element, mangaSlug) {
    const candidates = element.select("a, span, div, p, li").filter((el) => /Chapitre|Volume/.test(el.ownText() || el.text())).filter((el) => !isHiddenWithin(el, element)).flatMap((el) => {
      const attr = attributesOf(el).find(([, value]) => [...chapterPathTypes].some((type) => value.startsWith(`/${type}/`)));
      return attr ? [{ name: el.ownText() || el.text(), url: attr[1] }] : [];
    }).filter((pair, index, all) => all.findIndex((other) => other.url === pair.url) === index);
    const filtered = candidates.filter(({ name, url }) => {
      const segments = url.split("/").filter(Boolean);
      if (segments.length !== 3) return false;
      if (!chapterPathTypes.has(segments[0])) return false;
      if (mangaSlug !== null && segments[1] !== mangaSlug) return false;
      const urlNum = segments[2];
      if (!/^\d+$/.test(urlNum)) return false;
      if (urlNum.length > 1 && urlNum.startsWith("0")) return false;
      const chapterNum = chapterNumRegex.exec(name)?.[1].replace(".", "") ?? name.split(/[^0-9.]+/).filter(Boolean).pop()?.replace(".", "");
      return chapterNum === urlNum;
    });
    const chosen = filtered[0] ?? candidates.sort((a, b) => b.url.length - a.url.length)[0];
    if (!chosen) throw new Error("Impossible de trouver l'URL du chapitre");
    const number = chapterNumRegex.exec(chosen.name)?.[1];
    return {
      url: chosen.url,
      name: chosen.name,
      chapterNumber: number ? Number(number) : void 0,
      dateUpload: parseChapterDate(element.selectFirst("span.float-right")?.text())
    };
  }
  function filterOutlierChapters(chapters) {
    const nums = chapters.map((c) => c.chapterNumber ?? -1).filter((n) => n >= 0).sort((a, b) => a - b);
    if (nums.length < 3) return chapters;
    const ceiling = nums[Math.floor(nums.length / 2)] * 10 + 100;
    return chapters.filter((c) => (c.chapterNumber ?? -1) <= ceiling);
  }
  function extractMangaSlug(url) {
    const segments = relativeUrl(url).split("/").filter(Boolean);
    const index = segments.findIndex((segment) => chapterPathTypes.has(segment));
    return index >= 0 && index + 1 < segments.length ? segments[index + 1] : null;
  }
  var source = {
    info: {
      id: "11",
      // the extension overrides its Mihon id
      name: "Japscan",
      lang: "fr",
      version: "1.0.0",
      baseUrl,
      supportsLatest: true,
      // The Kotlin's rateLimit(1, 2.seconds)
      rateLimits: [{ host: "japscan.foo", permits: 1, periodMs: 2e3 }]
    },
    async getPopularManga(page) {
      return parseMangaList(await fetchHTML(`${baseUrl}/mangas/?sort=popular&p=${page}`));
    },
    async getLatestUpdates(page) {
      return parseMangaList(await fetchHTML(`${baseUrl}/mangas/?sort=updated&p=${page}`));
    },
    async searchManga(page, query) {
      if (!query.trim()) return source.getPopularManga(page);
      const { body, headers } = formBody([["search", query]]);
      const response = await send({
        url: `${baseUrl}/ls/`,
        method: "POST",
        headers: { ...headers, "X-Requested-With": "XMLHttpRequest" },
        body
      });
      const results = JSON.parse(response.body);
      return {
        mangas: results.map((result) => ({
          url: result.url,
          title: result.name,
          thumbnailUrl: result.image ? baseUrl + result.image : void 0
        })),
        hasNextPage: false
      };
    },
    async getMangaDetails(manga) {
      const document = await fetchHTML(baseUrl + manga.url);
      return { ...parseMangaDetails(document), title: manga.title };
    },
    async getChapterList(manga) {
      const response = await send(baseUrl + manga.url);
      const document = Honya.parseHTML(response.body, response.url);
      const mangaSlug = extractMangaSlug(response.url);
      const hideSpoilers = Honya.prefs.get("JAPSCAN_SPOILER_CHAPTERS") !== "show";
      const selector = "#list_chapters > div.collapse > div.list_chapters" + (hideSpoilers ? ":not(:has(.badge:contains(SPOILER),.badge:contains(RAW),.badge:contains(VUS)))" : "");
      const chapters = document.select(selector).flatMap((el) => {
        try {
          return [parseChapter(el, mangaSlug)];
        } catch {
          return [];
        }
      });
      return filterOutlierChapters(chapters);
    },
    async getPageList(chapter) {
      const chapterUrl = baseUrl + chapter.url;
      let response = await send(chapterUrl);
      if (captchaRegex.test(response.body)) {
        await Honya.loadInWebView(chapterUrl, { timeoutMs: 3e4 });
        response = await send(chapterUrl);
        if (captchaRegex.test(response.body)) {
          throw new Error("Japscan demande un captcha pour ce chapitre : ouvre-le une fois dans le navigateur intégré de Honya, puis réessaie.");
        }
      }
      const document = Honya.parseHTML(response.body, response.url);
      const images = document.select("#reader img, .reader img, img.img-responsive, div.text-center img").map((img) => img.absUrl("data-src") || img.absUrl("src")).map((url) => url.trim()).filter((url) => /^https?:\/\//.test(url) && !/logo|banner|pub|ads?\b/i.test(url)).filter((url, index, all) => all.indexOf(url) === index);
      if (images.length === 0) {
        throw new Error("Japscan ne sert les pages de ce chapitre que dans son lecteur protégé, que Honya ne peut pas capturer. Essaie la même série sur Scan VF.");
      }
      return images.map((url) => ({ url }));
    }
  };
  var index_default = source;
  return __toCommonJS(index_exports);
})();
globalThis.source = __extension.default;
