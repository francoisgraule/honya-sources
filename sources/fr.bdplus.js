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

  // src/fr/bdplus/index.ts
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

  // src/fr/bdplus/index.ts
  var baseUrl = "https://bdplus.cc";
  var PAGE_SIZE = 24;
  var sorts = [
    { label: "Popularité", value: "popularity", compare: (a, b) => (a.popularity ?? 0) - (b.popularity ?? 0) },
    { label: "Note", value: "rating", compare: (a, b) => (a.rating ?? 0) - (b.rating ?? 0) },
    // The Kotlin compares titles with a French Collator.
    { label: "Titre", value: "title", compare: (a, b) => a.title.localeCompare(b.title, "fr") },
    { label: "Année", value: "year", compare: (a, b) => (a.year ?? 0) - (b.year ?? 0) },
    { label: "Nombre de tomes", value: "nbTomes", compare: (a, b) => (a.nb_tomes ?? 0) - (b.nb_tomes ?? 0) }
  ];
  var genres = [
    { label: "Tous", value: "" },
    { label: "Science-Fiction", value: "Science-Fiction" },
    { label: "Fantasy", value: "Fantasy" },
    { label: "Aventure", value: "Aventure" },
    { label: "Humour", value: "Humour" },
    { label: "Historique", value: "Historique" },
    { label: "Thriller / Policier", value: "Thriller" },
    { label: "Horreur / Mystique", value: "Horreur" },
    { label: "Western", value: "Western" },
    { label: "Sport", value: "Sport" },
    { label: "Tranche de vie", value: "Tranche de vie" },
    { label: "Autre", value: "Autre" }
  ];
  function seriesUrl(slug) {
    return `${baseUrl}/serie_static/${slug}.html`;
  }
  function normalize(text) {
    return text.normalize("NFD").replace(/\p{Mn}+/gu, "").toLowerCase();
  }
  function toMangasPage(items, page, transform) {
    return {
      mangas: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(transform),
      hasNextPage: items.length > page * PAGE_SIZE
    };
  }
  function corpusEntryToManga(entry) {
    return {
      url: entry.id,
      title: entry.title,
      thumbnailUrl: entry.cover != null ? baseUrl + entry.cover : void 0
    };
  }
  async function searchManga(page, query, filters) {
    const searchTerm = normalize(query.trim());
    let genre = null;
    let sortIndex = 0;
    let ascending = false;
    for (const filter of filters) {
      if (filter.type === "select" && filter.id === "genre") {
        genre = genres[filter.selected]?.value || null;
      } else if (filter.type === "sort" && filter.id === "sort" && filter.selected !== void 0) {
        sortIndex = sorts[filter.selected] ? filter.selected : 0;
        ascending = filter.ascending;
      }
    }
    const compare = sorts[sortIndex].compare;
    const comparator = ascending ? compare : (a, b) => -compare(a, b);
    const corpus = await fetchJSON(`${baseUrl}/data/search_corpus.json`);
    const entries = corpus.docs.filter((entry) => genre === null || (entry.genres ?? []).includes(genre)).filter((entry) => searchTerm === "" || [entry.title, ...entry.alias ?? [], ...entry.authors ?? []].some((term) => normalize(term).includes(searchTerm))).sort(comparator);
    return toMangasPage(entries, page, corpusEntryToManga);
  }
  function mangaDetails(document) {
    const author = document.select(".fh-au b").map((element) => element.text()).join(", ");
    return {
      title: document.selectFirst("h1#fhT").text(),
      author: author === "" ? void 0 : author,
      genres: document.select(".fh-meta a.pill.pg").map((element) => element.ownText()),
      description: document.selectFirst("p.fh-lead")?.text(),
      thumbnailUrl: document.selectFirst(".fh-cov img")?.absUrl("src")
    };
  }
  var source = {
    info: {
      // md5("bdplus/fr/1"), as Mihon computes it; build.gradle.kts sets no id or versionId.
      id: "316968276877762203",
      name: "BDplus",
      lang: "fr",
      version: "1.0.0",
      baseUrl,
      supportsLatest: true,
      // contentWarning = MIXED in build.gradle.kts.
      nsfw: true
    },
    // getPopularMangaList is getSearchMangaList(page, "", FilterList()) in the Kotlin.
    async getPopularManga(page) {
      return searchManga(page, "", []);
    },
    async getLatestUpdates(page) {
      const home = await fetchHTML(baseUrl);
      const config = JSON.parse(home.selectFirst("script#homeCfg").data());
      const updates = await fetchJSON(baseUrl + config.upd);
      return toMangasPage(updates.g, page, (entry) => ({
        url: entry.s,
        title: entry.t,
        thumbnailUrl: entry.c != null ? baseUrl + entry.c : void 0
      }));
    },
    searchManga,
    // The Kotlin fetches the series page once for details and chapters together
    // (getMangaUpdate); Honya asks for them separately, so each fetches it.
    async getMangaDetails(manga) {
      return mangaDetails(await fetchHTML(seriesUrl(manga.url)));
    },
    async getChapterList(manga) {
      const document = await fetchHTML(seriesUrl(manga.url));
      const chapters = document.select("#tl a.tr").map((element) => ({
        url: element.attr("data-k"),
        name: [element.selectFirst(".tn")?.text(), element.selectFirst(".tt")?.text()].filter((text) => !!text).join(" : ")
      }));
      return chapters.reverse();
    },
    async getPageList(chapter) {
      const tomeUrl = `${baseUrl}/_converted/${chapter.url}`;
      const dto = await fetchJSON(`${tomeUrl}/pages.json`);
      return dto.pages.map((page) => ({
        url: page.url.startsWith("/") ? baseUrl + page.url : `${tomeUrl}/${page.url}`
      }));
    },
    getMangaUrl(manga) {
      return seriesUrl(manga.url);
    },
    getFilterList() {
      return [
        {
          type: "sort",
          id: "sort",
          name: "Trier par",
          options: sorts.map((sort) => ({ label: sort.label, value: sort.value })),
          selected: 0,
          ascending: false,
          // Popular is this sort at its default (Popularité, descending); Latest is the
          // home page's updates list, which no sort option gives, so the app adds its own.
          listings: { popular: "popularity" }
        },
        {
          type: "select",
          id: "genre",
          name: "Genre",
          options: genres.map((genre) => ({ label: genre.label, value: genre.value })),
          selected: 0
        }
      ];
    }
  };
  var index_default = source;
  return __toCommonJS(index_exports);
})();
globalThis.source = __extension.default;
