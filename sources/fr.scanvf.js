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

  // src/fr/scanvf/index.ts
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

  // src/themes/mmrcms.ts
  var detailAuthor = /* @__PURE__ */ new Set(["author(s)", "auteur(s)", "autor"]);
  var detailArtist = /* @__PURE__ */ new Set(["artist(s)", "artiste(s)", "artista"]);
  var detailGenre = /* @__PURE__ */ new Set(["categories", "catégories"]);
  var detailStatus = /* @__PURE__ */ new Set(["status", "statut", "estado"]);
  var detailStatusComplete = /* @__PURE__ */ new Set(["complete", "complet", "completo"]);
  var detailStatusOngoing = /* @__PURE__ */ new Set(["ongoing", "en cours", "activo"]);
  var detailStatusDropped = /* @__PURE__ */ new Set(["dropped"]);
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
  function mmrcmsSource(options) {
    const { baseUrl } = options;
    const chapterString = options.lang === "fr" ? "Chapitre" : "Chapter";
    const detailsTitleSelector = ".listmanga-header, .widget-title";
    function guessCover(mangaUrl, url) {
      if (!url || url.endsWith("no-image.png")) {
        const slug = mangaUrl.split("/").filter(Boolean).pop() ?? "";
        return `${baseUrl}/uploads/manga/${slug}/cover/cover_250x350.jpg`;
      }
      return url.trim();
    }
    function imgAttr(element) {
      if (!element) return void 0;
      for (const name of ["data-background-image", "data-cfsrc", "data-lazy-src", "data-src", "src"]) {
        if (element.hasAttr(name)) {
          const value = element.absUrl(name).trim();
          if (value && !value.startsWith("data:")) return value;
        }
      }
      return void 0;
    }
    function mangaFromElement(element) {
      const anchor = element.selectFirst(".media-heading a, .manga-heading a");
      const url = relativeUrl(anchor.absUrl("href"));
      return {
        url,
        title: anchor.text(),
        thumbnailUrl: guessCover(url, imgAttr(element.selectFirst("img")))
      };
    }
    function mangaListParse(document, selector) {
      const seen = /* @__PURE__ */ new Set();
      const mangas = document.select(selector).map(mangaFromElement).filter((manga) => {
        if (seen.has(manga.url)) return false;
        seen.add(manga.url);
        return true;
      });
      return { mangas, hasNextPage: document.selectFirst(".pagination a[rel=next]") !== null };
    }
    function cleanChapterName(mangaTitle, name) {
      const initialName = name.startsWith(mangaTitle) ? chapterString + name.slice(mangaTitle.length) : name;
      const splits = initialName.split(/:(.*)/s).map((part) => part.trim()).filter((part, i) => i === 0 || part !== "");
      if (splits.length < 2 || splits[0] === splits[1]) return splits[0];
      return `${splits[0]}: ${splits[1]}`;
    }
    async function detailsDocument(manga) {
      return fetchHTML(baseUrl + manga.url);
    }
    const source = {
      info: {
        id: options.id,
        name: options.name,
        lang: options.lang,
        version: "1.0.0",
        baseUrl,
        supportsLatest: true
      },
      async getPopularManga(page) {
        const document = await fetchHTML(`${baseUrl}/filterList?page=${page}&sortBy=views&asc=false`);
        return mangaListParse(document, "div.media");
      },
      async getLatestUpdates(page) {
        const document = await fetchHTML(`${baseUrl}/latest-release?page=${page}`);
        return mangaListParse(document, "div.mangalist div.manga-item");
      },
      async searchManga(page, query) {
        if (!query) return source.getPopularManga(page);
        const result = await fetchJSON(
          `${baseUrl}/search?query=${encodeURIComponent(query)}`
        );
        const suggestions = result.suggestions ?? [];
        const mangas = suggestions.slice((page - 1) * 24, page * 24).map((it) => {
          const url = `/${it.data}`;
          return { url, title: it.value, thumbnailUrl: guessCover(url, void 0) };
        });
        return { mangas, hasNextPage: (page + 1) * 24 <= suggestions.length };
      },
      async getMangaDetails(manga) {
        const document = await detailsDocument(manga);
        const details = {
          title: document.selectFirst(detailsTitleSelector)?.text() ?? manga.title,
          thumbnailUrl: guessCover(
            manga.url,
            imgAttr(document.selectFirst(".row img.img-responsive"))
          )
        };
        const well = document.selectFirst(".row .well");
        if (well) {
          const description = well.select("p").map((p) => p.text()).filter(Boolean).join("\n\n") || well.text().replace(/^Synopsis\s*/i, "").trim();
          if (description) details.description = description;
        }
        for (const element of document.select(".row .dl-horizontal dt")) {
          const label = element.text().toLowerCase().replace(/:$/, "");
          const value = element.nextElementSibling();
          if (!value) continue;
          if (detailAuthor.has(label)) details.author = value.text() || void 0;
          else if (detailArtist.has(label)) details.artist = value.text() || void 0;
          else if (detailGenre.has(label)) details.genres = value.select("a").map((a) => a.text());
          else if (detailStatus.has(label)) {
            const status = value.text().toLowerCase();
            details.status = detailStatusComplete.has(status) ? "completed" : detailStatusOngoing.has(status) ? "ongoing" : detailStatusDropped.has(status) ? "cancelled" : "unknown";
          }
        }
        return details;
      },
      async getChapterList(manga) {
        const document = await detailsDocument(manga);
        const title = document.selectFirst(detailsTitleSelector)?.text() ?? manga.title;
        return document.select("ul.chapters > li:not(.btn)").map((element) => {
          const titleWrapper = element.selectFirst(".chapter-title-rtl");
          const anchor = titleWrapper.selectFirst("a");
          return {
            url: relativeUrl(anchor.absUrl("href")),
            name: cleanChapterName(title, titleWrapper.text()),
            dateUpload: parseChapterDate(element.selectFirst(".date-chapter-title-rtl")?.text())
          };
        });
      },
      async getPageList(chapter) {
        const document = await fetchHTML(baseUrl + chapter.url);
        return document.select("#all > img.img-responsive").map((img) => ({ url: imgAttr(img) ?? "" })).filter((page) => page.url !== "");
      }
    };
    return source;
  }

  // src/fr/scanvf/index.ts
  var index_default = mmrcmsSource({
    // md5("scan vf/fr/1"), as Mihon computes it; matches the Honbako install java.2455131357585282669.
    id: "2455131357585282669",
    name: "Scan VF",
    lang: "fr",
    baseUrl: "https://www.scan-vf.net"
  });
  return __toCommonJS(index_exports);
})();
globalThis.source = __extension.default;
