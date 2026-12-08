(vendetta => { "use strict";
var __cpPlugin = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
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

  // src/v.ts
  var v_exports = {};
  __export(v_exports, {
    CompatButton: () => CompatButton,
    FluxDispatcher: () => FluxDispatcher,
    Forms: () => Forms,
    KNOWN_PALETTES: () => KNOWN_PALETTES,
    RN: () => RN,
    React: () => React,
    api: () => api,
    assetId: () => assetId,
    copyToClipboard: () => copyToClipboard,
    dispatchSoon: () => dispatchSoon,
    dispatcher: () => dispatcher,
    emitStores: () => emitStores,
    h: () => h,
    http: () => http,
    metro: () => metro,
    myId: () => myId,
    myUser: () => myUser,
    nameEffects: () => nameEffects,
    nameFonts: () => nameFonts,
    nameplatePalettes: () => nameplatePalettes,
    pickImage: () => pickImage,
    props: () => props,
    showToast: () => showToast,
    sizedPicture: () => sizedPicture,
    store: () => store,
    subscribe: () => subscribe,
    themeColor: () => themeColor,
    toastError: () => toastError,
    v: () => v
  });
  function React() {
    ensureCommon();
    const r = reactHolder.React;
    if (r && typeof r.createElement === "function")
      return r;
    return FALLBACK_REACT;
  }
  async function api(method, url, body) {
    const mod = http();
    if (!mod?.[method])
      throw new Error("Discord's HTTP module wasn't found");
    const res = await mod[method]({ url, body, oldFormErrors: true });
    return res?.body ?? res;
  }
  function subscribe(type, cb) {
    const listener = (payload) => {
      try {
        cb(payload);
      } catch (e) {
        console.error(`[CustomProfile] ${type} listener failed`, e);
      }
    };
    dispatcher().subscribe(type, listener);
    return () => dispatcher().unsubscribe(type, listener);
  }
  function dispatchSoon(action) {
    setTimeout(() => {
      try {
        dispatcher().dispatch(action);
      } catch (e) {
        console.error(`[CustomProfile] dispatching ${action.type} failed`, e);
      }
    }, 0);
  }
  function emitStores(names) {
    for (const name of names) {
      try {
        store(name)?.emitChange?.();
      } catch {
      }
    }
  }
  function sizedPicture(url, width, height) {
    if (!url)
      return void 0;
    const match = /^https:\/\/(?:cdn\.discordapp\.com|media\.discordapp\.net)(\/attachments\/[^?#]+)(\?[^#]*)?$/.exec(url);
    if (!match)
      return url;
    return `https://media.discordapp.net${match[1]}${match[2] ? `${match[2]}&` : "?"}width=${width}&height=${height}`;
  }
  function themeColor(kind) {
    try {
      rawColors ?? (rawColors = props("unsafe_rawColors", "colors")?.unsafe_rawColors);
      if (!rawColors)
        return FALLBACK[kind];
      switch (kind) {
        case "bg":
          return rawColors.BACKGROUND_SECONDARY ?? rawColors.BACKGROUND_MOBILE_SECONDARY ?? FALLBACK.bg;
        case "card":
          return rawColors.BACKGROUND_TERTIARY ?? rawColors.BACKGROUND_MOBILE_TERTIARY ?? FALLBACK.card;
        case "text":
          return rawColors.TEXT_DEFAULT ?? rawColors.HEADER_PRIMARY ?? FALLBACK.text;
        case "sub":
          return rawColors.TEXT_MUTED ?? rawColors.HEADER_SECONDARY ?? FALLBACK.sub;
        case "border":
          return rawColors.BORDER_FADED ?? FALLBACK.border;
        case "brand":
          return rawColors.BUTTON_PRIMARY_BACKGROUND ?? rawColors.LINK ?? FALLBACK.brand;
        case "danger":
          return rawColors.BUTTON_DANGER_BACKGROUND ?? rawColors.STATUS_DANGER ?? FALLBACK.danger;
      }
    } catch {
    }
    return FALLBACK[kind];
  }
  function lookupForms() {
    if (formsLooked)
      return;
    formsLooked = true;
    try {
      formsHolder = props("Form", "FormSection") ?? {};
    } catch {
      formsHolder = {};
    }
    try {
      compatButtonHolder = props("Looks", "Colors", "Sizes") ?? {};
    } catch {
      compatButtonHolder = {};
    }
  }
  function enumOf(named, ...members) {
    try {
      return props(named)?.[named] ?? props(...members);
    } catch {
      return void 0;
    }
  }
  function options(values) {
    if (!values || typeof values !== "object")
      return [];
    return Object.entries(values).filter((entry) => Number.isInteger(entry[1]) && Number.isNaN(Number(entry[0])) && !entry[0].startsWith("TEST") && entry[0] !== "UNSPECIFIED").map(([key, id]) => ({ id, name: key.toLowerCase().split("_").filter(Boolean).map((word) => word[0].toUpperCase() + word.slice(1)).join(" ") }));
  }
  function nameplatePalettes() {
    try {
      const table = props("NAMEPLATE_PALETTES")?.NAMEPLATE_PALETTES;
      if (table && typeof table === "object") {
        const names = Object.keys(table).filter((name) => /^[a-z_]{1,40}$/.test(name));
        if (names.length)
          return new Set(names);
      }
    } catch {
    }
    return null;
  }
  function pickImage(maxWidth, maxHeight) {
    const picker = (RN.NativeModules ?? {}).ImagePickerManager;
    if (typeof picker?.launchImageLibrary !== "function")
      return Promise.reject(new Error("The photo picker isn't available on this Discord"));
    const defaults = {
      mediaType: "photo",
      videoQuality: "high",
      quality: 1,
      maxWidth: 0,
      maxHeight: 0,
      includeBase64: false,
      cameraType: "back",
      selectionLimit: 1,
      saveToPhotos: false,
      durationLimit: 0,
      includeExtra: false,
      presentationStyle: "pageSheet"
    };
    return new Promise((resolve, reject) => picker.launchImageLibrary(
      { ...defaults, includeBase64: true, maxWidth, maxHeight, quality: 0.9 },
      (res) => {
        if (res?.didCancel)
          return resolve(void 0);
        const asset = res?.assets?.[0];
        if (res?.errorCode || !asset?.base64)
          return reject(new Error(res?.errorMessage || "Couldn't open the photo picker"));
        resolve(`data:${asset.type || "image/jpeg"};base64,${asset.base64}`);
      }
    ));
  }
  function copyToClipboard(text2) {
    try {
      v.metro.common.clipboard.setString(text2);
    } catch {
    }
  }
  var v, metro, reactHolder, ensureCommon, FALLBACK_REACT, RN, h, FluxDispatcher, dispatcher, store, props, http, showToast, assetId, toastError, myId, myUser, FALLBACK, rawColors, formsHolder, compatButtonHolder, formsLooked, Forms, CompatButton, nameFonts, nameEffects, KNOWN_PALETTES;
  var init_v = __esm({
    "src/v.ts"() {
      "use strict";
      v = new Proxy({}, {
        get(_t, key) {
          const vd = globalThis.__cpVendetta ?? globalThis.__serverLarpVendetta ?? globalThis.vendetta;
          return vd?.[key];
        },
        has() {
          return true;
        }
      });
      metro = () => v.metro;
      reactHolder = {};
      ensureCommon = () => {
        if (reactHolder.React && reactHolder.RN)
          return;
        if (!reactHolder.React) {
          try {
            reactHolder.React = v.metro.findByProps("createElement");
          } catch {
          }
        }
        if (!reactHolder.RN) {
          try {
            reactHolder.RN = v.metro.findByProps("AppRegistry");
          } catch {
          }
        }
        if (!reactHolder.React) {
          try {
            const r = v.metro.common?.React;
            if (r && typeof r.createElement === "function")
              reactHolder.React = r;
          } catch {
          }
        }
        if (!reactHolder.RN) {
          try {
            const rn = v.metro.common?.ReactNative;
            if (rn && typeof rn.AppRegistry !== "undefined")
              reactHolder.RN = rn;
          } catch {
          }
        }
      };
      FALLBACK_REACT = { createElement: (_t, _p, ..._c) => null };
      RN = new Proxy({}, {
        get(_t, key) {
          ensureCommon();
          return reactHolder.RN?.[key];
        },
        has(_t, key) {
          ensureCommon();
          return reactHolder.RN ? key in reactHolder.RN : false;
        }
      });
      h = (...args) => {
        const r = React();
        return typeof r.createElement === "function" ? r.createElement(...args) : null;
      };
      FluxDispatcher = new Proxy({}, {
        get(_t, key) {
          try {
            const d = v.metro.findByProps("_interceptors") ?? v.metro.common?.FluxDispatcher;
            return d?.[key];
          } catch {
            return void 0;
          }
        }
      });
      dispatcher = () => {
        try {
          return v.metro.findByProps("_interceptors") ?? v.metro.common?.FluxDispatcher;
        } catch {
          return void 0;
        }
      };
      store = (name) => {
        try {
          return v.metro.findByStoreName(name);
        } catch {
          return void 0;
        }
      };
      props = (...names) => {
        try {
          return v.metro.findByProps(...names);
        } catch {
          return void 0;
        }
      };
      http = () => props("getAPIBaseURL", "get");
      showToast = (text2, asset) => {
        try {
          v.ui.toasts.showToast(text2, asset);
        } catch {
        }
      };
      assetId = (name) => {
        try {
          return v.ui.assets.getAssetIDByName(name);
        } catch {
          return void 0;
        }
      };
      toastError = (e) => showToast(e instanceof Error ? e.message : String(e), assetId("CircleXIcon-primary"));
      myId = () => store("AuthenticationStore")?.getId?.() ?? void 0;
      myUser = () => store("UserStore")?.getCurrentUser?.();
      FALLBACK = { bg: "#111214", card: "#1a1b1e", text: "#f2f3f5", sub: "#949ba4", border: "#2e3035", brand: "#5865f2", danger: "#da373c" };
      formsLooked = false;
      Forms = new Proxy({}, { get: (_t, k) => {
        lookupForms();
        return formsHolder[k];
      } });
      CompatButton = new Proxy({}, { get: (_t, k) => {
        lookupForms();
        return compatButtonHolder[k];
      } });
      nameFonts = () => options(enumOf("DisplayNameFont", "CHICLE", "DEFAULT"));
      nameEffects = () => options(enumOf("DisplayNameEffect", "SOLID", "GRADIENT", "NEON", "GUMMY"));
      KNOWN_PALETTES = /* @__PURE__ */ new Set(["crimson", "berry", "sky", "teal", "forest", "bubble_gum", "violet", "cobalt", "clover", "lemon", "white", "black"]);
    }
  });

  // src/data.ts
  function nitroSinceDate(pd, now = /* @__PURE__ */ new Date()) {
    if (pd?.nitroSince && /^\d{4}-\d{2}-\d{2}$/.test(pd.nitroSince)) {
      const picked = /* @__PURE__ */ new Date(`${pd.nitroSince}T12:00:00`);
      if (!Number.isNaN(picked.getTime()))
        return picked;
    }
    const since = new Date(now.getTime());
    since.setMonth(since.getMonth() - (NITRO_LEVEL_MONTHS[pd?.nitroLevel ?? 0] ?? 0));
    return since;
  }
  function getDecorationUrl(assetId2, animated = false) {
    return `https://cdn.discordapp.com/media/v1/collectibles-shop/${assetId2}/${animated ? "animated" : "static"}`;
  }
  function shopThumbnail(url, width, height) {
    if (!url.startsWith("https://cdn.discordapp.com/"))
      return url;
    return `${url}${url.includes("?") ? "&" : "?"}width=${Math.round(width)}&height=${Math.round(height)}&format=webp`;
  }
  function wantsNitroLook(pd) {
    if (!pd || pd.nitro === false)
      return false;
    if (pd.nitro)
      return true;
    if (pd.banner)
      return true;
    if (pd.profileEffectId)
      return true;
    if (pd.profileFrameId)
      return true;
    if (pd.nitroSince)
      return true;
    if (pd.accentColor != null)
      return true;
    if (pd.nitroLevel != null && pd.nitroLevel >= 0)
      return true;
    if (pd.boostMonths != null && pd.boostMonths >= 0)
      return true;
    return false;
  }
  function hasAnyCustomData(pd) {
    if (!pd)
      return false;
    return !!(pd.username || pd.globalName || pd.avatar || pd.banner || pd.bio || pd.pronouns || pd.accentColor != null || pd.accentColor2 != null || pd.profileEffectId || pd.profileFrameId || pd.decorationAsset || pd.nameplate || pd.displayNameStyles || pd.badgeFlags != null && pd.badgeFlags > 0 || pd.customBadgeIds?.length || pd.tieredBadges && Object.keys(pd.tieredBadges).length || pd.nitroLevel != null && pd.nitroLevel >= 0 || pd.boostMonths != null && pd.boostMonths >= 0 || pd.nitro || pd.nitroSince || pd.oldName || pd.createdAt);
  }
  function hasCustomBadgesConfigured(pd) {
    if (!pd)
      return false;
    return !!(pd.badgeFlags != null && pd.badgeFlags > 0 || pd.customBadgeIds?.length || pd.tieredBadges && Object.keys(pd.tieredBadges).length || pd.nitroLevel != null && pd.nitroLevel >= 0 || pd.boostMonths != null && pd.boostMonths >= 0);
  }
  function buildBadges(data) {
    const out = [];
    const keys = /* @__PURE__ */ new Set();
    const push = (badge) => {
      if (keys.has(badge.key))
        return;
      keys.add(badge.key);
      out.push(badge);
    };
    const f = data.badgeFlags ?? 0;
    const pushFlag = (flag) => {
      const b = BADGES.find((x) => x.flag === flag);
      if (b && f & flag)
        push({ key: `flag_${flag}`, icon: b.icon, label: b.label });
    };
    pushFlag(FLAG.STAFF);
    if (data.nitroLevel != null && data.nitroLevel >= 0 && NITRO_LEVELS[data.nitroLevel]) {
      const nl = NITRO_LEVELS[data.nitroLevel];
      push({ key: "nitro", icon: nl.icon, label: nl.label });
    }
    pushFlag(FLAG.PARTNER);
    pushFlag(FLAG.MOD_ALUMNI);
    pushFlag(FLAG.HYPESQUAD);
    pushFlag(FLAG.BRAVERY);
    pushFlag(FLAG.BRILLIANCE);
    pushFlag(FLAG.BALANCE);
    pushFlag(FLAG.EARLY_SUPPORTER);
    if (data.boostMonths != null && data.boostMonths >= 0 && BOOST_ICONS[data.boostMonths]) {
      push({ key: "boost", icon: BOOST_ICONS[data.boostMonths], label: `Server Boost - ${BOOST_LABELS[data.boostMonths]}` });
    }
    pushFlag(FLAG.BUG_HUNTER_2);
    pushFlag(FLAG.BUG_HUNTER_1);
    pushFlag(FLAG.DEV_VERIFIED);
    pushFlag(FLAG.ACTIVE_DEVELOPER);
    const specialOrder = ["oldname", "quest", "meadow", "orbs", ...GIFT_IDS];
    const ids = [...data.customBadgeIds ?? []].sort((a, b) => {
      const ia = specialOrder.indexOf(a), ib = specialOrder.indexOf(b);
      return (ia !== -1 ? ia : 999) - (ib !== -1 ? ib : 999);
    });
    let giftShown = false;
    for (const id of ids) {
      if (GIFT_IDS.includes(id)) {
        if (giftShown)
          continue;
        giftShown = true;
      }
      const sb = Object.prototype.hasOwnProperty.call(SPECIAL_BADGES, id) ? SPECIAL_BADGES[id] : void 0;
      if (sb) {
        const label = id === "oldname" && data.oldName ? `Originally known as ${data.oldName}` : sb.label;
        push({ key: `sp_${id}`, icon: sb.icon, label });
      } else {
        const found2 = BADGES.find((b) => String(b.flag) === id);
        if (found2)
          push({ key: `flag_${found2.flag}`, icon: found2.icon, label: found2.label });
      }
    }
    for (const type of TIERED_BADGES) {
      const tier = data.tieredBadges?.[type.key];
      if (tier != null && type.tiers[tier]) {
        push({ key: `tier_${type.key}`, icon: type.tiers[tier].icon, label: `${type.label} - ${type.tiers[tier].label}` });
      }
    }
    return out;
  }
  var FLAG, OLD_NAME_BADGE_ICON, BADGES, SPECIAL_BADGES, GIFT_IDS, GIFT_TIER_NAMES, NITRO_LEVELS, NITRO_LEVEL_MONTHS, BOOST_LABELS, BOOST_MONTHS, BOOST_ICONS, TIERED_BADGES, AVATAR_DECORATIONS, CollectibleType;
  var init_data = __esm({
    "src/data.ts"() {
      "use strict";
      FLAG = {
        STAFF: 1,
        PARTNER: 2,
        HYPESQUAD: 4,
        BUG_HUNTER_1: 8,
        BRAVERY: 64,
        BRILLIANCE: 128,
        BALANCE: 256,
        EARLY_SUPPORTER: 512,
        BUG_HUNTER_2: 16384,
        DEV_VERIFIED: 131072,
        MOD_ALUMNI: 262144,
        ACTIVE_DEVELOPER: 4194304
      };
      OLD_NAME_BADGE_ICON = "https://cdn.discordapp.com/badge-icons/6de6d34650760ba5551a79732e98ed60.png";
      BADGES = [
        { label: "Discord Staff", flag: FLAG.STAFF, icon: "https://cdn.discordapp.com/badge-icons/5e74e9b61934fc1f67c65515d1f7e60d.png" },
        { label: "Partnered Server Owner", flag: FLAG.PARTNER, icon: "https://cdn.discordapp.com/badge-icons/3f9748e53446a137a052f3454e2de41e.png" },
        { label: "Moderator Programs Alumni", flag: FLAG.MOD_ALUMNI, icon: "https://cdn.discordapp.com/badge-icons/fee1624003e2fee35cb398e125dc479b.png" },
        { label: "HypeSquad Events", flag: FLAG.HYPESQUAD, icon: "https://cdn.discordapp.com/badge-icons/bf01d1073931f921909045f3a39fd264.png" },
        { label: "HypeSquad Bravery", flag: FLAG.BRAVERY, icon: "https://cdn.discordapp.com/badge-icons/8a88d63823d8a71cd5e390baa45efa02.png" },
        { label: "HypeSquad Brilliance", flag: FLAG.BRILLIANCE, icon: "https://cdn.discordapp.com/badge-icons/011940fd013da3f7fb926e4a1cd2e618.png" },
        { label: "HypeSquad Balance", flag: FLAG.BALANCE, icon: "https://cdn.discordapp.com/badge-icons/3aa41de486fa12454c3761e8e223442e.png" },
        { label: "Early Supporter", flag: FLAG.EARLY_SUPPORTER, icon: "https://cdn.discordapp.com/badge-icons/7060786766c9c840eb3019e725d2b358.png" },
        { label: "Bug Hunter Level 2", flag: FLAG.BUG_HUNTER_2, icon: "https://cdn.discordapp.com/badge-icons/848f79194d4be5ff5f81505cbd0ce1e6.png" },
        { label: "Bug Hunter Level 1", flag: FLAG.BUG_HUNTER_1, icon: "https://cdn.discordapp.com/badge-icons/2717692c7dca7289b35297368a940dd0.png" },
        { label: "Early Verified Bot Developer", flag: FLAG.DEV_VERIFIED, icon: "https://cdn.discordapp.com/badge-icons/6df5892e0f35b051f8b61eace34f4967.png" },
        { label: "Active Developer", flag: FLAG.ACTIVE_DEVELOPER, icon: "https://cdn.discordapp.com/badge-icons/6bdc42827a38498929a4920da12695d9.png" }
      ];
      SPECIAL_BADGES = {
        oldname: { label: "Old username", icon: OLD_NAME_BADGE_ICON },
        quest: { label: "Completed a quest", icon: "https://cdn.discordapp.com/badge-icons/7d9ae358c8c5e118768335dbe68b4fb8.png" },
        meadow: { label: "Last Meadow Online", icon: "https://cdn.discordapp.com/badge-icons/ca105ad9cfc8580c765101d17bbb2323.png" },
        orbs: { label: "Orbs — Apprentice", icon: "https://cdn.discordapp.com/badge-icons/83d8a1eb09a8d64e59233eec5d4d5c2d.png" },
        gift_patron: { label: "Gifting — Patron", icon: "https://cdn.discordapp.com/assets/content/5a2c578f82445956549c6454a2d65f8ba35b53f59120a4aa55855098ce5a653d.png" },
        gift_champion: { label: "Gifting — Champion", icon: "https://cdn.discordapp.com/assets/content/ac865fd339fbaa75d77278cd695936f168cd9b88dbbd72fdaeb76174bc0039d3.png" },
        gift_luminary: { label: "Gifting — Luminary", icon: "https://cdn.discordapp.com/assets/content/35885be90179a2b4cc4e29aaf1285fe561c837f037aa805df40e921fd8db4867.png" },
        gift_icon: { label: "Gifting — Icon", icon: "https://cdn.discordapp.com/assets/content/70b46c1ea400bc57e2d5ac937c70b7ef25599feb1c62d7817c257f19051f1460.png" },
        gift_hero: { label: "Gifting — Hero", icon: "https://cdn.discordapp.com/assets/content/779d517e251fd2f6c4d64b4bf5839ea20cc5e061a2f971c7811ab2486ccf4553.png" },
        gift_legendary: { label: "Gifting — Legendary", icon: "https://cdn.discordapp.com/assets/content/eb5ce89c01c7884a614b5be0ebadb0d86215b61b55c04a01d27cffb131b4a070.png" }
      };
      GIFT_IDS = ["gift_patron", "gift_champion", "gift_luminary", "gift_icon", "gift_hero", "gift_legendary"];
      GIFT_TIER_NAMES = ["Patron", "Champion", "Luminary", "Icon", "Hero", "Legend"];
      NITRO_LEVELS = [
        { label: "Nitro (0 months)", icon: "https://cdn.discordapp.com/badge-icons/2ba85e8026a8614b640c2837bcdfe21b.png" },
        { label: "Bronze (1 month)", icon: "https://cdn.discordapp.com/badge-icons/4f33c4a9c64ce221936bd256c356f91f.png" },
        { label: "Silver (3 months)", icon: "https://cdn.discordapp.com/badge-icons/4514fab914bdbfb4ad2fa23df76121a6.png" },
        { label: "Gold (6 months)", icon: "https://cdn.discordapp.com/badge-icons/2895086c18d5531d499862e41d1155a6.png" },
        { label: "Platinum (12 months)", icon: "https://cdn.discordapp.com/badge-icons/0334688279c8359120922938dcb1d6f8.png" },
        { label: "Diamond (24 months)", icon: "https://cdn.discordapp.com/badge-icons/0d61871f72bb9a33a7ae568c1fb4f20a.png" },
        { label: "Emerald (36 months)", icon: "https://cdn.discordapp.com/badge-icons/11e2d339068b55d3a506cff34d3780f3.png" },
        { label: "Ruby (60 months)", icon: "https://cdn.discordapp.com/badge-icons/cd5e2cfd9d7f27a8cdcd3e8a8d5dc9f4.png" },
        { label: "Opal (72 months)", icon: "https://cdn.discordapp.com/badge-icons/5b154df19c53dce2af92c9b61e6be5e2.png" }
      ];
      NITRO_LEVEL_MONTHS = [0, 1, 3, 6, 12, 24, 36, 60, 72];
      BOOST_LABELS = [
        "1 Month",
        "2 Months",
        "3 Months",
        "6 Months",
        "9 Months",
        "12 Months",
        "15 Months",
        "18 Months",
        "24 Months"
      ];
      BOOST_MONTHS = [1, 2, 3, 6, 9, 12, 15, 18, 24];
      BOOST_ICONS = [
        "https://cdn.discordapp.com/badge-icons/51040c70d4f20a921ad6674ff86fc95c.png",
        "https://cdn.discordapp.com/badge-icons/0e4080d1d333bc7ad29ef6528b6f2fb7.png",
        "https://cdn.discordapp.com/badge-icons/72bed924410c304dbe3d00a6e593ff59.png",
        "https://cdn.discordapp.com/badge-icons/df199d2050d3ed4ebf84d64ae83989f8.png",
        "https://cdn.discordapp.com/badge-icons/996b3e870e8a22ce519b3a50e6bdd52f.png",
        "https://cdn.discordapp.com/badge-icons/991c9f39ee33d7537d9f408c3e53141e.png",
        "https://cdn.discordapp.com/badge-icons/cb3ae83c15e970e8f3d410bc62cb8b99.png",
        "https://cdn.discordapp.com/badge-icons/7142225d31238f6387d9f09efaa02759.png",
        "https://cdn.discordapp.com/badge-icons/ec92202290b48d0879b7413d2dde3bab.png"
      ];
      TIERED_BADGES = [
        {
          key: "account_age",
          label: "Account Age",
          tiers: [
            { label: "Seed", icon: "https://cdn.discordapp.com/assets/content/8da9339b9d405f0194947e607c839b1bd43436211e5bf07fe7f4ce005578e9e4.png" },
            { label: "Sprout", icon: "https://cdn.discordapp.com/assets/content/f12847ebadd9022c3d67e5b31b5f3608e1ff48a222528fb6059e0fd310fc71b7.png" },
            { label: "Sapling", icon: "https://cdn.discordapp.com/assets/content/dccc28b53d39406e65e76541d6b940b23a9d31ef418100d77d6eb30c4adb9098.png" },
            { label: "Bud", icon: "https://cdn.discordapp.com/assets/content/7c0a10981060861722c0216fd6c01a9fd8b10accbd3d6a04dcde275896e82e8b.png" },
            { label: "Blossom", icon: "https://cdn.discordapp.com/assets/content/52c374af536a4621a65503b4350f7459e3d00f3ed4e3b941c3902c0d9af45f4a.png" },
            { label: "Redwood", icon: "https://cdn.discordapp.com/assets/content/8041acaf604df1ace1ad2a12fd020513e50dfdd09899dc2e455e622d41c91000.png" },
            { label: "Sequoia", icon: "https://cdn.discordapp.com/assets/content/7c5a1b1ce27181145c7e37bf6ad323353c14e8db201cfa3cb336292ad9a5d03d.png" },
            { label: "Bristlecone", icon: "https://cdn.discordapp.com/assets/content/53b3a2b4307df9dfc05a4c9da977baa4a6fd822f5a3d24843f949d1c93398322.png" },
            { label: "Stromatolite", icon: "https://cdn.discordapp.com/assets/content/d30993594816cc6035041941291dc7a5862e55676ce85eef91f89fd0c59f2931.png" },
            { label: "Primordial", icon: "https://cdn.discordapp.com/assets/content/1930d04a8a1d0aba6f97b19b7e7b87158ab154ebffd5468d6ada66671285968b.png" }
          ]
        },
        {
          key: "streaming",
          label: "Streaming",
          tiers: [
            { label: "Newcomer", icon: "https://cdn.discordapp.com/assets/content/571a6f607289dfc034d5735ea020bb53f29e9d53dcc54ee852f9f070538ff73a.png" },
            { label: "Fledgling", icon: "https://cdn.discordapp.com/assets/content/3e1ec0a72ca812e53ecd53d55c18c2d9765cc89eee08b1e74f7e0bdbfe2e96a2.png" },
            { label: "Breakout", icon: "https://cdn.discordapp.com/assets/content/443707ffced738635bb0ee5c054544c67ec9dfab63b03e661bc1295d5399cac7.png" },
            { label: "Standout", icon: "https://cdn.discordapp.com/assets/content/522de4edcb75e0544633b9ccb55c58d672c4a2fa70a81231bd42bb56cd6555bd.png" },
            { label: "Trendsetter", icon: "https://cdn.discordapp.com/assets/content/9482ad3a1104986a4cce2979291c733eca0707f6218ddfb6ff36e32e3fd709e9.png" },
            { label: "Headliner", icon: "https://cdn.discordapp.com/assets/content/2cf2a4ab39800a963efdb900b823dc8ccb23464434f3e11d329851ae566cac22.png" },
            { label: "Star", icon: "https://cdn.discordapp.com/assets/content/20e0b4ff7fc63681efe95082a69f9bfe7259f1485fa6fa6cebaf709336f42b90.png" },
            { label: "Sensation", icon: "https://cdn.discordapp.com/assets/content/7ceb7fc55dba1fd4c4c5a9acd8345e3b74bca789bf8503445f3bf89109ae47a4.png" },
            { label: "Visionary", icon: "https://cdn.discordapp.com/assets/content/5fbabf24366e08c5f7a56219d7d39f29c41034b5bd091573600f07a904af0035.png" },
            { label: "Phenomenon", icon: "https://cdn.discordapp.com/assets/content/dd20ac476f0bb7ea9a553abc699c0d6b9854a3f802187e3bf9bf2e45c37a766a.png" }
          ]
        },
        {
          key: "game_time",
          label: "Game Time",
          tiers: [
            { label: "Casual", icon: "https://cdn.discordapp.com/assets/content/c2844b37da74241525c1001c2ae5dd2719beb0095af8f88dcb35a37ceb0e1892.png" },
            { label: "Recreational", icon: "https://cdn.discordapp.com/assets/content/157b789531c602542070e680c410d74275e796b6c45cd717292f6d2a59593972.png" },
            { label: "Dedicated", icon: "https://cdn.discordapp.com/assets/content/d6ab0696aae97fca8e6b2b88d4117f09f9ea895d4f0cebee770564369ff06873.png" },
            { label: "Committed", icon: "https://cdn.discordapp.com/assets/content/cc1edd8d955872cd9fbd9bafec80c973287817560d0895587686e3e1671a698e.png" },
            { label: "Serious", icon: "https://cdn.discordapp.com/assets/content/4039caeef586467d50939f3154f87828645d6f1bd699b8f0c1da686b02cefe68.png" },
            { label: "Devoted", icon: "https://cdn.discordapp.com/assets/content/3d39b6cef7f00fe9e2d51f229034650b900481823af05d09e6537e912de30301.png" },
            { label: "Seasoned", icon: "https://cdn.discordapp.com/assets/content/46512ce94203c84d7919904acfbd07fc5a8316010a610b8fd6a1cc937e5ac75e.png" },
            { label: "Ironclad", icon: "https://cdn.discordapp.com/assets/content/9bff716e6bae2ef42dc959bac05a0dfc480bf89484c111ed7fb4aa0332cb22d8.png" },
            { label: "Unshakeable", icon: "https://cdn.discordapp.com/assets/content/1f51d59934543176d8b585c4e5a62d77ca3677c6e26ae4da74b1b639f9091b5e.png" },
            { label: "Eternal", icon: "https://cdn.discordapp.com/assets/content/8a62ba720addf7584d3e7f82170104e6a2b35aea4aba5ffc7260cfd706f40c37.png" }
          ]
        },
        {
          key: "game_variety",
          label: "Game Variety",
          tiers: [
            { label: "Sampler", icon: "https://cdn.discordapp.com/assets/content/cbd75cae9bca1c49b35eb0d9c189af4c8604b4f69a1de17ae550db9f03cbd371.png" },
            { label: "Dabbler", icon: "https://cdn.discordapp.com/assets/content/c9fe2cefaf224c0fb73a5fe11476987930809fa307069deb8bbb2f0b99bac545.png" },
            { label: "Enthusiast", icon: "https://cdn.discordapp.com/assets/content/e016406cec55df228f6e4e7ee9ec5ac10cf0ccd5037c5926da5c26c44e32d374.png" },
            { label: "Ranger", icon: "https://cdn.discordapp.com/assets/content/7265bc6f9ff0a47962dafe01b6f9c8f75927392aaf48d48c3619d123d2b584f5.png" },
            { label: "Explorer", icon: "https://cdn.discordapp.com/assets/content/ffd4938d41c57d27fec0f253a54756c40add56f761c5b1471b531d838e8669db.png" },
            { label: "Adventurer", icon: "https://cdn.discordapp.com/assets/content/dcfdce8dfc254b6e8fa9cfba5dcd918f027e27554c3aa2403fe01eb319cf2194.png" },
            { label: "Voyager", icon: "https://cdn.discordapp.com/assets/content/183d6521c3696b0b42f73dd9c319307490982a5dffdc34a923b760d82b20916a.png" },
            { label: "Maverick", icon: "https://cdn.discordapp.com/assets/content/84d4695cdcbb350ad5385c06e87caf06835872135625a8bff6bac300af858412.png" },
            { label: "Polymath", icon: "https://cdn.discordapp.com/assets/content/1d8d9e3254727d1a1c01b194f2d01ade4525dc8b85c39b877af09768eaf031be.png" },
            { label: "Universalist", icon: "https://cdn.discordapp.com/assets/content/4731855cd51c1d45fd14dc088b80815ea0562a353b48db369092019fbcb44ec7.png" }
          ]
        }
      ];
      AVATAR_DECORATIONS = [
        { id: "1144307957425778779", label: "Hearts" },
        { id: "1144308196723408958", label: "Hearts Animated" },
        { id: "1212569433839636530", label: "Lofi Cafe" },
        { id: "1481387347642810480", label: "Winter" },
        { id: "1343751617362661526", label: "Magic Orb" },
        { id: "1373015260465987705", label: "Dragon" },
        { id: "1333866045303423026", label: "Ghost" },
        { id: "1144308439720394944", label: "Sakura Drift" },
        { id: "1432550258126229565", label: "Neon" },
        { id: "1462116613632426014", label: "Cyber City" },
        { id: "1462116613682757888", label: "Retro" },
        { id: "1144307629225672846", label: "Fire" },
        { id: "1341506443718688768", label: "Void" },
        { id: "1447654090640330763", label: "Celestial" },
        { id: "1483857762890022923", label: "Snowy" },
        { id: "1479561706672885811", label: "Ice" },
        { id: "1212569856189407352", label: "Cozy" },
        { id: "1485784028710830242", label: "New Year" },
        { id: "1341506444150702080", label: "Abyss" },
        { id: "1232071712695386162", label: "Spring" },
        { id: "1220514048068812901", label: "Summer" },
        { id: "1427463138634109026", label: "Autumn" },
        { id: "1341506443865489408", label: "Darkness" },
        { id: "1144003752978829455", label: "Flaming Sword" },
        { id: "1144006094134456352", label: "Magical Potion" },
        { id: "1144046002110738634", label: "Fairy Sprites" },
        { id: "1144048390594908212", label: "Wizard's Staff" },
        { id: "1144048977138946230", label: "Glowing Runes" },
        { id: "1144049316009353338", label: "Defensive Shield" },
        { id: "1144049603109470370", label: "Skull Medallion" },
        { id: "1144049924397334651", label: "Treasure and Key" },
        { id: "1207047014769234001", label: "Fire Element" },
        { id: "1207047597294886923", label: "Water" },
        { id: "1207047808838799410", label: "Air" },
        { id: "1207048049571139584", label: "Earth" },
        { id: "1207048289610899526", label: "Lightning" },
        { id: "1207048656289534022", label: "Balance" },
        { id: "1232070870093008937", label: "Stardust" },
        { id: "1232071157746765906", label: "Black Hole" },
        { id: "1232071712695386162", label: "Constellations" },
        { id: "1232072121950146560", label: "Solar Orbit" },
        { id: "1232072520249643028", label: "UFO" },
        { id: "1232072859485208687", label: "Astronaut Helmet" },
        { id: "1197344326133502032", label: "Glitch" },
        { id: "1197344396983664670", label: "Cybernetic" },
        { id: "1197344575832981605", label: "Digital Sunrise" },
        { id: "1197344636558114986", label: "Implant" }
      ];
      CollectibleType = {
        AVATAR_DECORATION: 0,
        PROFILE_EFFECT: 1,
        NAMEPLATE: 2,
        PROFILE_FRAME: 3
      };
    }
  });

  // src/connections.ts
  function platformOf(type) {
    return CONNECTION_PLATFORMS.find((p) => p.type === type) ?? { type, label: type, placeholder: "" };
  }
  function connectionId(type) {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto)
      return `${type}-${crypto.randomUUID()}`;
    return `${type}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  }
  function isSafeConnectionUrl(value) {
    if (value.length > 2048)
      return false;
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }
  function fromUrl(raw) {
    const value = raw.trim();
    if (!value || value.length > 2048)
      return null;
    if (/^https?:\/\/\S+\.\S/i.test(value))
      return value;
    if (/^www\.\S+\.\S/i.test(value))
      return `https://${value}`;
    if (/^[^\s/?#]+\.[^\s/?#]+\//.test(value))
      return `https://${value}`;
    return null;
  }
  function youtubeUrl(raw) {
    const value = raw.trim();
    const url = fromUrl(value);
    if (url)
      return url;
    if (/^UC[\w-]{22}$/.test(value))
      return `https://www.youtube.com/channel/${encode(value)}`;
    return `https://www.youtube.com/@${encode(stripAt(value))}`;
  }
  function spotifyUrl(raw) {
    const value = raw.trim();
    const url = fromUrl(value);
    if (url)
      return url;
    return `https://open.spotify.com/user/${encode(value.replace(/^spotify:user:/i, ""))}`;
  }
  function steamUrl(raw) {
    const value = raw.trim();
    const url = fromUrl(value);
    if (url)
      return url;
    if (/^\d{17}$/.test(value))
      return `https://steamcommunity.com/profiles/${value}`;
    return `https://steamcommunity.com/id/${encode(stripSlashes(value))}`;
  }
  function robloxUrl(raw) {
    const value = raw.trim();
    const url = fromUrl(value);
    if (url)
      return url;
    if (/^\d{5,17}$/.test(value))
      return `https://www.roblox.com/users/${value}/profile`;
    return `https://www.roblox.com/users/profile?username=${encode(value)}`;
  }
  function blueskyUrl(raw) {
    const value = raw.trim();
    const url = fromUrl(value);
    if (url)
      return url;
    const id = stripAt(value);
    return `https://bsky.app/profile/${encode(id).replace(/%3A/gi, ":")}`;
  }
  function mastodonUrl(raw) {
    const value = raw.trim();
    const url = fromUrl(value);
    if (url)
      return url;
    let match = /^@?([^@\s/]+)@([^@\s/]+)$/.exec(value);
    if (match)
      return `https://${match[2]}/@${encode(match[1])}`;
    match = /^([^@\s/]+)\/@?([^@\s/]+)$/.exec(value);
    if (match)
      return `https://${match[1]}/@${encode(match[2])}`;
    return "";
  }
  function redditUrl(raw) {
    const value = raw.trim();
    const url = fromUrl(value);
    if (url)
      return url;
    const name = stripAt(value).replace(/^\/?u\//i, "").replace(/^\/?user\//i, "").replace(/^\/+|\/+$/g, "");
    return `https://www.reddit.com/user/${encode(name)}`;
  }
  function domainUrl(raw) {
    const value = raw.trim();
    if (/^https?:\/\/\S+\.\S/i.test(value))
      return value;
    if (/^https?:\/\//i.test(value))
      return "";
    const cleaned = value.replace(/^\/+/, "");
    if (!cleaned)
      return "";
    return `https://${cleaned}${cleaned.includes("/") ? "" : "/"}`;
  }
  function epicUrl(raw) {
    const value = raw.trim();
    const url = fromUrl(value);
    if (url)
      return url;
    if (/^[0-9a-f]{32}$/i.test(value))
      return `https://store.epicgames.com/u/${value}`;
    return "";
  }
  function riotSearchUrl(raw) {
    const value = raw.trim();
    const url = fromUrl(value);
    if (url)
      return url;
    if (!value)
      return "";
    return `https://www.op.gg/summoners/search?q=${encode(value)}`;
  }
  function connectionUrl(connection) {
    const override = connection.url?.trim();
    if (override && isSafeConnectionUrl(override))
      return override;
    const raw = connection.accountId?.trim() || connection.name?.trim();
    if (!raw)
      return "";
    switch (connection.type) {
      case "bluesky":
        return blueskyUrl(raw);
      case "bungie":
        return fromUrl(raw) ?? `https://www.bungie.net/en/Search?q=${encode(raw)}`;
      case "crunchyroll":
        return fromUrl(raw) ?? `https://www.crunchyroll.com/user/${encode(raw)}`;
      case "domain":
        return domainUrl(raw);
      case "ebay":
        return fromUrl(raw) ?? `https://www.ebay.com/usr/${encode(stripAt(raw))}`;
      case "epicgames":
        return epicUrl(raw);
      case "facebook":
        return fromUrl(raw) ?? `https://www.facebook.com/${encode(stripAt(raw))}`;
      case "github":
        return fromUrl(raw) ?? `https://github.com/${encode(stripAt(raw))}`;
      case "instagram":
        return fromUrl(raw) ?? `https://www.instagram.com/${encode(stripAt(raw))}`;
      case "leagueoflegends":
      case "riotgames":
        return riotSearchUrl(raw);
      case "mastodon":
        return mastodonUrl(raw);
      case "paypal":
        return fromUrl(raw) ?? `https://www.paypal.me/${encode(raw)}`;
      case "playstation":
        return fromUrl(raw) ?? `https://profile.playstation.com/${encode(stripAt(raw))}`;
      case "reddit":
        return redditUrl(raw);
      case "roblox":
        return robloxUrl(raw);
      case "spotify":
        return spotifyUrl(raw);
      case "steam":
        return steamUrl(raw);
      case "tiktok":
        return fromUrl(raw) ?? `https://www.tiktok.com/@${encode(stripAt(raw))}`;
      case "twitch":
        return fromUrl(raw) ?? `https://www.twitch.tv/${encode(stripAt(raw))}`;
      case "twitter":
        return fromUrl(raw) ?? `https://x.com/${encode(stripAt(raw))}`;
      case "xbox":
        return fromUrl(raw) ?? `https://account.xbox.com/en-us/profile?gamertag=${encode(raw)}`;
      case "youtube":
        return youtubeUrl(raw);
      default:
        return "";
    }
  }
  function buildConnectedAccounts(data, existing) {
    const connections = Array.isArray(data.connections) ? data.connections.filter((c) => c.enabled && CONNECTION_TYPES.has(c.type)) : [];
    const hideReal = data.hideRealConnections === true;
    if (!connections.length && !hideReal)
      return null;
    const real = hideReal ? [] : Array.isArray(existing) ? existing.filter((connection) => !connection?.__cpFake && !connection?.metadata?.__cpFake) : [];
    const usedIds = /* @__PURE__ */ new Set();
    for (const connection of real) {
      if (connection && typeof connection === "object" && typeof connection.id === "string")
        usedIds.add(connection.id);
    }
    return [
      ...real,
      ...connections.map((connection) => {
        const accountId = connection.accountId?.trim() || connection.name?.trim();
        const baseId = accountId || connection.id;
        let id = baseId;
        for (let n = 2; usedIds.has(id); n++)
          id = `${baseId}-${n}`;
        usedIds.add(id);
        const url = connectionUrl(connection);
        return {
          __cpFake: true,
          type: connection.type,
          id,
          name: connection.name?.trim() || platformOf(connection.type).label,
          verified: connection.verified === true,
          visibility: 1,
          showActivity: false,
          show_activity: false,
          friendSync: false,
          friend_sync: false,
          metadataVisibility: 0,
          metadata_visibility: 0,
          twoWayLink: false,
          two_way_link: false,
          metadata: { __cpFake: true, ...url ? { __cpUrl: url } : {} },
          ...url ? { url } : {}
        };
      })
    ];
  }
  function installConnectionLinkPatch() {
    const unpatches5 = [];
    try {
      const registry = platforms();
      if (!registry?.get)
        return () => {
        };
      for (const type of LINK_PATCH_TYPES) {
        try {
          const platform = registry.get(type);
          if (typeof platform?.getPlatformUserUrl !== "function")
            continue;
          unpatches5.push(v.patcher.instead("getPlatformUserUrl", platform, function([connection], original) {
            const url = typeof connection?.url === "string" ? connection.url : connection?.metadata?.__cpUrl;
            if (typeof url === "string" && url)
              return url;
            if (connection?.__cpFake || connection?.metadata?.__cpFake)
              return void 0;
            return typeof original === "function" ? original.call(this, connection) : void 0;
          }));
        } catch {
        }
      }
    } catch {
    }
    return () => {
      for (const off of unpatches5.splice(0))
        off();
    };
  }
  var MAX_CONNECTIONS, CONNECTION_PLATFORMS, CONNECTION_TYPES, encode, stripAt, stripSlashes, LINK_PATCH_TYPES, platforms;
  var init_connections = __esm({
    "src/connections.ts"() {
      "use strict";
      init_v();
      MAX_CONNECTIONS = 20;
      CONNECTION_PLATFORMS = [
        { type: "battlenet", label: "Battle.net", placeholder: "Name#1234" },
        { type: "bluesky", label: "Bluesky", placeholder: "name.bsky.social" },
        { type: "bungie", label: "Bungie.net", placeholder: "Name#1234" },
        { type: "crunchyroll", label: "Crunchyroll", placeholder: "username" },
        { type: "domain", label: "Domain", placeholder: "example.com" },
        { type: "ebay", label: "eBay", placeholder: "username" },
        { type: "epicgames", label: "Epic Games", placeholder: "32-character account ID or URL" },
        { type: "facebook", label: "Facebook", placeholder: "username" },
        { type: "github", label: "GitHub", placeholder: "username" },
        { type: "instagram", label: "Instagram", placeholder: "username" },
        { type: "leagueoflegends", label: "League of Legends", placeholder: "Name#TAG" },
        { type: "mastodon", label: "Mastodon", placeholder: "@user@instance" },
        { type: "paypal", label: "PayPal", placeholder: "username" },
        { type: "playstation", label: "PlayStation", placeholder: "Online ID" },
        { type: "reddit", label: "Reddit", placeholder: "username" },
        { type: "riotgames", label: "Riot Games", placeholder: "Name#TAG" },
        { type: "roblox", label: "Roblox", placeholder: "username or ID" },
        { type: "spotify", label: "Spotify", placeholder: "username or URL" },
        { type: "steam", label: "Steam", placeholder: "vanity or 64-bit ID" },
        { type: "tiktok", label: "TikTok", placeholder: "username" },
        { type: "twitch", label: "Twitch", placeholder: "username" },
        { type: "twitter", label: "X (Twitter)", placeholder: "username" },
        { type: "xbox", label: "Xbox", placeholder: "gamertag" },
        { type: "youtube", label: "YouTube", placeholder: "@handle, channel ID, or URL" }
      ];
      CONNECTION_TYPES = new Set(CONNECTION_PLATFORMS.map((p) => p.type));
      encode = (value) => encodeURIComponent(value);
      stripAt = (value) => value.trim().replace(/^@+/, "");
      stripSlashes = (value) => value.trim().replace(/^\/+|\/+$/g, "");
      LINK_PATCH_TYPES = [...CONNECTION_TYPES, "twitter_legacy"];
      platforms = () => props("isSupported", "getByUrl");
    }
  });

  // src/tagEngine.ts
  var tagEngine_exports = {};
  __export(tagEngine_exports, {
    buildFakePrimaryGuild: () => buildFakePrimaryGuild,
    getFakeTag: () => getFakeTag,
    setFakeTag: () => setFakeTag,
    startTagEngine: () => startTagEngine
  });
  function setFakeTag(next) {
    const changed = current.tag !== next?.tag || current.badge !== next?.badge || current.guildId !== next?.guildId;
    current = next ?? {};
    if (changed)
      notifyUpdate();
  }
  function getFakeTag() {
    return current;
  }
  function buildFakePrimaryGuild() {
    const tag = (current.tag ?? "").trim();
    if (!tag)
      return null;
    const guildId = (current.guildId ?? "").trim();
    return {
      tag: tag.slice(0, 5).toUpperCase(),
      badge: (current.badge ?? "").trim() || null,
      identityEnabled: true,
      // Where the tag click leads. An empty id hides the click instead of sending you somewhere that doesn't exist
      identityGuildId: /^\d{5,25}$/.test(guildId) ? guildId : "0",
      id: /^\d{5,25}$/.test(guildId) ? guildId : "0"
    };
  }
  function wrapUser(user) {
    if (!user)
      return user;
    const fake = buildFakePrimaryGuild();
    if (!fake)
      return user;
    const fakeKey = `${fake.tag}\0${fake.badge ?? ""}\0${fake.identityGuildId}`;
    if (user === lastSourceUser && fakeKey === lastFakeKey)
      return lastWrappedUser;
    const wrapped = Object.create(Object.getPrototypeOf(user));
    for (const key of Object.getOwnPropertyNames(user)) {
      const desc = Object.getOwnPropertyDescriptor(user, key);
      if (desc)
        Object.defineProperty(wrapped, key, desc);
    }
    wrapped.primaryGuild = fake;
    lastSourceUser = user;
    lastFakeKey = fakeKey;
    lastWrappedUser = wrapped;
    return wrapped;
  }
  function notifyUpdate() {
    try {
      const me = store("UserStore")?.getCurrentUser?.();
      if (me)
        dispatcher().dispatch({ type: "USER_UPDATE", user: me });
    } catch {
    }
  }
  function startTagEngine() {
    if (started)
      return () => {
      };
    started = true;
    const users = store("UserStore");
    if (typeof users?.getCurrentUser === "function") {
      unpatches.push(v.patcher.after("getCurrentUser", users, (_args, user) => {
        if (!user || user.__cp_isClone)
          return wrapUser(user);
        return wrapUser(user);
      }));
    }
    if (typeof users?.getUser === "function") {
      unpatches.push(v.patcher.after("getUser", users, ([id], user) => {
        if (!user || id !== myId())
          return user;
        return wrapUser(user);
      }));
    }
    notifyUpdate();
    return () => {
      started = false;
      for (const off of unpatches.splice(0)) {
        try {
          off();
        } catch {
        }
      }
      lastSourceUser = null;
      lastWrappedUser = null;
      notifyUpdate();
    };
  }
  var current, lastSourceUser, lastFakeKey, lastWrappedUser, unpatches, started;
  var init_tagEngine = __esm({
    "src/tagEngine.ts"() {
      "use strict";
      init_v();
      init_v();
      current = {};
      lastSourceUser = null;
      lastFakeKey = "";
      lastWrappedUser = null;
      unpatches = [];
      started = false;
    }
  });

  // src/store.ts
  var store_exports = {};
  __export(store_exports, {
    accountData: () => accountData,
    bumpDataVersion: () => bumpDataVersion,
    currentSharable: () => currentSharable,
    dataVersion: () => dataVersion,
    getProfileDataFor: () => getProfileDataFor,
    isSavedHere: () => isSavedHere,
    layoutOf: () => layoutOf,
    loadSaved: () => loadSaved,
    presetsOf: () => presetsOf,
    repair: () => repair,
    resetAccount: () => resetAccount,
    saveAccount: () => saveAccount,
    saveLayout: () => saveLayout2,
    saved: () => saved,
    setChangeHandler: () => setChangeHandler,
    setPresets: () => setPresets,
    setSharedProfiles: () => setSharedProfiles,
    syncFromStorage: () => syncFromStorage
  });
  function setChangeHandler(handler) {
    onChange = handler;
  }
  function syncFromStorage() {
    accounts = plain(saved.accounts ?? {});
    enabled = plain(saved.enabled ?? {});
    version++;
  }
  async function loadSaved() {
    const storage = await v.plugin.storage;
    const mine = storage.customProfile;
    saved.accounts = mine?.accounts && typeof mine.accounts === "object" ? mine.accounts : {};
    saved.enabled = mine?.enabled && typeof mine.enabled === "object" ? mine.enabled : {};
    saved.presets = mine?.presets && typeof mine.presets === "object" ? mine.presets : {};
    saved.layouts = mine?.layouts && typeof mine.layouts === "object" ? mine.layouts : {};
    syncFromStorage();
  }
  function persist() {
    const storage = v.plugin.storage;
    storage.customProfile = {
      accounts: plain(saved.accounts),
      enabled: plain(saved.enabled),
      presets: plain(saved.presets),
      layouts: plain(saved.layouts)
    };
  }
  function setSharedProfiles(resolver) {
    sharedProfileOf = resolver;
  }
  function bumpDataVersion() {
    version++;
  }
  function getProfileDataFor(userId) {
    if (!userId)
      return null;
    if (enabled[userId]) {
      const data = accounts[userId];
      return hasAnyCustomData(data) ? data : null;
    }
    if (userId === myId())
      return null;
    return sharedProfileOf(userId);
  }
  function currentSharable() {
    const id = myId();
    if (!id)
      return null;
    return { id, data: enabled[id] && hasAnyCustomData(accounts[id]) ? plain(accounts[id]) : null };
  }
  function saveAccount(id, data) {
    saved.accounts = { ...plain(saved.accounts ?? {}), [id]: plain(data) };
    saved.enabled = { ...plain(saved.enabled ?? {}), [id]: true };
    persist();
    syncFromStorage();
    onChange();
  }
  function resetAccount(id) {
    const nextAccounts = plain(saved.accounts ?? {});
    const nextEnabled = plain(saved.enabled ?? {});
    delete nextAccounts[id];
    delete nextEnabled[id];
    saved.accounts = nextAccounts;
    saved.enabled = nextEnabled;
    persist();
    syncFromStorage();
    onChange();
  }
  function repair() {
    syncFromStorage();
    onChange();
  }
  function setPresets(id, list) {
    saved.presets = { ...plain(saved.presets ?? {}), [id]: plain(list) };
    persist();
  }
  function saveLayout2(id, layout2) {
    saved.layouts = { ...plain(saved.layouts ?? {}), [id]: plain(layout2) };
    persist();
  }
  var EMPTY, saved, plain, accounts, enabled, version, onChange, dataVersion, sharedProfileOf, isSavedHere, accountData, presetsOf, layoutOf;
  var init_store = __esm({
    "src/store.ts"() {
      "use strict";
      init_data();
      init_v();
      EMPTY = { accounts: {}, enabled: {}, presets: {}, layouts: {} };
      saved = { ...EMPTY };
      plain = (value) => JSON.parse(JSON.stringify(value ?? {}));
      accounts = {};
      enabled = {};
      version = 0;
      onChange = () => {
      };
      dataVersion = () => version;
      sharedProfileOf = () => null;
      isSavedHere = (userId) => !!userId && !!enabled[userId];
      accountData = (id) => plain(accounts[id] ?? {});
      presetsOf = (id) => {
        const presets = saved.presets?.[id];
        return Array.isArray(presets) ? plain(presets) : [];
      };
      layoutOf = (id) => id && plain(saved.layouts?.[id]) || {};
    }
  });

  // src/serverEngine.ts
  var serverEngine_exports = {};
  __export(serverEngine_exports, {
    cleanLarp: () => cleanLarp,
    editableGuilds: () => editableGuilds,
    forgetRemoteGuild: () => forgetRemoteGuild,
    getServerLarps: () => getServerLarps,
    hasLarp: () => hasLarp,
    isRemoteGuild: () => isRemoteGuild,
    refresh: () => refresh,
    resolveGuild: () => resolveGuild,
    setLarp: () => setLarp,
    setServerLarps: () => setServerLarps,
    startServerEngine: () => startServerEngine,
    toCount: () => toCount
  });
  function cleanLarp(merged) {
    return {
      partner: merged.partner || void 0,
      verified: merged.verified || void 0,
      boostLevel: merged.boostLevel,
      boostCount: merged.boostCount,
      name: merged.name,
      iconUrl: merged.iconUrl,
      bannerUrl: merged.bannerUrl,
      members: merged.members,
      online: merged.online
    };
  }
  function setServerLarps(next) {
    looks = { ...next };
    larpVersion++;
    if (syncing)
      syncing();
    refresh();
  }
  function getServerLarps() {
    return looks;
  }
  function setLarp(guildId, change) {
    if (!SNOWFLAKE.test(guildId))
      return looks;
    const entry = cleanLarp({ ...looks[guildId], ...change });
    const servers = { ...looks };
    if (hasLarp(entry))
      servers[guildId] = entry;
    else
      delete servers[guildId];
    looks = servers;
    larpVersion++;
    refresh();
    return servers;
  }
  function displayGuild(source) {
    try {
      if (!source || typeof source !== "object")
        return source;
      const real = originalGuild(source);
      const larp = larpFor(real.id);
      if (!larp)
        return source;
      const hit = guildCache.get(real);
      if (hit?.version === larpVersion)
        return hit.value;
      const overrides = {};
      const features = featuresWith(real.features, larp);
      if (features !== real.features)
        overrides.features = features;
      if (larp.boostLevel != null)
        overrides.premiumTier = larp.boostLevel;
      if (larp.boostCount != null) {
        overrides.premiumSubscriberCount = larp.boostCount;
        overrides.premiumSubscriptionCount = larp.boostCount;
      }
      if (larp.name)
        overrides.name = larp.name;
      if (larp.iconUrl)
        overrides.icon = LARP_GUILD_HASH;
      if (larp.bannerUrl)
        overrides.banner = LARP_GUILD_HASH;
      if (larp.members != null) {
        overrides.approximateMemberCount = larp.members;
        overrides.approximate_member_count = larp.members;
        overrides.memberCount = larp.members;
        overrides.member_count = larp.members;
      }
      if (larp.online != null) {
        overrides.approximatePresenceCount = larp.online;
        overrides.approximate_presence_count = larp.online;
        overrides.presenceCount = larp.online;
        overrides.presence_count = larp.online;
      }
      if (!Object.keys(overrides).length)
        return source;
      const value = Object.assign(Object.create(Object.getPrototypeOf(real)), real, overrides);
      Object.defineProperty(value, ORIGINAL, { value: real, enumerable: false });
      guildCache.set(real, { version: larpVersion, value });
      return value;
    } catch {
      return source;
    }
  }
  function displayRecord(record) {
    try {
      if (!record || typeof record !== "object" || !Object.keys(looks).length)
        return record;
      return keepValue(recordCache, record, () => {
        const out = {};
        for (const [id, guild] of Object.entries(record))
          out[id] = displayGuild(originalGuild(guild));
        return out;
      });
    } catch {
      return record;
    }
  }
  function displayList(list) {
    try {
      if (!Array.isArray(list) || !Object.keys(looks).length)
        return list;
      return keepValue(listCache, list, () => list.map((guild) => displayGuild(originalGuild(guild))));
    } catch {
      return list;
    }
  }
  function profileOverrides(profile, larp) {
    const out = {};
    const features = featuresWith(profile?.features, larp);
    if (features !== profile?.features)
      out.features = features;
    if (larp.boostLevel != null) {
      out.premiumTier = larp.boostLevel;
      out.premium_tier = larp.boostLevel;
    }
    if (larp.boostCount != null) {
      out.premiumSubscriberCount = larp.boostCount;
      out.premium_subscription_count = larp.boostCount;
      out.premiumSubscriptionCount = larp.boostCount;
    }
    if (larp.name)
      out.name = larp.name;
    if (larp.iconUrl)
      out.icon = LARP_GUILD_HASH;
    if (larp.bannerUrl)
      out.banner = LARP_GUILD_HASH;
    if (larp.members != null) {
      out.memberCount = larp.members;
      out.member_count = larp.members;
    }
    if (larp.online != null) {
      out.onlineCount = larp.online;
      out.online_count = larp.online;
    }
    return out;
  }
  function displayProfile(profile, guildId) {
    try {
      const larp = larpFor(guildId);
      if (!larp)
        return profile;
      const overrides = profileOverrides(profile, larp);
      if (!Object.keys(overrides).length)
        return profile;
      if (!profile || typeof profile !== "object") {
        const cached = bareProfileCache.get(guildId);
        if (cached?.version === larpVersion)
          return cached.value;
        const value = { ...overrides };
        bareProfileCache.set(guildId, { version: larpVersion, value });
        return value;
      }
      return keepValue(profileCache, profile, () => ({ ...profile, ...overrides }));
    } catch {
      return profile;
    }
  }
  function displayInvite(invite) {
    try {
      const guildId = invite?.guild?.id;
      const larp = larpFor(guildId);
      if (!larp || !invite || typeof invite !== "object")
        return invite;
      return keepValue(inviteCache, invite, () => {
        const out = { ...invite };
        if (invite.guild && typeof invite.guild === "object")
          out.guild = displayGuild(originalGuild(invite.guild));
        if (larp.members != null)
          out.approximate_member_count = larp.members;
        if (larp.online != null)
          out.approximate_presence_count = larp.online;
        return out;
      });
    } catch {
      return invite;
    }
  }
  function displayMemberList(props_) {
    try {
      const guildId = props_?.guildId;
      const larp = larpFor(guildId);
      if (!larp || larp.members == null && larp.online == null)
        return props_;
      const groups = props_?.groups;
      if (!Array.isArray(groups))
        return props_;
      return keepValue(memberListCache, props_, () => {
        const counts = /* @__PURE__ */ new Map();
        const onlineGroups = groups.filter((g) => g?.id !== "offline");
        if (larp.online != null && groups.some((g) => g?.id === "online")) {
          const underRoles = onlineGroups.filter((g) => g?.id !== "online").reduce((sum, g) => sum + (Number(g?.count) || 0), 0);
          counts.set("online", Math.max(larp.online - underRoles, 0));
        }
        if (larp.members != null && groups.some((g) => g?.id === "offline")) {
          const online = onlineGroups.reduce((sum, g) => sum + (counts.get(g?.id ?? "") ?? (Number(g?.count) || 0)), 0);
          counts.set("offline", Math.max(larp.members - online, 0));
        }
        if (!counts.size)
          return props_;
        const fix = (item) => item && typeof item === "object" && counts.has(item.id) && typeof item.count === "number" ? { ...item, count: counts.get(item.id) } : item;
        return {
          ...props_,
          groups: groups.map(fix),
          rows: Array.isArray(props_.rows) ? props_.rows.map((row) => row?.type === "GROUP" ? fix(row) : row) : props_.rows
        };
      });
    } catch {
      return props_;
    }
  }
  function toGuildLike(raw, guildId) {
    return {
      id: guildId,
      name: raw?.name ?? `Server ${guildId}`,
      icon: raw?.icon ?? null,
      banner: raw?.banner ?? null,
      splash: raw?.splash ?? null,
      description: raw?.description ?? "",
      features: new Set(Array.isArray(raw?.features) ? raw.features : []),
      premiumTier: raw?.premium_tier ?? raw?.premiumTier ?? 0,
      premiumSubscriberCount: raw?.premium_subscription_count ?? raw?.premiumSubscriberCount ?? 0,
      approximateMemberCount: raw?.approximate_member_count ?? raw?.memberCount ?? 0,
      approximatePresenceCount: raw?.approximate_presence_count ?? raw?.presenceCount ?? 0,
      vanityUrlCode: raw?.vanity_url_code ?? null,
      ownerId: raw?.owner_id ?? null,
      acronym: acronymOf(raw?.name ?? ""),
      roles: raw?.roles ?? [],
      emojis: raw?.emojis ?? []
    };
  }
  async function resolveGuild(guildId) {
    if (!SNOWFLAKE.test(guildId))
      return null;
    const joined = store("GuildStore")?.getGuild?.(guildId);
    if (joined)
      return originalGuild(joined);
    const existing = remoteGuilds.get(guildId);
    if (existing)
      return existing;
    const inFlight = remoteGuildFetches.get(guildId);
    if (inFlight)
      return inFlight;
    const fetch = (async () => {
      try {
        const raw = await api("get", `/guilds/${guildId}/preview`);
        const guild = toGuildLike(raw, guildId);
        remoteGuilds.set(guildId, guild);
        return guild;
      } catch {
      }
      try {
        const raw = await api("get", `/guilds/${guildId}?with_counts=true`);
        const guild = toGuildLike(raw, guildId);
        remoteGuilds.set(guildId, guild);
        return guild;
      } catch {
      }
      return null;
    })();
    remoteGuildFetches.set(guildId, fetch);
    try {
      return await fetch;
    } finally {
      remoteGuildFetches.delete(guildId);
    }
  }
  function forgetRemoteGuild(guildId) {
    remoteGuilds.delete(guildId);
    const next = { ...looks };
    delete next[guildId];
    looks = next;
    larpVersion++;
    refresh();
  }
  function editableGuilds() {
    const joined = Object.values(store("GuildStore")?.getGuilds?.() ?? {}).map(originalGuild);
    const ids = new Set(joined.map((guild) => guild.id));
    const remotes = [...remoteGuilds.values()].filter((guild) => !ids.has(guild.id));
    return [...joined, ...remotes];
  }
  function guardGuildBody(body, guildId) {
    const larp = larpFor(guildId);
    if (!body || typeof body !== "object" || !larp)
      return body;
    const real = originalGuild(store("GuildStore")?.getGuild?.(guildId) ?? {});
    const out = { ...body };
    let changed = false;
    if (larp.name && out.name === larp.name) {
      out.name = real?.name;
      changed = true;
    }
    for (const key of ["icon", "banner"]) {
      if (out[key] === LARP_GUILD_HASH) {
        out[key] = real?.[key] ?? null;
        changed = true;
      }
    }
    if (Array.isArray(out.features) && (larp.partner || larp.verified)) {
      const realFeatures = real?.features instanceof Set ? real.features : new Set(Array.isArray(real?.features) ? real.features : []);
      const filtered = out.features.filter((feature) => typeof feature !== "string" || !(feature === "VERIFIED" || feature === "PARTNERED") || realFeatures.has(feature));
      if (filtered.length !== out.features.length) {
        out.features = filtered;
        changed = true;
      }
    }
    return changed ? out : body;
  }
  function refresh() {
    emitStores(["GuildStore", "GuildSettingsStore", "GuildMemberCountStore", "GuildProfileStore", "InviteStore", "ChannelMemberStore"]);
  }
  function startServerEngine() {
    if (started2)
      return () => {
      };
    started2 = true;
    syncing = () => {
    };
    const guilds = store("GuildStore");
    if (typeof guilds?.getGuild !== "function") {
      console.warn("[CustomProfile] Discord's server store wasn't found; server looks are off");
      return () => {
      };
    }
    wrap(guilds, "getGuild", ([id], guild) => {
      if (guild)
        return displayGuild(originalGuild(guild));
      const remote = typeof id === "string" ? remoteGuilds.get(id) : void 0;
      return remote ? displayGuild(remote) : guild;
    });
    wrap(guilds, "getGuilds", (_args, all) => displayRecord(all));
    wrap(guilds, "getGuildsArray", (_args, all) => displayList(all));
    const settingsStore = store("GuildSettingsStore");
    wrap(settingsStore, "getGuild", (_args, guild) => guild ? displayGuild(originalGuild(guild)) : guild);
    const countStore = store("GuildMemberCountStore");
    wrap(countStore, "getMemberCount", ([id], count) => larpFor(id)?.members ?? count);
    wrap(countStore, "getOnlineCount", ([id], count) => larpFor(id)?.online ?? count);
    wrap(countStore, "getMemberCounts", (_args, all) => {
      if (!all || typeof all !== "object" || !Object.keys(looks).length)
        return all;
      const overrides = Object.entries(looks).filter(([, larp]) => larp.members != null);
      if (!overrides.length)
        return all;
      return keepValue(memberCountsCache, all, () => ({
        ...all,
        ...Object.fromEntries(overrides.map(([id, larp]) => [id, larp.members]))
      }));
    });
    wrap(countStore, "getMemberCounts", (_args, all) => {
      if (!all || typeof all !== "object" || !Object.keys(looks).length)
        return all;
      const changed = Object.entries(looks).filter(([, larp]) => larp.members != null);
      if (!changed.length)
        return all;
      return keepValue(memberCountsCache, all, () => {
        const copy = { ...all };
        for (const [id, larp] of changed)
          copy[id] = larp.members;
        return copy;
      });
    });
    const profileStore = store("GuildProfileStore");
    wrap(profileStore, "getProfile", ([id], profile) => displayProfile(profile, id));
    const inviteStore = store("InviteStore");
    wrap(inviteStore, "getInvite", (_args, invite) => displayInvite(invite));
    wrap(inviteStore, "getInvites", (_args, invites) => Array.isArray(invites) ? invites.map(displayInvite) : invites);
    const memberListStore = store("ChannelMemberStore");
    wrap(memberListStore, "getProps", (_args, props_) => displayMemberList(props_));
    const images = props("getGuildIconURL");
    for (const holder of /* @__PURE__ */ new Set([images, props("getGuildBannerURL")])) {
      if (!holder)
        continue;
      patchUrl(holder, "getGuildIconURL", false, (arg) => iconUrlOf(idOf(arg)));
      patchUrl(holder, "getGuildIconSource", true, (arg) => iconUrlOf(idOf(arg)));
      patchUrl(holder, "getGuildBannerURL", false, (arg) => bannerUrlOf(idOf(arg)));
      patchUrl(holder, "getGuildBannerSource", true, (arg) => bannerUrlOf(idOf(arg)));
    }
    const mod = http();
    for (const holder of new Set([mod, mod?.HTTP].filter((x) => x && typeof x === "object"))) {
      if (typeof holder?.patch !== "function")
        continue;
      try {
        const off = v.patcher.instead("patch", holder, function(args, original) {
          const [request] = args;
          const id = typeof request === "object" ? guildTarget(request?.url) : void 0;
          if (!id || !larpFor(id) || !request?.body || typeof request.body !== "object")
            return original.apply(this, args);
          return original.apply(this, [{ ...request, body: guardGuildBody(request.body, id) }, ...args.slice(1)]);
        });
        if (off)
          unpatches3.push(off);
      } catch (e) {
        console.warn("[CustomProfile] Discord's server saves couldn't be watched", e);
      }
    }
    refresh();
    return () => {
      started2 = false;
      for (const off of unpatches3.splice(0)) {
        try {
          off();
        } catch {
        }
      }
      setTimeout(refresh, 0);
    };
  }
  var MAX_COUNT, SNOWFLAKE, LARP_GUILD_HASH, hasLarp, toCount, looks, larpVersion, syncing, larpFor, guildCache, recordCache, listCache, profileCache, bareProfileCache, memberCountsCache, inviteCache, memberListCache, keepValue, featuresWith, ORIGINAL, originalGuild, idOf, iconUrlOf, bannerUrlOf, remoteGuilds, remoteGuildFetches, acronymOf, isRemoteGuild, guildTarget, unpatches3, started2, wrap, patchUrl;
  var init_serverEngine = __esm({
    "src/serverEngine.ts"() {
      "use strict";
      init_v();
      MAX_COUNT = 99999999;
      SNOWFLAKE = /^\d{17,20}$/;
      LARP_GUILD_HASH = "a_larpcord";
      hasLarp = (larp) => !!(larp && (larp.partner || larp.verified || larp.boostLevel != null || larp.boostCount != null || larp.name || larp.iconUrl || larp.bannerUrl || larp.members != null || larp.online != null));
      toCount = (text2) => {
        const digits = String(text2 ?? "").slice(0, 40).replace(/[^\d]/g, "");
        return digits ? Math.min(Number(digits), MAX_COUNT) : void 0;
      };
      looks = {};
      larpVersion = 0;
      syncing = null;
      larpFor = (id) => typeof id === "string" ? looks[id] : void 0;
      guildCache = /* @__PURE__ */ new WeakMap();
      recordCache = /* @__PURE__ */ new WeakMap();
      listCache = /* @__PURE__ */ new WeakMap();
      profileCache = /* @__PURE__ */ new WeakMap();
      bareProfileCache = /* @__PURE__ */ new Map();
      memberCountsCache = /* @__PURE__ */ new WeakMap();
      inviteCache = /* @__PURE__ */ new WeakMap();
      memberListCache = /* @__PURE__ */ new WeakMap();
      keepValue = (cache2, source, make) => {
        const hit = cache2.get(source);
        if (hit?.version === larpVersion)
          return hit.value;
        const value = make();
        cache2.set(source, { version: larpVersion, value });
        return value;
      };
      featuresWith = (features, larp) => {
        const extra = [];
        if (larp.partner)
          extra.push("PARTNERED");
        if (larp.verified)
          extra.push("VERIFIED");
        if (!extra.length)
          return features;
        if (Array.isArray(features))
          return [.../* @__PURE__ */ new Set([...features, ...extra])];
        const base = features instanceof Set ? [...features] : [];
        return /* @__PURE__ */ new Set([...base, ...extra]);
      };
      ORIGINAL = Symbol("larpOriginalGuild");
      originalGuild = (guild) => guild?.[ORIGINAL] ?? guild;
      idOf = (arg) => {
        if (typeof arg === "string")
          return arg;
        return arg?.id ?? arg?.guildId ?? arg?.guild_id ?? arg?.guild?.id;
      };
      iconUrlOf = (id) => typeof id === "string" ? larpFor(id)?.iconUrl : void 0;
      bannerUrlOf = (id) => typeof id === "string" ? larpFor(id)?.bannerUrl : void 0;
      remoteGuilds = /* @__PURE__ */ new Map();
      remoteGuildFetches = /* @__PURE__ */ new Map();
      acronymOf = (name) => {
        const letters = (name ?? "").split(/\s+/).map((word) => word[0]).filter(Boolean).join("");
        return (letters || name || "?").slice(0, 2);
      };
      isRemoteGuild = (guildId) => remoteGuilds.has(guildId) && !store("GuildStore")?.getGuild?.(guildId);
      guildTarget = (url) => {
        if (typeof url !== "string" || url.length > 300)
          return void 0;
        return /\/guilds\/(\d{17,20})\/?(?:\?.*)?$/.exec(url)?.[1];
      };
      unpatches3 = [];
      started2 = false;
      wrap = (store_, method, change) => {
        if (typeof store_?.[method] !== "function")
          return;
        try {
          const off = v.patcher.instead(method, store_, function(args, original) {
            const value = original.apply(this, args);
            try {
              return change(args, value);
            } catch {
              return value;
            }
          });
          if (off)
            unpatches3.push(off);
        } catch (e) {
          console.warn(`[CustomProfile] ${method} couldn't be patched`, e);
        }
      };
      patchUrl = (holder, method, source, getUrl) => {
        if (typeof holder?.[method] !== "function")
          return;
        try {
          const off = v.patcher.instead(method, holder, function(args, original) {
            const url = getUrl(args[0]);
            if (!url)
              return original.apply(this, args);
            return source ? { uri: url } : url;
          });
          if (off)
            unpatches3.push(off);
        } catch (e) {
          console.warn(`[CustomProfile] ${method} couldn't be patched`, e);
        }
      };
    }
  });

  // src/fakeDMEngine.ts
  var fakeDMEngine_exports = {};
  __export(fakeDMEngine_exports, {
    avatarUrl: () => avatarUrl,
    clearFakes: () => clearFakes,
    getChannelMembers: () => getChannelMembers,
    getCurrentDMChannel: () => getCurrentDMChannel,
    getOtherUser: () => getOtherUser,
    injectCall: () => injectCall,
    injectFakeGift: () => injectFakeGift,
    injectMessage: () => injectMessage,
    receiveLocalMessage: () => receiveLocalMessage,
    restoreFakeDMs: () => restoreFakeDMs,
    scheduleFakeDMRestore: () => scheduleFakeDMRestore,
    stopFakeDMEngine: () => stopFakeDMEngine,
    toLocalInput: () => toLocalInput
  });
  function uniqueSnowflake(date) {
    const offset = _idCounter++ % 4096;
    const ms = Math.max(0, date.getTime() - 14200704e5);
    return (BigInt(ms) << 22n | BigInt(offset)).toString();
  }
  function randomSeconds(date) {
    const sec = 1 + Math.floor(Math.random() * 59);
    return new Date(date.getTime() + sec * 1e3);
  }
  function savePersisted(fakes) {
    try {
      v.plugin.storage.fakeDMs = fakes.slice(-200);
    } catch {
    }
  }
  function loadPersisted() {
    return storageFakes();
  }
  function removePersisted(channelId, ids) {
    savePersisted(loadPersisted().filter((f) => !(f.channelId === channelId && ids.has(f.snowflakeId))));
  }
  function registerFake(channelId, id) {
    if (!fakeIds.has(channelId))
      fakeIds.set(channelId, /* @__PURE__ */ new Set());
    fakeIds.get(channelId).add(id);
  }
  function clearFakes(channelId) {
    const ids = fakeIds.get(channelId);
    if (!ids?.size)
      return 0;
    let n = 0;
    for (const id of ids) {
      dispatcher().dispatch({ type: "MESSAGE_DELETE", channelId, id, mlDeleted: true });
      n++;
    }
    removePersisted(channelId, ids);
    ids.clear();
    return n;
  }
  function avatarUrl(user) {
    if (!user)
      return "";
    if (user.avatar)
      return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.webp?size=32`;
    const idx = user.discriminator && user.discriminator !== "0" ? parseInt(user.discriminator) % 5 : Number(BigInt(user.id) >> 22n) % 6;
    return `https://cdn.discordapp.com/embed/avatars/${idx}.png`;
  }
  function getCurrentDMChannel() {
    try {
      const chId = store("SelectedChannelStore")?.getChannelId?.();
      if (!chId)
        return null;
      const ch = store("ChannelStore")?.getChannel?.(chId);
      if (!ch || ch.type !== 1 && ch.type !== 3)
        return null;
      return ch;
    } catch {
      return null;
    }
  }
  function getOtherUser() {
    try {
      const ch = getCurrentDMChannel();
      if (!ch || ch.type !== 1)
        return null;
      const me = myUser();
      const otherId = ch.recipients?.find((id) => id !== me?.id);
      return otherId ? store("UserStore")?.getUser?.(otherId) ?? null : null;
    } catch {
      return null;
    }
  }
  function getChannelMembers() {
    try {
      const ch = getCurrentDMChannel();
      if (!ch)
        return [];
      const me = myUser();
      const ids = ch.recipients ?? ch.rawRecipients?.map((r) => r.id) ?? [];
      const members = [];
      if (me)
        members.push(me);
      for (const id of ids) {
        if (id === me?.id)
          continue;
        const u = store("UserStore")?.getUser?.(id);
        if (u)
          members.push(u);
      }
      return members;
    } catch {
      return [];
    }
  }
  function buildAuthor(user) {
    return {
      id: user.id,
      username: user.username,
      discriminator: user.discriminator ?? "0",
      avatar: user.avatar ?? null,
      public_flags: user.publicFlags ?? 0,
      flags: user.flags ?? 0,
      banner: user.banner ?? null,
      accent_color: null,
      global_name: user.globalName ?? user.username,
      avatar_decoration_data: user.avatarDecorationData ? { asset: user.avatarDecorationData.asset, sku_id: user.avatarDecorationData.skuId } : null,
      banner_color: null
    };
  }
  function injectMessage(channelId, author, content, date, persistedId) {
    const actualDate = persistedId ? date : randomSeconds(date);
    const id = persistedId ?? uniqueSnowflake(actualDate);
    dispatcher().dispatch({
      type: "MESSAGE_CREATE",
      channelId,
      message: {
        attachments: [],
        components: [],
        embeds: [],
        mention_roles: [],
        mentions: [],
        author: buildAuthor(author),
        channel_id: channelId,
        content,
        edited_timestamp: null,
        flags: 0,
        id,
        mention_everyone: false,
        nonce: id,
        pinned: false,
        timestamp: actualDate.toISOString(),
        tts: false,
        type: 0
      },
      optimistic: false,
      isPushNotification: false
    });
    registerFake(channelId, id);
    if (!persistedId) {
      const fakes = loadPersisted();
      fakes.push({
        type: "message",
        channelId,
        authorId: author.id,
        content,
        timestamp: actualDate.toISOString(),
        snowflakeId: id
      });
      savePersisted(fakes);
    }
  }
  function injectCall(channelId, caller, other, missed, durationSec, date, persistedId, persistedEndedTs) {
    const actualDate = persistedId ? date : randomSeconds(date);
    const id = persistedId ?? uniqueSnowflake(actualDate);
    const participants = missed ? [caller.id] : [caller.id, other.id];
    const endedDate = missed ? actualDate : persistedEndedTs ? new Date(persistedEndedTs) : new Date(actualDate.getTime() + durationSec * 1e3);
    dispatcher().dispatch({
      type: "MESSAGE_CREATE",
      channelId,
      message: {
        attachments: [],
        components: [],
        embeds: [],
        mention_roles: [],
        mentions: [],
        author: buildAuthor(caller),
        channel_id: channelId,
        content: "",
        edited_timestamp: null,
        flags: 0,
        id,
        mention_everyone: false,
        nonce: id,
        pinned: false,
        timestamp: actualDate.toISOString(),
        tts: false,
        type: 3,
        // CALL
        call: {
          participants,
          ended_timestamp: endedDate.toISOString(),
          duration: missed ? void 0 : durationSec
        }
      },
      optimistic: false,
      isPushNotification: false
    });
    registerFake(channelId, id);
    if (!persistedId) {
      const fakes = loadPersisted();
      fakes.push({
        type: "call",
        channelId,
        callerId: caller.id,
        otherId: other.id,
        missed,
        durationSec,
        timestamp: actualDate.toISOString(),
        endedTimestamp: endedDate.toISOString(),
        snowflakeId: id
      });
      savePersisted(fakes);
    }
  }
  function scheduleFakeDMRestore(enabled2) {
    const off = subscribeConnection2(() => {
      if (!enabled2())
        return;
      restoreTimer = setTimeout(() => {
        restoreTimer = null;
        restoreFakeDMs();
      }, 1200);
    });
    unsubs.push(off);
  }
  function subscribeConnection2(cb) {
    const listener = () => {
      try {
        cb();
      } catch {
      }
      dispatcher().unsubscribe("CONNECTION_OPEN", listener);
    };
    dispatcher().subscribe("CONNECTION_OPEN", listener);
    return () => dispatcher().unsubscribe("CONNECTION_OPEN", listener);
  }
  function restoreFakeDMs() {
    const fakes = loadPersisted();
    if (!fakes.length)
      return;
    const users = store("UserStore");
    for (const f of fakes) {
      if (f.type === "message") {
        const author = users?.getUser?.(f.authorId);
        if (!author)
          continue;
        injectMessage(f.channelId, author, f.content, new Date(f.timestamp), f.snowflakeId);
      } else {
        const caller = users?.getUser?.(f.callerId);
        const other = users?.getUser?.(f.otherId);
        if (!caller || !other)
          continue;
        injectCall(
          f.channelId,
          caller,
          other,
          f.missed,
          f.durationSec,
          new Date(f.timestamp),
          f.snowflakeId,
          f.endedTimestamp
        );
      }
    }
  }
  function stopFakeDMEngine() {
    for (const off of unsubs.splice(0))
      off();
    if (restoreTimer) {
      clearTimeout(restoreTimer);
      restoreTimer = null;
    }
    for (const [channelId, ids] of fakeIds) {
      for (const id of ids) {
        try {
          dispatcher().dispatch({ type: "MESSAGE_DELETE", channelId, id, mlDeleted: true });
        } catch {
        }
      }
    }
    fakeIds.clear();
    _idCounter = 0;
  }
  function toLocalInput(d) {
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  function injectFakeGift(channelId, from, kind, date) {
    const { sku, plan } = GIFTS[kind] ?? GIFTS.month;
    const code = randomCode();
    const at = date && !isNaN(date.getTime()) ? date : /* @__PURE__ */ new Date();
    const messageId = uniqueSnowflake(at);
    dispatcher().dispatch({
      type: "GIFT_CODE_RESOLVE_SUCCESS",
      giftCode: {
        code,
        sku_id: sku,
        subscription_plan_id: plan,
        application_id: NITRO_APPLICATION,
        user: { id: from.id, username: from.username, avatar: from.avatar, discriminator: from.discriminator ?? "0", global_name: from.globalName ?? null },
        uses: 0,
        max_uses: 1,
        redeemed: false,
        expires_at: new Date(Date.now() + 48 * 60 * 60 * 1e3).toISOString(),
        flags: 0
      }
    });
    dispatcher().dispatch({
      type: "MESSAGE_CREATE",
      channelId,
      message: {
        attachments: [],
        components: [],
        embeds: [],
        mention_roles: [],
        mentions: [],
        author: buildAuthor(from),
        channel_id: channelId,
        content: `https://discord.gift/${code}`,
        edited_timestamp: null,
        flags: 0,
        id: messageId,
        mention_everyone: false,
        nonce: messageId,
        pinned: false,
        timestamp: at.toISOString(),
        tts: false,
        type: 0
      },
      optimistic: false,
      isPushNotification: false
    });
    registerFake(channelId, messageId);
  }
  function receiveLocalMessage(channelId, message) {
    const receive = props("receiveMessage")?.receiveMessage ?? props("sendBotMessage");
    try {
      if (typeof receive?.receiveMessage === "function")
        receive.receiveMessage(channelId, message);
      else if (typeof receive?.sendBotMessage === "function")
        receive.sendBotMessage(channelId, message.content);
      else
        injectMessage(channelId, message.author ?? myUser(), message.content ?? "", new Date(message.timestamp ?? Date.now()));
    } catch {
      injectMessage(channelId, message.author ?? myUser(), message.content ?? "", new Date(message.timestamp ?? Date.now()));
    }
  }
  var _idCounter, storageFakes, fakeIds, unsubs, restoreTimer, NITRO_APPLICATION, GIFTS, CODE_LETTERS, randomCode;
  var init_fakeDMEngine = __esm({
    "src/fakeDMEngine.ts"() {
      "use strict";
      init_v();
      _idCounter = 0;
      storageFakes = () => {
        try {
          return Array.isArray(v.plugin.storage.fakeDMs) ? v.plugin.storage.fakeDMs : [];
        } catch {
          return [];
        }
      };
      fakeIds = /* @__PURE__ */ new Map();
      unsubs = [];
      restoreTimer = null;
      NITRO_APPLICATION = "521842831262875670";
      GIFTS = {
        month: { sku: "521847234246082599", plan: "511651880837840896" },
        year: { sku: "521847234246082599", plan: "511651885459963904" },
        basic: { sku: "978380684370378762", plan: "978380692553465866" }
      };
      CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
      randomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), (byte) => CODE_LETTERS[byte % CODE_LETTERS.length]).join("");
    }
  });

  // src/friendEngine.ts
  var friendEngine_exports = {};
  __export(friendEngine_exports, {
    addFakeFriend: () => addFakeFriend,
    clearFakeFriends: () => clearFakeFriends,
    isFakeFriend: () => isFakeFriend,
    listFakeFriends: () => listFakeFriends,
    removeFakeFriend: () => removeFakeFriend,
    startFriendEngine: () => startFriendEngine
  });
  function wrapIfThere(obj, key, wrapper) {
    if (typeof obj?.[key] !== "function")
      return false;
    try {
      const off = v.patcher.instead(key, obj, function(args, original) {
        return wrapper.call(this, original, ...args);
      });
      if (off)
        unpatches4.push(off);
      return true;
    } catch {
      return false;
    }
  }
  function patchStore() {
    const relationshipStore = store("RelationshipStore");
    if (!relationshipStore)
      return false;
    let any = false;
    any = wrapIfThere(relationshipStore, "getRelationshipType", function(original, userId) {
      const s = fakeState.get(userId);
      if (s === "accepted")
        return RELATIONSHIP_TYPE.FRIEND;
      if (s === "pending")
        return RELATIONSHIP_TYPE.INCOMING_REQUEST;
      return original.call(this, userId);
    }) || any;
    wrapIfThere(relationshipStore, "isFriend", function(original, userId) {
      if (fakeState.get(userId) === "accepted")
        return true;
      return original.call(this, userId);
    });
    wrapIfThere(relationshipStore, "getFriendIDs", function(original) {
      const real = original.call(this);
      const extra = [...fakeState.entries()].filter(([, s]) => s === "accepted").map(([id]) => id);
      return [.../* @__PURE__ */ new Set([...real, ...extra])];
    });
    wrapIfThere(relationshipStore, "getMutableRelationships", function(original) {
      const real = original.call(this);
      for (const [id, s] of fakeState) {
        if (s === "accepted")
          real.set(id, RELATIONSHIP_TYPE.FRIEND);
        if (s === "pending")
          real.set(id, RELATIONSHIP_TYPE.INCOMING_REQUEST);
      }
      return real;
    });
    return any;
  }
  function patchAcceptFriend() {
    const actions = props("acceptFriendRequest", "cancelFriendRequest");
    if (!actions || typeof actions.acceptFriendRequest !== "function")
      return false;
    return wrapIfThere(actions, "acceptFriendRequest", async function(original, arg, ...args) {
      const userId = typeof arg === "object" ? arg?.userId : arg;
      if (fakeState.get(userId) === "pending") {
        fakeState.set(userId, "accepted");
        dispatcher().dispatch({
          type: "RELATIONSHIP_UPDATE",
          relationship: { id: userId, type: RELATIONSHIP_TYPE.FRIEND, nickname: null, since: (/* @__PURE__ */ new Date()).toISOString() }
        });
        return;
      }
      return original.call(this, arg, ...args);
    });
  }
  function makeUserPayload(user) {
    return {
      id: user.id,
      username: user.username,
      global_name: user.globalName ?? user.username,
      avatar: user.avatar ?? null,
      discriminator: user.discriminator ?? "0",
      public_flags: user.publicFlags ?? 0,
      flags: user.flags ?? 0,
      bot: false
    };
  }
  function isBot(user) {
    if (!user)
      return true;
    if (user.bot === true)
      return true;
    if ((user.publicFlags ?? 0) & 1 << 19)
      return true;
    return false;
  }
  function dispatchRelationship(user, type) {
    fakeUsers.set(user.id, user);
    dispatcher().dispatch({
      type: "RELATIONSHIP_UPDATE",
      relationship: { id: user.id, type, nickname: null, since: (/* @__PURE__ */ new Date()).toISOString(), user: makeUserPayload(user) }
    });
  }
  async function loadUser(userId) {
    const userStore = store("UserStore");
    try {
      const userUtils = props("getUser", "getUserAsync");
      if (typeof userUtils?.getUserAsync === "function")
        await userUtils.getUserAsync(userId);
      else if (typeof userUtils?.getUser === "function")
        await userUtils.getUser(userId);
    } catch {
    }
    return userStore?.getUser?.(userId) ?? null;
  }
  function normalizeId(raw) {
    return raw.trim().replace(/<@!?(\d+)>/, "$1");
  }
  async function addFakeFriend(rawId, mode) {
    const userId = normalizeId(rawId);
    if (!/^\d{5,25}$/.test(userId))
      return "not-found";
    const user = await loadUser(userId);
    if (!user)
      return "not-found";
    if (isBot(user))
      return "bot";
    const state = mode === "friend" ? "accepted" : "pending";
    if (fakeState.get(userId) === state)
      return "known";
    fakeState.set(userId, state);
    fakeUsers.set(userId, user);
    if (state === "accepted") {
      dispatchRelationship(user, RELATIONSHIP_TYPE.FRIEND);
      return "added";
    }
    dispatcher().dispatch({
      type: "RELATIONSHIP_ADD",
      relationship: {
        id: user.id,
        type: RELATIONSHIP_TYPE.INCOMING_REQUEST,
        nickname: null,
        since: (/* @__PURE__ */ new Date()).toISOString(),
        user: makeUserPayload(user)
      },
      incoming: true
    });
    return "request";
  }
  function removeFakeFriend(userId) {
    if (!fakeState.has(userId))
      return false;
    fakeState.delete(userId);
    fakeUsers.delete(userId);
    try {
      dispatcher().dispatch({ type: "RELATIONSHIP_REMOVE", relationship: { id: userId } });
    } catch {
    }
    return true;
  }
  function clearFakeFriends() {
    const n = fakeState.size;
    for (const id of [...fakeState.keys()])
      removeFakeFriend(id);
    return n;
  }
  function listFakeFriends() {
    const userStore = store("UserStore");
    return [...fakeState.entries()].map(([id, state]) => {
      const user = userStore?.getUser?.(id) ?? fakeUsers.get(id);
      return { id, state, name: user?.globalName || user?.username || id };
    });
  }
  function isFakeFriend(userId) {
    return fakeState.get(normalizeId(userId));
  }
  function startFriendEngine() {
    if (started3)
      return () => {
      };
    started3 = true;
    patchStore();
    patchAcceptFriend();
    return () => {
      started3 = false;
      for (const off of unpatches4.splice(0)) {
        try {
          off();
        } catch {
        }
      }
    };
  }
  var fakeState, fakeUsers, RELATIONSHIP_TYPE, unpatches4, started3;
  var init_friendEngine = __esm({
    "src/friendEngine.ts"() {
      "use strict";
      init_v();
      fakeState = /* @__PURE__ */ new Map();
      fakeUsers = /* @__PURE__ */ new Map();
      RELATIONSHIP_TYPE = { FRIEND: 1, INCOMING_REQUEST: 3 };
      unpatches4 = [];
      started3 = false;
    }
  });

  // src/dialogs.ts
  var dialogs_exports = {};
  __export(dialogs_exports, {
    COLOR_PICKER_SHEET: () => COLOR_PICKER_SHEET,
    DATE_PICKER_SHEET: () => DATE_PICKER_SHEET,
    choose: () => choose,
    openUrl: () => openUrl,
    pickColor: () => pickColor,
    pickDate: () => pickDate,
    prompt: () => prompt,
    showText: () => showText
  });
  function components() {
    if (found)
      return found;
    const v3 = globalThis.__cpVendetta;
    const findByProps = v3.metro.findByProps.bind(v3.metro);
    const findProp = (name, alt) => {
      try {
        return findByProps(name)?.[name] ?? (alt ? findByProps(alt)?.[alt] : void 0);
      } catch {
        return void 0;
      }
    };
    found = {
      Text: findProp("Text", "LegacyText") ?? RN.Text,
      TextInput: findProp("TextInput") ?? RN.TextInput,
      Button: (() => {
        try {
          const mod = v3.metro.findByProps("Looks", "Colors", "Sizes");
          return mod?.Button ?? findProp("Button");
        } catch {
          return void 0;
        }
      })(),
      AlertModal: findProp("AlertModal"),
      AlertActionButton: findProp("AlertActionButton"),
      Stack: findProp("Stack"),
      ActionSheet: findProp("ActionSheet"),
      ActionSheetRow: findProp("ActionSheetRow"),
      BottomSheetTitleHeader: findProp("BottomSheetTitleHeader") ?? findProp("ActionSheetTitleHeader"),
      openAlert: void 0,
      dismissAlert: void 0,
      showSheet: void 0,
      hideSheet: void 0
    };
    try {
      const alerts = findByProps("openAlert", "dismissAlert");
      found.openAlert = alerts?.openAlert;
      found.dismissAlert = alerts?.dismissAlert;
    } catch {
    }
    try {
      const sheets = findByProps("openLazy", "hideActionSheet");
      found.showSheet = sheets?.openLazy;
      found.hideSheet = sheets?.hideActionSheet;
    } catch {
    }
    globalThis.__cpComponents = found;
    return found;
  }
  function PromptAlert({ options: options2 }) {
    const { Text: Text2, TextInput: TextInput2, Button: Button2, AlertModal: AlertModal2, AlertActionButton: AlertActionButton2, Stack: Stack2 } = components();
    const [value, setValue] = globalThis.__cpReact.useState(options2.initial ?? "");
    const [error, setError] = globalThis.__cpReact.useState("");
    const [busy, setBusy] = globalThis.__cpReact.useState(false);
    const React6 = globalThis.__cpReact;
    const submit = () => {
      setBusy(true);
      Promise.resolve().then(() => options2.onSubmit(value)).then(() => components().dismissAlert?.(id)).catch((e) => setError(e instanceof Error ? e.message : String(e))).finally(() => setBusy(false));
    };
    const id = `cp-prompt-${options2.__id}`;
    const inputStyle = { color: themeColor("text"), backgroundColor: themeColor("card"), borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 };
    return React6.createElement(AlertModal2 ?? RN.View, {
      title: options2.title,
      content: options2.description,
      extraContent: React6.createElement(TextInput2 ?? RN.TextInput, {
        autoFocus: true,
        multiline: options2.multiline,
        placeholder: options2.placeholder,
        keyboardType: options2.keyboardType,
        value,
        onChange: (text2) => {
          setValue(typeof text2 === "string" ? text2 : text2?.nativeEvent?.text ?? "");
          if (error)
            setError("");
        },
        onChangeText: (text2) => {
          setValue(text2);
          if (error)
            setError("");
        },
        returnKeyType: options2.multiline ? void 0 : "done",
        style: TextInput2 === RN.TextInput ? inputStyle : void 0
      }),
      actions: React6.createElement(Stack2 ?? RN.View, { spacing: 8, style: { gap: 8 } }, [
        React6.createElement(Button2 ?? RN.Text, {
          key: "save",
          loading: busy,
          text: options2.confirm ?? "Save",
          variant: "primary",
          disabled: !options2.allowEmpty && !value.trim(),
          onPress: submit
        }),
        React6.createElement(AlertActionButton2 ?? RN.Text, { key: "cancel", disabled: busy, text: "Cancel", variant: "secondary" })
      ])
    });
  }
  function prompt(options2) {
    const { openAlert } = components();
    if (typeof openAlert !== "function") {
      globalThis.__cpVendetta.ui.alerts.showInputAlert({
        title: options2.title,
        placeholder: options2.placeholder,
        initialValue: options2.initial ?? "",
        onConfirm: (value) => {
          if (!options2.allowEmpty && !value.trim())
            throw new Error("Nothing to save");
          return options2.onSubmit(value);
        }
      });
      return;
    }
    const withId = { ...options2, __id: ++promptCount };
    const id = `cp-prompt-${withId.__id}`;
    openAlert(id, () => PromptAlert({ options: withId }));
  }
  function ChooseSheet({ title, choices, onPick }) {
    const { ActionSheet: ActionSheet2, ActionSheetRow: ActionSheetRow2, BottomSheetTitleHeader: BottomSheetTitleHeader2, Text: Text2 } = components();
    const React6 = globalThis.__cpReact;
    if (!ActionSheet2) {
      return React6.createElement(
        RN.ScrollView,
        { style: { maxHeight: 480 } },
        React6.createElement(Text2 ?? RN.Text, { style: { padding: 16, fontSize: 16, fontWeight: "600", color: themeColor("text") } }, title),
        choices.map((c, i) => React6.createElement(
          RN.TouchableOpacity,
          {
            key: i,
            onPress: () => {
              components().hideSheet?.(CHOOSE_SHEET);
              setTimeout(() => onPick(c.value), 100);
            },
            style: { paddingVertical: 14, paddingHorizontal: 16, borderTopWidth: 1, borderTopColor: themeColor("border") }
          },
          React6.createElement(Text2 ?? RN.Text, { style: { fontSize: 15, color: c.danger ? themeColor("danger") : themeColor("text") } }, c.label),
          c.subLabel ? React6.createElement(Text2 ?? RN.Text, { style: { fontSize: 12, color: themeColor("sub"), marginTop: 2 } }, c.subLabel) : null
        ))
      );
    }
    return React6.createElement(
      ActionSheet2,
      null,
      BottomSheetTitleHeader2 ? React6.createElement(BottomSheetTitleHeader2, { title }) : null,
      React6.createElement(
        RN.ScrollView,
        { style: { maxHeight: 520 } },
        React6.createElement(
          ActionSheetRow2?.Group ?? RN.View,
          null,
          choices.map((c, i) => React6.createElement(ActionSheetRow2, {
            key: i,
            label: c.label,
            subLabel: c.subLabel,
            variant: c.danger ? "danger" : void 0,
            onPress: () => {
              components().hideSheet?.(CHOOSE_SHEET);
              setTimeout(() => onPick(c.value), 100);
            }
          }))
        )
      )
    );
  }
  function choose(title, choices, onPick) {
    const { showSheet } = components();
    const alert = RN.Alert?.alert;
    if (typeof alert === "function") {
      alert(title, void 0, choices.map((choice) => ({
        text: choice.label,
        style: choice.danger ? "destructive" : "default",
        onPress: () => onPick(choice.value)
      })).concat([{ text: "Cancel", style: "cancel" }]));
      return;
    }
    if (typeof showSheet !== "function") {
      globalThis.__cpVendetta.ui.alerts.showConfirmationAlert({ title, content: "This menu isn't supported by this Discord version." });
      return;
    }
    setTimeout(() => showSheet(CHOOSE_SHEET, () => ChooseSheet({ title, choices, onPick }), {}), 300);
  }
  function openUrl(url) {
    try {
      RN.Linking.openURL(url.trim());
    } catch {
    }
  }
  function pickDate({ title, value, min, max, onPick }) {
    const v3 = globalThis.__cpVendetta;
    let Sheet;
    try {
      Sheet = v3.metro.findByFilePath?.("components_native/DatePickerActionSheet.tsx", true);
    } catch {
    }
    if (!Sheet) {
      prompt({
        title,
        placeholder: "2000-01-01",
        initial: value ?? "",
        confirm: "Save",
        onSubmit: (picked) => {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(picked.trim()))
            throw new Error("Use YYYY-MM-DD");
          onPick(picked.trim());
        }
      });
      return;
    }
    const toDate = (date) => date ? /* @__PURE__ */ new Date(`${date}T12:00:00`) : void 0;
    const { showSheet } = components();
    showSheet?.(DATE_PICKER_SHEET, Sheet, {
      mode: "date",
      title,
      startDate: toDate(value) ?? /* @__PURE__ */ new Date(),
      minimumDate: toDate(min),
      maximumDate: toDate(max) ?? /* @__PURE__ */ new Date(),
      // A moment, or a Date, depending on the Discord
      onSubmit: (picked) => {
        const date = picked?.toDate?.() ?? new Date(picked);
        const pad = (n) => String(n).padStart(2, "0");
        onPick(`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`);
      }
    });
  }
  function pickColor(color, onPick) {
    const v3 = globalThis.__cpVendetta;
    let show;
    try {
      show = v3.metro.findByFilePath?.("modules/color_picker/native/showCustomColorPickerActionSheet.tsx", true);
    } catch {
    }
    if (typeof show !== "function") {
      prompt({
        title: "Pick a color",
        placeholder: "#5865f2",
        initial: `#${color.toString(16).padStart(6, "0")}`,
        confirm: "Save",
        onSubmit: (picked) => {
          const n = parseInt(picked.trim().replace("#", ""), 16);
          if (Number.isNaN(n))
            throw new Error("Use a hex color, like #5865f2");
          onPick(n);
        }
      });
      return;
    }
    show({ color, suggestedColors: [], onSelect: onPick });
  }
  function showText(title, text2) {
    const { openAlert, dismissAlert, Text: Text2, Button: Button2, AlertActionButton: AlertActionButton2, Stack: Stack2 } = components();
    if (typeof openAlert !== "function") {
      copyToClipboardAndToast(text2);
      return;
    }
    const React6 = globalThis.__cpReact;
    const id = `cp-text-${++promptCount}`;
    openAlert(id, () => React6.createElement(AlertModal ?? RN.View, {
      title,
      extraContent: React6.createElement(
        RN.ScrollView,
        { style: { maxHeight: 360 } },
        React6.createElement(Text2 ?? RN.Text, { selectable: true, style: { color: themeColor("text"), fontSize: 14 } }, text2)
      ),
      actions: React6.createElement(Stack2 ?? RN.View, { style: { gap: 8 } }, [
        React6.createElement(Button2 ?? RN.Text, {
          key: "copy",
          text: "Copy",
          variant: "primary",
          onPress: () => {
            copyToClipboardAndToast(text2);
            dismissAlert?.(id);
          }
        }),
        React6.createElement(AlertActionButton2 ?? RN.Text, { key: "close", text: "Close", variant: "secondary" })
      ])
    }));
  }
  function copyToClipboardAndToast(text2) {
    Promise.resolve().then(() => (init_v(), v_exports)).then(({ copyToClipboard: copyToClipboard2, showToast: showToast2 }) => {
      copyToClipboard2(text2);
      showToast2("Copied to clipboard");
    });
  }
  var Text, TextInput, Button, AlertModal, AlertActionButton, Stack, ActionSheet, ActionSheetRow, BottomSheetTitleHeader, found, promptCount, CHOOSE_SHEET, DATE_PICKER_SHEET, COLOR_PICKER_SHEET;
  var init_dialogs = __esm({
    "src/dialogs.ts"() {
      "use strict";
      init_v();
      ({ Text, TextInput, Button, AlertModal, AlertActionButton, Stack, ActionSheet, ActionSheetRow, BottomSheetTitleHeader } = globalThis.__cpComponents ?? {});
      promptCount = 0;
      CHOOSE_SHEET = "cp-choose";
      DATE_PICKER_SHEET = "cp-date-picker";
      COLOR_PICKER_SHEET = "cp-color-picker";
    }
  });

  // src/uiKit.ts
  function ensureReact() {
    if (lazy.React && lazy.React.createElement)
      return;
    lazy.React = React() ?? void 0;
  }
  function SectionLabel({ children }) {
    return h(ThemedText, { muted: true, style: { textTransform: "uppercase", letterSpacing: 0.6, fontSize: 12, fontWeight: "700", marginBottom: 6 } }, children);
  }
  function SwitchRow({ label, subLabel, value, onChange: onChange3 }) {
    return h(RN.Pressable, {
      onPress: () => onChange3(!value),
      style: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 12 }
    }, [
      h(
        RN.View,
        { key: "l", style: { flex: 1, paddingRight: 12 } },
        h(RN.Text, { style: { fontSize: 15, color: themeColor("text") } }, label),
        subLabel ? h(RN.Text, { style: { fontSize: 12, color: themeColor("sub"), marginTop: 2 } }, subLabel) : null
      ),
      h(RN.View, {
        key: "s",
        style: { width: 44, height: 26, borderRadius: 13, backgroundColor: value ? BRAND : themeColor("border"), justifyContent: "center", padding: 2 }
      }, h(RN.View, {
        style: { width: 22, height: 22, borderRadius: 11, backgroundColor: "#fff", transform: [{ translateX: value ? 18 : 0 }] }
      }))
    ]);
  }
  function TextField({ label, value, onChange: onChange3, placeholder, multiline, keyboardType, autoCapitalize, maxLength }) {
    const [text2, setText] = useState(value);
    useEffect(() => setText(value), [value]);
    return h(RN.View, { style: { gap: 4 } }, [
      label ? h(ThemedText, { key: "l", muted: true, style: { fontSize: 12 } }, label) : null,
      h(RN.TextInput, {
        key: "i",
        value: text2,
        placeholder,
        placeholderTextColor: themeColor("sub"),
        multiline,
        keyboardType,
        autoCapitalize: autoCapitalize ?? "none",
        maxLength,
        onChangeText: (v_) => {
          setText(v_);
          onChange3(v_);
        },
        style: {
          color: themeColor("text"),
          backgroundColor: themeColor("card"),
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: multiline ? 10 : 8,
          fontSize: 15,
          minHeight: multiline ? 80 : void 0,
          textAlignVertical: multiline ? "top" : "center"
        }
      })
    ]);
  }
  function ColorField({ label, value, placeholder, onChange: onChange3 }) {
    const toHex = (n) => n != null ? `#${n.toString(16).padStart(6, "0")}` : "";
    const [text2, setText] = useState(toHex(value));
    useEffect(() => setText(toHex(value)), [value]);
    const valid = !text2 || text2 === "#" || /^[0-9a-f]{6}$/i.test(text2.replace("#", ""));
    return h(RN.View, { style: { flexDirection: "row", alignItems: "center", gap: 10 } }, [
      h(ThemedText, { key: "l", muted: true, style: { width: 56, fontSize: 12 } }, label),
      h(RN.Pressable, {
        key: "p",
        onPress: () => {
          Promise.resolve().then(() => (init_dialogs(), dialogs_exports)).then(({ pickColor: pickColor2 }) => {
            try {
              pickColor2(value ?? parseInt(placeholder.slice(1, 7), 16), onChange3);
            } catch {
            }
          });
        },
        style: { width: 44, height: 44, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: toHex(value) || placeholder.split(" ")[0] }
      }, h(RN.Text, { style: { color: "#fff" } }, "✎")),
      h(RN.TextInput, {
        key: "i",
        value: text2,
        placeholder,
        placeholderTextColor: themeColor("sub"),
        maxLength: 7,
        onChangeText: (v_) => {
          setText(v_);
          const hex = v_.replace("#", "");
          const n = parseInt(hex, 16);
          if (!Number.isNaN(n) && hex.length === 6)
            onChange3(n);
          else if (!v_ || v_ === "#")
            onChange3(void 0);
        },
        style: {
          flex: 1,
          color: valid ? themeColor("text") : themeColor("danger"),
          backgroundColor: themeColor("card"),
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 8,
          fontSize: 15
        }
      })
    ]);
  }
  function ImageField({ label, value, onChange: onChange3, isAvatar }) {
    const pick = () => pickImage(isAvatar ? 512 : 1200, isAvatar ? 512 : 480).then((uri) => uri && onChange3(uri)).catch((e) => Promise.resolve().then(() => (init_v(), v_exports)).then(({ toastError: toastError3 }) => toastError3(e)));
    return h(RN.View, { style: { gap: 8 } }, [
      h(SectionLabel, { key: "l" }, label),
      value ? h(
        RN.View,
        { key: "p", style: { alignItems: isAvatar ? "center" : "stretch" } },
        h(RN.Image, {
          source: { uri: value },
          resizeMode: "cover",
          style: isAvatar ? { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: BRAND } : { width: "100%", height: 100, borderRadius: 8 }
        })
      ) : null,
      h(RN.TextInput, {
        key: "i",
        placeholder: "Image URL...",
        placeholderTextColor: themeColor("sub"),
        value: value.startsWith("data:") ? "" : value,
        onChangeText: onChange3,
        autoCapitalize: "none",
        keyboardType: "url",
        style: {
          color: themeColor("text"),
          backgroundColor: themeColor("card"),
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 8,
          fontSize: 15
        }
      }),
      h(RN.View, { key: "b", style: { flexDirection: "row", gap: 8 } }, [
        h(
          RN.TouchableOpacity,
          { key: "pick", onPress: pick, style: { flex: 1, backgroundColor: themeColor("card"), borderRadius: 8, padding: 10, alignItems: "center" } },
          h(RN.Text, { style: { color: themeColor("text"), fontWeight: "600" } }, "Choose a file")
        ),
        value ? h(
          RN.TouchableOpacity,
          { key: "del", onPress: () => onChange3(""), style: { flex: 1, backgroundColor: themeColor("danger"), borderRadius: 8, padding: 10, alignItems: "center" } },
          h(RN.Text, { style: { color: "#fff", fontWeight: "600" } }, "Delete")
        ) : null
      ])
    ]);
  }
  function DateField({ label, value, onChange: onChange3 }) {
    const [draft, setDraft] = useState(value);
    useEffect(() => setDraft(value), [value]);
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(draft) && !Number.isNaN((/* @__PURE__ */ new Date(`${draft}T12:00:00Z`)).getTime()) && (/* @__PURE__ */ new Date(`${draft}T12:00:00Z`)).toISOString().slice(0, 10) === draft;
    return h(RN.View, { style: { gap: 8 } }, [
      h(SectionLabel, { key: "l" }, label),
      h(RN.View, { key: "b", style: { flexDirection: "row", gap: 8 } }, [
        h(RN.TextInput, {
          key: "date",
          value: draft,
          placeholder: "YYYY-MM-DD",
          keyboardType: "numbers-and-punctuation",
          onChangeText: (text2) => {
            const next = text2.replace(/[^0-9-]/g, "").slice(0, 10);
            setDraft(next);
            if (!next)
              onChange3(void 0);
            else if (/^\d{4}-\d{2}-\d{2}$/.test(next) && !Number.isNaN((/* @__PURE__ */ new Date(`${next}T12:00:00Z`)).getTime()) && (/* @__PURE__ */ new Date(`${next}T12:00:00Z`)).toISOString().slice(0, 10) === next)
              onChange3(next);
          },
          autoCapitalize: "none",
          style: { flex: 1, color: themeColor("text"), backgroundColor: themeColor("card"), borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 }
        }),
        !validDate && draft ? h(RN.Text, { key: "invalid", style: { color: themeColor("danger"), fontSize: 12 } }, "Enter a real date as YYYY-MM-DD") : null,
        value ? h(
          RN.TouchableOpacity,
          { key: "del", onPress: () => onChange3(void 0), style: { backgroundColor: themeColor("danger"), borderRadius: 8, padding: 10, alignItems: "center" } },
          h(RN.Text, { style: { color: "#fff", fontWeight: "600" } }, "✕")
        ) : null
      ])
    ]);
  }
  function useShopCollectibles() {
    const [lists, setLists] = useState(EMPTY_SHOP);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
      let dead = false;
      const collect = () => {
        try {
          const store_ = v.metro.findByStoreName("CollectiblesCategoryStore");
          const products = store_?.products;
          const all = products instanceof Map ? [...products.values()] : Object.values(products ?? {});
          const byType = { 0: [], 1: [], 2: [], 3: [] };
          const seen = /* @__PURE__ */ new Set();
          for (const product of all) {
            const item = product?.items?.length === 1 ? product.items[0] : null;
            if (!item || !(item.type in byType) || typeof product.skuId !== "string" || seen.has(product.skuId))
              continue;
            seen.add(product.skuId);
            byType[item.type].push({ skuId: product.skuId, name: typeof product.name === "string" ? product.name : product.skuId, item });
          }
          if (!dead) {
            setLists(byType);
            setLoading(false);
          }
        } catch {
          if (!dead) {
            setFailed(true);
            setLoading(false);
          }
        }
      };
      try {
        const fetchCategories = v.metro.findByProps("fetchCollectiblesCategories")?.fetchCollectiblesCategories;
        if (typeof fetchCategories === "function") {
          Promise.resolve().then(() => fetchCategories({})).then(() => setTimeout(collect, 1500)).catch(() => {
            collect();
          });
        } else {
          collect();
        }
      } catch {
        collect();
      }
      return () => {
        dead = true;
      };
    }, []);
    return { byType: lists, loading, failed };
  }
  function ShopSection({ label, items, tile, selected, onPick, onNone }) {
    return h(RN.View, { style: { gap: 8 } }, [
      h(SectionLabel, { key: "l" }, label),
      h(
        RN.View,
        { key: "n", style: { flexDirection: "row", flexWrap: "wrap", gap: 6 } },
        h(Pill, { label: "None", active: !selected, onPress: onNone })
      ),
      h(ShopGrid, { key: "g", items, tile, selected, onPick })
    ]);
  }
  function Page({ title, onClose, children }) {
    return h(RN.View, { style: { flex: 1, backgroundColor: themeColor("bg") } }, [
      h(RN.View, {
        key: "h",
        style: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingTop: 12, paddingBottom: 8, gap: 8 }
      }, [
        onClose ? h(RN.TouchableOpacity, {
          key: "c",
          onPress: onClose,
          style: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: themeColor("card") }
        }, h(RN.Text, { style: { color: themeColor("text"), fontSize: 18 } }, "←")) : null,
        h(RN.Text, { key: "t", style: { fontSize: 18, fontWeight: "700", color: themeColor("text"), flex: 1 } }, title)
      ]),
      h(RN.ScrollView, {
        key: "b",
        style: { flex: 1 },
        contentContainerStyle: { paddingHorizontal: 12, paddingVertical: 8, paddingBottom: 40 },
        keyboardShouldPersistTaps: "handled"
      }, children)
    ]);
  }
  function FooterButtons({ buttons }) {
    return h(RN.View, { style: { gap: 8, paddingTop: 10 } }, buttons.map((b, i) => h(RN.TouchableOpacity, {
      key: i,
      onPress: b.onPress,
      disabled: b.disabled,
      style: {
        borderRadius: 8,
        padding: 12,
        alignItems: "center",
        backgroundColor: b.variant === "danger" ? themeColor("danger") : b.variant === "secondary" ? themeColor("card") : BRAND,
        opacity: b.disabled ? 0.5 : 1
      }
    }, h(RN.Text, { style: { color: b.variant === "secondary" ? themeColor("text") : "#fff", fontWeight: "600", fontSize: 15 } }, b.loading ? "..." : b.label))));
  }
  function PresetsBar({ accountId, currentData, onLoad }) {
    const { presetsOf: presetsOf3, setPresets: setPresets2 } = (init_store(), __toCommonJS(store_exports));
    const [storedPresets, setLocal] = useState(() => presetsOf3(accountId));
    const presets = Array.isArray(storedPresets) ? storedPresets : [];
    useEffect(() => {
      const next = presetsOf3(accountId);
      setLocal(Array.isArray(next) ? next : []);
    }, [accountId]);
    const update = (next) => {
      setPresets2(accountId, next);
      setLocal(next);
    };
    const savePreset = () => {
      Promise.resolve().then(() => (init_dialogs(), dialogs_exports)).then(({ prompt: prompt2 }) => prompt2({
        title: "Save current as preset",
        placeholder: "Preset name...",
        confirm: "Save preset",
        onSubmit: (name) => update([...presets, { name: name.trim().slice(0, 32), data: { ...currentData } }])
      }));
    };
    return h(RN.View, { style: { gap: 6 } }, [
      h(RN.ScrollView, { key: "s", horizontal: true, showsHorizontalScrollIndicator: false, contentContainerStyle: { gap: 6, alignItems: "center" } }, [
        !presets.length ? h(ThemedText, { key: "e", muted: true, style: { fontSize: 12 } }, "No saved presets") : null,
        ...presets.map((p, i) => h(RN.View, {
          key: `${i}-${p.name}`,
          style: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99, borderWidth: 1.5, borderColor: themeColor("border"), backgroundColor: themeColor("card"), paddingRight: 6 }
        }, [
          h(RN.Pressable, {
            key: "l",
            onPress: () => onLoad({ ...p.data }),
            style: { flexDirection: "row", alignItems: "center", gap: 5 }
          }, h(RN.Text, { style: { fontSize: 12, fontWeight: "600", color: themeColor("text") } }, `🔖 ${p.name}`)),
          h(
            RN.Pressable,
            { key: "x", onPress: () => update(presets.filter((_, j) => j !== i)), hitSlop: 8, style: { paddingHorizontal: 4 } },
            h(RN.Text, { style: { fontSize: 12, fontWeight: "700", color: themeColor("sub") } }, "✕")
          )
        ])),
        h(Pill, { key: "add", label: "+ Save preset", active: false, onPress: savePreset })
      ])
    ]);
  }
  var lazy, React2, hookOf, useState, useEffect, useMemo, useCallback, memo, useRef, startTransition, BRAND, ThemedText, Pill, EMPTY_SHOP, GRID_GAP, GridTile, ShopGrid;
  var init_uiKit = __esm({
    "src/uiKit.ts"() {
      "use strict";
      init_v();
      lazy = { React: void 0 };
      React2 = new Proxy(function() {
      }, {
        get(_t, key) {
          ensureReact();
          return lazy.React?.[key];
        },
        apply(_t, _this, args) {
          ensureReact();
          return typeof lazy.React === "function" ? lazy.React(...args) : void 0;
        }
      });
      hookOf = (name, fallback) => (...args) => {
        try {
          ensureReact();
          const fn = lazy.React?.[name];
          if (typeof fn === "function")
            return fn(...args);
        } catch {
        }
        return fallback ? fallback(args) : void 0;
      };
      useState = hookOf("useState", (args) => [args[0], () => {
      }]);
      useEffect = hookOf("useEffect");
      useMemo = hookOf("useMemo", (args) => typeof args[0] === "function" ? args[0]() : void 0);
      useCallback = hookOf("useCallback", (args) => args[0]);
      memo = hookOf("memo", (args) => args[0]);
      useRef = hookOf("useRef", (args) => ({ current: args[0] }));
      startTransition = hookOf("startTransition", (args) => typeof args[0] === "function" && args[0]());
      BRAND = "#5865f2";
      ThemedText = (props_) => h(RN.Text, {
        style: [{ color: props_.muted ? themeColor("sub") : props_.dim ? themeColor("sub") : themeColor("text"), ...props_.style ?? {} }]
      }, props_.children);
      Pill = memo(function Pill2({ label, icon, active: active2, onPress }) {
        return h(RN.Pressable, {
          onPress,
          style: {
            flexDirection: "row",
            alignItems: "center",
            gap: 5,
            paddingHorizontal: 12,
            paddingVertical: 5,
            borderRadius: 99,
            borderWidth: 1.5,
            borderColor: active2 ? BRAND : themeColor("border"),
            backgroundColor: active2 ? "rgba(88, 101, 242, 0.2)" : themeColor("card")
          }
        }, [
          icon ? h(RN.Image, { key: "i", source: { uri: icon }, style: { width: 16, height: 16 }, resizeMode: "contain" }) : null,
          h(RN.Text, { key: "t", style: { fontSize: 12, fontWeight: active2 ? "700" : "500", color: active2 ? themeColor("text") : themeColor("sub") } }, label)
        ]);
      });
      EMPTY_SHOP = { 0: [], 1: [], 2: [], 3: [] };
      GRID_GAP = 6;
      GridTile = memo(function GridTile2({ item, size, active: active2, onPick }) {
        const [failed, setFailed] = useState(0);
        const uri = failed === 0 ? item.thumbnail : failed === 1 ? item.fallback : void 0;
        return h(RN.Pressable, {
          onPress: () => onPick(item.id),
          style: [{
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            borderWidth: 1.5,
            borderColor: active2 ? BRAND : themeColor("border"),
            backgroundColor: active2 ? "rgba(88, 101, 242, 0.2)" : themeColor("card"),
            borderRadius: 8,
            margin: 2
          }, size]
        }, [
          uri ? h(RN.Image, {
            key: "i",
            source: { uri },
            style: { position: "absolute", top: 2, left: 2, right: 2, bottom: 2, borderRadius: 6 },
            resizeMode: "cover",
            onError: () => setFailed((f) => f === 0 && item.fallback ? 1 : 2)
          }) : null,
          !uri || item.name.length <= 14 ? h(RN.Text, {
            key: "n",
            numberOfLines: 2,
            style: { position: "absolute", left: 3, right: 3, bottom: 3, textAlign: "center", fontSize: 10, fontWeight: "600", paddingHorizontal: 2, paddingVertical: 1, borderRadius: 4, overflow: "hidden", backgroundColor: "rgba(0, 0, 0, 0.55)", color: "#fff" }
          }, item.name) : null
        ]);
      });
      ShopGrid = memo(function ShopGrid2({ items, tile, selected, onPick }) {
        const [width, setWidth] = useState(0);
        const columns = Math.max(1, Math.floor((width + GRID_GAP) / (tile.width + GRID_GAP)));
        const tileWidth = Math.max(1, (width - GRID_GAP * (columns - 1)) / columns);
        const size = useMemo(() => ({ width: tileWidth, height: tileWidth * tile.height / tile.width }), [tileWidth, tile.width, tile.height]);
        const rows = Math.ceil(items.length / columns);
        const rowHeight = size.height + GRID_GAP;
        const height = Math.min(300, Math.max(rowHeight, rows * rowHeight - GRID_GAP));
        if (!items.length)
          return null;
        return h(
          RN.View,
          { style: { height }, onLayout: (e) => setWidth(e.nativeEvent.layout.width) },
          width > 0 ? h(RN.FlatList, {
            key: columns,
            data: items,
            extraData: selected,
            numColumns: columns,
            nestedScrollEnabled: true,
            initialNumToRender: Math.ceil(300 / rowHeight),
            maxToRenderPerBatch: 2,
            windowSize: 3,
            getItemLayout: (_, index) => ({ length: rowHeight, offset: rowHeight * index, index }),
            keyExtractor: (item) => item.id,
            contentContainerStyle: { gap: GRID_GAP },
            renderItem: ({ item }) => h(GridTile, { item, size, active: selected === item.id, onPick })
          }) : null
        );
      });
    }
  });

  // src/fakeDMPage.ts
  function fakeDMPageContent(enabled2, onEnabled) {
    const me = v.metro.findByStoreName("UserStore")?.getCurrentUser?.();
    const ch = getCurrentDMChannel();
    const other = getOtherUser();
    const members = getChannelMembers();
    const inDM = !!ch;
    const [mode, setMode] = useState("message");
    const [senderId, setSenderId] = useState(me?.id ?? "");
    const [callerId, setCallerId] = useState(me?.id ?? "");
    const [callReceiverId, setCallReceiverId] = useState(members.find((m) => m.id !== me?.id)?.id ?? me?.id ?? "");
    const [callMissed, setCallMissed] = useState(false);
    const [callDuration, setCallDuration] = useState("5");
    const [giftKind, setGiftKind] = useState("month");
    const [giftFromId, setGiftFromId] = useState(me?.id ?? "");
    const [text2, setText] = useState("");
    const [dateStr, setDateStr] = useState(() => toLocalInput(/* @__PURE__ */ new Date()));
    const channelId = (() => {
      try {
        return getCurrentDMChannel()?.id;
      } catch {
        return void 0;
      }
    })();
    const send = () => {
      if (!text2.trim() || !channelId)
        return;
      const author = members.find((m) => m.id === senderId) ?? members[0];
      if (!author)
        return;
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        showToast("Invalid Date!");
        return;
      }
      injectMessage(channelId, author, text2.trim(), date);
      setText("");
      showToast("Message injected ✓");
      setDateStr(toLocalInput(new Date(date.getTime() + 6e4)));
    };
    const sendCall = () => {
      if (!channelId)
        return;
      const callerUser = members.find((m) => m.id === callerId) ?? members[0];
      const receiverUser = members.find((m) => m.id === callReceiverId) ?? members[1] ?? members[0];
      if (!callerUser || !receiverUser)
        return;
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        showToast("Invalid Date!");
        return;
      }
      const durSec = callMissed ? 0 : Math.max(1, Math.round((parseFloat(callDuration) || 0) * 60));
      injectCall(channelId, callerUser, receiverUser, callMissed, durSec, date);
      showToast(callMissed ? "Missed call injected ✓" : "Call injected ✓");
      setDateStr(toLocalInput(new Date(date.getTime() + 6e4)));
    };
    const sendGift = () => {
      if (!channelId)
        return;
      const from = members.find((m) => m.id === giftFromId) ?? members[0];
      if (!from)
        return;
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        showToast("Invalid Date!");
        return;
      }
      injectFakeGift(channelId, from, giftKind, date);
      showToast("Gift injected ✓");
      setDateStr(toLocalInput(new Date(date.getTime() + 6e4)));
    };
    const button = (label, onPress, variant) => h(RN.TouchableOpacity, {
      key: label,
      onPress,
      style: {
        borderRadius: 8,
        padding: 10,
        alignItems: "center",
        backgroundColor: variant === "card" ? themeColor("card") : BRAND
      }
    }, h(RN.Text, { style: { color: variant === "card" ? themeColor("text") : "#fff", fontWeight: "600" } }, label));
    const memberPicker = (label, value, onChange3) => h(RN.View, { key: label, style: { gap: 4 } }, [
      h(ThemedText, { muted: true, style: { fontSize: 12 } }, label),
      ...members.map((m) => h(Pill22, {
        key: m.id,
        label: m.globalName || m.username,
        active: value === m.id,
        onPress: () => onChange3(m.id)
      }))
    ]);
    const dateInput = () => h(TextField, {
      key: "date",
      label: "When (YYYY-MM-DD HH:MM, or leave as is for now)",
      value: dateStr,
      onChange: setDateStr,
      placeholder: toLocalInput(/* @__PURE__ */ new Date())
    });
    return h(RN.View, { style: { gap: 10 } }, [
      h(SwitchRow, {
        key: "arm",
        label: "Enable Fake DM",
        subLabel: "Adds fake messages, calls and gifts to a DM that only you see, and stay after Discord restarts",
        value: enabled2,
        onChange: onEnabled
      }),
      !enabled2 ? null : !inDM ? h(ThemedText, { muted: true, style: { fontSize: 13 } }, "Open a DM or group DM first, then come back here to inject into it.") : h(RN.View, { style: { gap: 10 } }, [
        // Mode picker
        h(RN.View, { key: "modes", style: { flexDirection: "row", gap: 6, flexWrap: "wrap" } }, [
          h(ModePill, { key: "m", label: "Message", active: mode === "message", onPress: () => setMode("message") }),
          h(ModePill, { key: "c", label: "Call", active: mode === "call", onPress: () => setMode("call") }),
          h(ModePill, { key: "g", label: "Gift", active: mode === "gift", onPress: () => setMode("gift") })
        ]),
        // Clear button
        h(RN.TouchableOpacity, {
          key: "clear",
          onPress: () => {
            const n = channelId ? clearFakes(channelId) : 0;
            showToast(n ? `Removed ${n} fake message${n === 1 ? "" : "s"}` : "No fake messages in this DM");
          },
          style: { backgroundColor: themeColor("card"), borderRadius: 8, padding: 10, alignItems: "center" }
        }, h(RN.Text, { style: { color: themeColor("danger"), fontWeight: "600" } }, "Remove every fake message in this DM")),
        mode === "message" ? h(RN.View, { key: "msg", style: { gap: 10 } }, [
          memberPicker("From", senderId, setSenderId),
          h(TextField, { label: "What it says", value: text2, onChange: setText, placeholder: "hello!", multiline: true }),
          dateInput(),
          button("Inject message", send)
        ]) : null,
        mode === "call" ? h(RN.View, { key: "call", style: { gap: 10 } }, [
          memberPicker("Who called", callerId, setCallerId),
          memberPicker("Who they called", callReceiverId, setCallReceiverId),
          h(SwitchRow, { label: "Missed call", value: callMissed, onChange: setCallMissed }),
          !callMissed ? h(TextField, { label: "Duration (minutes)", value: callDuration, onChange: setCallDuration, placeholder: "5", keyboardType: "numeric" }) : null,
          dateInput(),
          button("Inject call", sendCall)
        ]) : null,
        mode === "gift" ? h(RN.View, { key: "gift", style: { gap: 10 } }, [
          memberPicker("From", giftFromId, setGiftFromId),
          h(RN.View, { style: { gap: 4 } }, [
            h(SectionLabel, null, "What they gave"),
            ...GIFT_KINDS.map((kind) => h(Pill22, { key: kind.value, label: kind.label, active: giftKind === kind.value, onPress: () => setGiftKind(kind.value) }))
          ]),
          dateInput(),
          button("Inject gift", sendGift)
        ]) : null
      ])
    ]);
  }
  function ModePill({ label, active: active2, onPress }) {
    return h(RN.TouchableOpacity, {
      onPress,
      style: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 99,
        borderWidth: 1.5,
        borderColor: active2 ? "#5865f2" : themeColor("border"),
        backgroundColor: active2 ? "rgba(88,101,242,0.2)" : themeColor("card")
      }
    }, h(RN.Text, { style: { color: active2 ? themeColor("text") : themeColor("sub"), fontSize: 13, fontWeight: "600" } }, label));
  }
  function Pill22({ label, active: active2, onPress }) {
    return h(RN.TouchableOpacity, {
      onPress,
      style: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1.5,
        borderColor: active2 ? "#5865f2" : themeColor("border"),
        backgroundColor: active2 ? "rgba(88,101,242,0.2)" : themeColor("card"),
        alignSelf: "flex-start"
      }
    }, h(RN.Text, { style: { color: active2 ? themeColor("text") : themeColor("sub"), fontSize: 13 } }, label));
  }
  var GIFT_KINDS;
  var init_fakeDMPage = __esm({
    "src/fakeDMPage.ts"() {
      "use strict";
      init_fakeDMEngine();
      init_uiKit();
      init_v();
      GIFT_KINDS = [
        { value: "month", label: "Nitro, 1 month" },
        { value: "year", label: "Nitro, 1 year" },
        { value: "basic", label: "Nitro Basic, 1 month" }
      ];
    }
  });

  // src/tagIcons.ts
  var TAG_ICONS;
  var init_tagIcons = __esm({
    "src/tagIcons.ts"() {
      "use strict";
      TAG_ICONS = [
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M14%204V3h-2V1H8v1H7v1H6V2H3v1H2v4H1v3h1V9h1V8h5V6h1V5h5v1h1V4h-1Z%22%20fill%3D%22%23b79cf8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%206v1H8v2h1v2h2v1h3v-1h1V6H9Z%22%20fill%3D%22%239af4dc%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%2010v4h1v1h3v-1h1v-4H4Z%22%20fill%3D%22%239af4dc%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M8%2014H5v1h3v-1ZM14%2011h-3v1h3v-1ZM15%2010h-1v1h1v-1ZM9%2013H8v1h1v-1Z%22%20fill%3D%22%236c9ca6%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%207H8v1h1V7ZM11%208h-1v1h1V8ZM14%206H9v1h5V6Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M8%201H7v1h1V1ZM15%203h-1v1h1V3ZM14%208h-1v2h1V8ZM9%206H8v1h1V6Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%205H8v1h1V5Z%22%20fill%3D%22%23816bee%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%209H2v1h1V9ZM7%2013H6v1h1v-1ZM6%2012H5v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%2012H5v1h1v-1ZM13%2010h-1v1h1v-1ZM12%209h-1v1h1V9ZM5%2014H4v1h1v-1ZM9%2014H8v1h1v-1ZM2%2010H1v1h1v-1ZM3%2014H2v1h1v-1ZM2%2015H1v1h1v-1ZM15%204v2h-1v1h1v4h1V4h-1ZM13%202V1h-1v2h2V2h-1ZM6%201H3v1h3V1ZM13%207h-3v1h3V7ZM7%2010H4v1h3v-1ZM8%2015H5v1h3v-1ZM7%202H6v1h1V2ZM3%202H2v1h1V2Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%202H3v1h3V2ZM7%203H6v1h1V3ZM4%205H3v1h1V5ZM2%207H1v1h1V7ZM3%203H2v1h1V3Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%2012h-3v1h3v-1ZM10%2011V8H9v1H8v1h1v4h1v-2h1v-1h-1ZM15%2011h-1v1h1v-1ZM2%203H1v4h1V3ZM1%207H0v3h1V7ZM4%2011H3v3h1v-3ZM8%2011H7v2h1v-2ZM1%2011H0v4h1v-4ZM12%200H8v1h4V0Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M8%202H7v1h1V2ZM12%201H8v1h4V1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%205H9v1h5V5Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%204V3h-1v1H9v1h5v1h1V4h-1Z%22%20fill%3D%22%23816bee%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%2011H4v1h1v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%206v1H3v1h5V6H7Z%22%20fill%3D%22%23816bee%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%207v1H3v1h5V7H7Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%208H2v1h1V8ZM2%209H1v1h1V9Z%22%20fill%3D%22%23816bee%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%209v1H2v1H1v4h1v-1h1v-3h1v-1h4V9H3Z%22%20fill%3D%22%239af4dc%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%2010H2v1h1v-1ZM2%2011H1v1h1v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%2013H2v1h1v-1ZM2%2014H1v1h1v-1Z%22%20fill%3D%22%236c9ca6%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M8%209H3v1h5V9Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M14%206v1h-3V6h-1V5H9V2h1V1H1v1h2v1h1v1h2v2H5v1H4v2H3v2H2v2H1v2h3v-1h2v-1h1v-1h1v-1h2v-1h1V9h1v1h1v1h1v1h1V6h-1Z%22%20fill%3D%22%23ffe361%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%200h-3v1h3V0ZM4%2015H1v1h3v-1ZM6%2014H4v1h2v-1ZM3%202H1v1h2V2ZM4%204v1h1v1h1V4H4ZM4%207H3v2h1V7ZM3%209H2v2h1V9ZM2%2011H1v2h1v-2ZM1%2013H0v2h1v-2ZM10%2011H8v1h2v-1ZM10%200H1v1h9V0Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%201H1v1h9V1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%206h-3v1h3V6ZM11%201h-1v1h1V1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%202h-1v2h1V2ZM14%201h-3v1h3V1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%205h-3v1h3V5Z%22%20fill%3D%22%23ba3500%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M1%201H0v1h1V1ZM4%203H3v1h1V3ZM5%206H4v1h1V6ZM15%201h-1v1h1V1ZM16%202h-1v3h1V2Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%202h-1v3h1V2Z%22%20fill%3D%22%23ba3500%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M16%206h-1v6h1V6Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%206h-1v6h1V6Z%22%20fill%3D%22%23ffb84b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%205h-1v1h1V5ZM10%202H9v3h1V2ZM11%205h-1v1h1V5Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%204h-1v1h1V4Z%22%20fill%3D%22%23ba3500%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%2013H6v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%207v1H9v1H8v1H7v1H6v1H5v1H4v1h2v-1h1v-1h1v-1h2v-1h1V7h-1ZM4%2014H3v1h1v-1Z%22%20fill%3D%22%23ffb84b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M8%2012H7v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%207H4v1h1V7ZM6%206H5v1h1V6Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%205H6v1h1V5ZM8%204H7v1h1V4Z%22%20fill%3D%22%23ffb84b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%208H5v1h1V8ZM4%209H3v1h1V9ZM3%2011H2v1h1v-1ZM2%2013H1v1h1v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%2010h-1v1h1v-1ZM12%209h-1v1h1V9ZM13%2010h-1v1h1v-1ZM14%2011h-1v1h1v-1ZM15%2012h-1v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%202h-3v3h3V2Z%22%20fill%3D%22%23fd6214%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M14%207V6h-2V5h-1V4h-1V2H9V1H7v1H6v2H5v1H4v1H2v1H1v2h1v1h2v1h1v1h1v2h1v1h2v-1h1v-2h1v-1h1v-1h2V9h1V7h-1Z%22%20fill%3D%22%2347baff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%207H9V6H7v1H5v2h2v1h2V9h2V7Z%22%20fill%3D%22%23b5e3ff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%200H1v1h2V0ZM5%201H3v1h2V1ZM4%205H2v1h2V5ZM1%201H0v2h1V1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%201H1v2h1V2h1V1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M1%207H0v2h1V7ZM16%201h-1v2h1V1ZM15%203h-1v2h1V3ZM2%203H1v2h1V3ZM6%202H5v2h1V2ZM11%202h-1v2h1V2ZM7%201H6v1h1V1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%202H6v1h1V2ZM8%203H7v1h1V3ZM5%205H4v1h1V5ZM3%206H2v1h1V6ZM2%207H1v1h1V7Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%2015v-1h2v-2H4v-1H2v2H1v2h2Z%22%20fill%3D%22%23b79cf8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%2013H1v1h1v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%204H4v1h1V4Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%202H2v3h2V4h1V2ZM14%205V2h-3v2h1v1h2Z%22%20fill%3D%22%23b79cf8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%202H4v2h1V2ZM4%204H3v1h1V4ZM14%203h-1v2h1V3ZM15%202h-1v1h1V2Z%22%20fill%3D%22%23816bee%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M13%2015v-1h-2v-2h1v-1h2v2h1v2h-2Z%22%20fill%3D%22%23b79cf8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%2013h-1v1h1v-1ZM14%2011h-1v1h1v-1Z%22%20fill%3D%22%23816bee%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%206H1v1h1V6ZM16%207h-1v2h1V7ZM15%206h-1v1h1V6ZM10%201H9v1h1V1ZM12%204h-1v1h1V4ZM9%200H7v1h2V0Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%201H7v1h2V1ZM9%207H7v2h2V7Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%201h-2v1h2V1ZM13%202h-2v1h2V2Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%205H7v1h2V5ZM9%2010H7v1h2v-1ZM15%200h-2v1h2V0ZM13%201h-2v1h2V1ZM14%205h-2v1h2V5ZM3%2015H1v1h2v-1ZM5%2014H3v1h2v-1ZM4%2010H2v1h2v-1ZM1%2013H0v2h1v-2ZM16%2013h-1v2h1v-2ZM15%2011h-1v2h1v-2ZM2%2011H1v2h1v-2ZM6%2012H5v2h1v-2ZM11%2012h-1v2h1v-2ZM7%2014H6v1h1v-1ZM5%2011H4v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%2012H4v2h1v-2ZM4%2011H3v1h1v-1Z%22%20fill%3D%22%23816bee%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%209H1v1h1V9ZM5%207H4v2h1V7ZM7%206H5v1h2V6ZM7%209H5v1h2V9ZM12%207h-1v2h1V7ZM11%206H9v1h2V6ZM11%209H9v1h2V9ZM15%209h-1v1h1V9Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%207h-1v2h1V7ZM14%206h-1v1h1V6ZM14%209h-1v1h1V9ZM12%209h-1v1h1V9ZM9%2011H7v1h2v-1ZM10%2010H9v1h1v-1ZM7%2010H6v1h1v-1ZM9%2014H7v1h2v-1ZM10%2013H9v1h1v-1ZM7%2013H6v1h1v-1ZM5%209H4v1h1V9ZM2%208H1v1h1V8ZM3%209H2v1h1V9Z%22%20fill%3D%22%234282d8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%2014H9v1h1v-1ZM12%2011h-1v1h1v-1ZM9%2015H7v1h2v-1ZM15%2015h-2v1h2v-1ZM13%2014h-2v1h2v-1ZM14%2010h-2v1h2v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M11%2010h1V9h3V8h-3V7h-1V4h2V3h-3v1H7V3H6V2H4v1H3v1H2v1H1v6h1v1h1v1h1v-2h4v1H7v1h1v1h2v-1h3v-1h-2v-2Z%22%20fill%3D%22%2354cfff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%2011H8v1h1v-1ZM13%2012h-1v1h1v-1ZM15%208h-1v1h1V8ZM12%207h-1v1h1V7ZM3%2010H2v1h1v-1ZM4%2011H3v2h1v-2ZM10%2013H7v1h3v-1ZM10%2010H9v1h1v-1Z%22%20fill%3D%22%234282D8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%200H8v1h1V0ZM10%201H9v1h1V1ZM8%201H4v1h4V1ZM4%202H3v1h1V2ZM7%202H6v1h1V2ZM8%203H7v1h1V3ZM10%203H9v1h1V3ZM13%202h-3v1h3V2ZM14%203h-1v1h1V3ZM3%203H2v1h1V3ZM2%204H1v1h1V4ZM1%205H0v6h1V5ZM3%206H2v4h1V6ZM4%205H3v1h1V5ZM9%204H4v1h5V4Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%204H8v2h1V4ZM13%204h-2v1h2V4Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%204h-1v3h1V4ZM15%207h-3v1h3V7ZM16%208h-1v1h1V8ZM10%206H9v4h1V6ZM15%209h-3v1h3V9ZM12%2010h-1v2h1v-2Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M13%2011h-2v1h2v-1ZM14%2012h-1v1h1v-1ZM13%2013h-3v1h3v-1ZM10%2014H6v1h4v-1ZM8%2011H4v1h4v-1ZM6%2015H5v1h1v-1ZM5%2014H4v1h1v-1ZM4%2013H3v1h1v-1ZM5%2012H4v1h1v-1ZM7%2012H6v1h1v-1ZM3%2012H2v1h1v-1ZM2%2011H1v1h1v-1ZM4%2010H3v1h1v-1ZM9%2010H8v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%206H8V5H4v1H3v4h1v1h4v-1h1V6Z%22%20fill%3D%22%239af4dc%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M8%2010H4v1h4v-1ZM4%209H3v1h1V9ZM9%209H8v1h1V9Z%22%20fill%3D%22%236c9ca6%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%206H3v1h1V6ZM6%207H5v1h1V7ZM8%205H4v1h4V5Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M8%2013H7v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%205H1v2h1V5ZM4%203H3v1h1V3ZM6%202H4v1h2V2ZM13%203h-3v1h3V3ZM9%201H8v1H7v1h1v1h1V3h1V2H9V1ZM6%2012H5v1H4v1h1v1h1v-1h1v-1H6v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M13%203V2h-2v1h-1V2H9V1H7v1H6v1H5V2H3v1H2v4h2v1h1V7h6v1h1V7h2V3h-1Z%22%20fill%3D%22%23d1cdd5%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%209V8h-4V7H6v1H2v1H1v3h1v1h4v1h1v1h2v-1h1v-1h4v-1h1V9h-1Z%22%20fill%3D%22%2357595f%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%200H7v1h2V0ZM7%201H6v1h1V1ZM10%201H9v1h1V1ZM13%201h-2v1h2V1ZM14%202h-1v1h1V2ZM11%202h-1v1h1V2ZM6%202H5v1h1V2ZM5%201H3v1h2V1ZM2%203H1v4h1V3ZM3%202H2v1h1V2ZM2%208H1v1h1V8ZM1%209H0v3h1V9ZM2%2012H1v1h1v-1ZM6%2013H2v1h4v-1ZM7%2014H6v1h1v-1ZM9%2015H7v1h2v-1ZM10%2014H9v1h1v-1ZM14%2013h-4v1h4v-1ZM15%2012h-1v1h1v-1ZM16%209h-1v3h1V9ZM15%208h-1v1h1V8ZM15%203h-1v4h1V3ZM5%208H4v1h1V8ZM6%207H5v1h1V7ZM10%206H6v1h4V6ZM11%207h-1v1h1V7ZM12%208h-1v1h1V8ZM13%207h-1v1h2V7h-1ZM3%207H2v1h2V7H3Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%2011H1v1h1v-1ZM3%2012H2v1h1v-1ZM7%2013H6v1h1v-1ZM10%2013H9v1h1v-1ZM9%2014H7v1h2v-1ZM14%2012h-1v1h1v-1ZM15%209h-1v3h1V9Z%22%20fill%3D%22%2335363a%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%206H2v1h1V6ZM5%207H4v1h1V7ZM12%207h-1v1h1V7ZM6%206H5v1h1V6ZM11%206h-1v1h1V6Z%22%20fill%3D%22%23847d8b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%207h-1v1h1V7ZM10%205H6v1h4V5ZM14%204h-1v3h1V4Z%22%20fill%3D%22%23847d8b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%204H3v1h1V4ZM3%203H2v1h1V3ZM5%202H3v1h2V2ZM7%202H6v1h1V2ZM9%201H7v1h2V1ZM10%202H9v1h1V2ZM13%202h-2v1h2V2ZM14%203h-1v1h1V3Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%209H1v1h1V9ZM3%208H2v1h1V8ZM6%208H5v1h1V8ZM10%207H6v1h4V7ZM12%209h-1v1h1V9ZM14%208h-2v1h2V8Z%22%20fill%3D%22%23d8d8d8%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M14%204V3h-1V2h-1V1H6v1H4v1H3v1H2v2H1v5h1v1h1v1h1v1h1v1h5v-1h2v-1h1v-1h1v-2h1V4h-1Z%22%20fill%3D%22%23bcef42%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%201h-2v1h2V1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%2013H1v1h2v-1Z%22%20fill%3D%22%23bcef42%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%2014H1v1h3v-1Z%22%20fill%3D%22%237fb134%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%208h-1v2h1V8Z%22%20fill%3D%22%23816bee%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%201H6v1h6V1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%202H6v1h6V2Z%22%20fill%3D%22%23b79cf8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%2014H5v1h5v-1Z%22%20fill%3D%22%23816bee%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%202h-1v1h1V2Z%22%20fill%3D%22%23bcef42%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%205H5v1h1V5ZM3%204H2v1h1V4ZM4%203H3v1h1V3Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%203H5v1h1V3ZM13%203h-1v1h1V3Z%22%20fill%3D%22%23b79cf8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%202H4v1h1V2ZM7%206H6v1h1V6ZM2%2012H1v1h1v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%2011h-1v1h1v-1ZM13%2012h-1v1h1v-1ZM12%2013h-1v1h1v-1Z%22%20fill%3D%22%23816bee%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%201v2h-1V2h-1v1h1v1h1v6h1V1h-1ZM3%203H2v1h1V3ZM4%202h2V1H4v1H3v1h1V2ZM15%2010h-1v2h1v-2ZM2%204H1v2h1V4ZM12%2014h-2v1h2v-1ZM14%2012h-1v1h1v-1ZM3%2012H2v1h1v-1ZM4%2013H3v1h1v-1ZM2%2011H1v1h1v-1ZM13%2013h-1v1h1v-1ZM1%206H0v9h1V6Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%202h1V1h2V0H6v1h6v1ZM5%2015v-1H4v1H1v1h9v-1H5Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%206H1v2h1V6Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%206H8v1h2V6ZM9%2010H7v1h2v-1ZM11%207h-1v2h1V7ZM3%2011h2v-1H4V5H3v6ZM11%204H7v1h4V4ZM10%2012H6v1h4v-1ZM15%205h-1v3h1V5ZM2%208H1v3h1V8ZM5%204H4v1h1V4ZM8%207H7v1h1V7ZM7%209H6v1h1V9ZM6%2011H5v1h1v-1ZM10%209H9v1h1V9ZM11%2011h-1v1h1v-1ZM12%2010h-1v1h1v-1ZM7%206V5H6v1H5v3h1V6h1ZM14%204h-1v1h1V4ZM12%205h-1v1h1V5ZM13%206h-1v4h1V6ZM3%2011H2v1h1v-1ZM4%2012H3v1h1v-1ZM5%2013H4v1h1v-1Z%22%20fill%3D%22%23b79cf8%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M14%207V6h-1v1h-3V6H9V3h1V2H7v4H6v1H1v2h1v1h1V9h3v1h1v3H6v1h1v1h2v-1h1v-1H9v-3h1V9h3v1h1V9h1V7h-1Z%22%20fill%3D%22%23ffb84b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%200H7v1h2V0ZM6%202H3v1h3V2ZM3%203H2v3h1V3ZM7%203H6v3h1V3ZM10%203H9v3h1V3ZM14%203h-1v3h1V3ZM13%202h-3v1h3V2ZM6%206H3v1h3V6ZM13%206h-3v1h3V6ZM7%201H6v1h1V1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%203H5v1h1V3ZM5%204H4v1h1V4ZM13%203h-1v1h1V3ZM12%204h-1v1h1V4ZM13%2010h-1v1h1v-1ZM12%2011h-1v1h1v-1ZM6%2010H5v1h1v-1ZM5%2011H4v1h1v-1Z%22%20fill%3D%22%2357595f%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%201H9v1h1V1ZM1%207H0v2h1V7Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%204v1H3v1h3V4H5ZM12%204v1h-2v1h3V4h-1ZM5%2011v1H3v1h3v-2H5ZM12%2011v1h-2v1h3v-2h-1Z%22%20fill%3D%22%2335363a%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%209H1v1h1V9ZM2%206H1v1h1V6ZM16%207h-1v2h1V7Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%207h-1v2h1V7Z%22%20fill%3D%22%23ba3500%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%207H1v2h1V7Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%206h-1v1h1V6ZM15%209h-1v1h1V9Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%209h-1v1h1V9ZM7%209H6v1h1V9ZM3%209H2v1h1V9ZM10%209H9v1h1V9Z%22%20fill%3D%22%23ba3500%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%2015H7v1h2v-1ZM6%2013H3v1h3v-1ZM3%2010H2v3h1v-3ZM7%2010H6v3h1v-3ZM10%2010H9v3h1v-3ZM14%2010h-1v3h1v-3ZM13%2013h-3v1h3v-1ZM6%209H3v1h3V9ZM13%209h-3v1h3V9Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%208H3v1h3V8ZM13%208h-3v1h3V8Z%22%20fill%3D%22%23ba3500%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%2014H6v1h1v-1ZM10%2014H9v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%2014H7v1h2v-1Z%22%20fill%3D%22%23ba3500%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%201H7v1h2V1ZM7%202H6v1h1V1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%2013H9v1h1v-1Z%22%20fill%3D%22%23ba3500%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%203H3v2h1V4h1V3ZM12%203h-2v2h1V4h1V3ZM5%2010H3v2h1v-1h1v-1ZM12%2010h-2v2h1v-1h1v-1Z%22%20fill%3D%22%23d8d8d8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%205V4H8V2H7v3h2ZM9%206H8v1H7v1H6v1h1v2h1v3h1v-4H8V8h2V7H9V6ZM14%207h-1v1h1V7Z%22%20fill%3D%22%23fd6214%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%206H6v1h1V6ZM3%207H2v1h1V7ZM5%207H4v1h1V7Z%22%20fill%3D%22%23fd6214%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M13%208v1h-1v1h-1V3h-1V2H9V1H8v14h6v-1h-2v-1h1v-1h1v-1h1V8h-2Z%22%20fill%3D%22%23b79cf8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%201v1H6v1H5v8H3v-1H1v4h1v1h6V1H7Z%22%20fill%3D%22%23ff7fc0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%200H7v1h2V0ZM7%201H6v1h1V1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%201H7v1h2V1ZM7%202H6v1h1V2ZM7%206H6v1h1V6Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%2012H4v1h1v-1Z%22%20fill%3D%22%23ffa5d3%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%2012H5v1h1v-1ZM2%2013H1v1h1v-1ZM8%2014H2v1h6v-1Z%22%20fill%3D%22%23ff1c90%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%2013H3v1h1v-1ZM3%2012H2v1h1v-1ZM6%2010V8H5v3h1v3h1v-4H6ZM7%202v3H6v1h1v3h1V2H7Z%22%20fill%3D%22%23ffa5d3%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%208h-1v1h1V8ZM13%209h-1v1h1V9Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%2011H3v1h2v-1ZM3%2010H1v1h2v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%2012v-2H1v2h1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%203h-1v1h1V3Z%22%20fill%3D%22%23cdbafa%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%203H5v3h1V3Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%201H9v1h1V1ZM11%202h-1v1h1V2ZM6%2011H5v1h1v-1ZM15%2011h-1v1h1v-1ZM13%2012v1h-1v1h2v-2h-1ZM14%2014v1H2v1h13v-2h-1ZM2%2014H1v1h1v-1ZM16%207h-3v1h3V7ZM3%209H0v1h3V9Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M1%2014V9H0v5h1ZM16%2011V8h-1v3h1ZM6%202H5v1h1V2ZM4%203v7H3v1h2V3H4ZM12%208V3h-1v7h1V9h1V8h-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%202H8v2h1V2ZM10%206V4H9v4h1v1h1V6h-1ZM12%2010h-1v1h1v-1ZM9%2010H8v3h1v-3ZM11%2013h-1v1h1v-1ZM11%2011h-1v1h1v-1ZM12%2012h-1v1h1v-1Z%22%20fill%3D%22%23cdbafa%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%2014v-1h-1v1H8v1h6v-1h-2ZM13%2012h-1v1h1v-1ZM14%2011h-1v1h1v-1Z%22%20fill%3D%22%23816bee%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M7%200H4v1h3V0ZM11%201H7v1h4V1ZM9%206H8v4h1V6ZM1%205H0v6h1V5ZM15%202h-4v1h4V2Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%201H4v1h3V1ZM11%202H7v1h4V2Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%203h-4v1h4V3Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%2015H4v1h3v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%2014v-1H5v-2H4V5h1V3h1V2H4v1H2v4H1v4h1v2h1v1h1v1h3v-1H6Z%22%20fill%3D%22%23ffe361%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%2014H4v1h3v-1Z%22%20fill%3D%22%23ffb84b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%2014H7v1h4v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%2013v-1H9v-2H8V6h1V4h1V3H7v1H6v3H5v4h1v2h1v1h4v-1h-1Z%22%20fill%3D%22%23ffe361%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%2013h-4v1h4v-1ZM4%201H3v1h1V1ZM3%202H2v1h1V2ZM2%203H1v2h1V3ZM16%203h-1v1h1V3ZM15%204h-1v1h1V4ZM14%205h-1v2h1V5ZM16%2012h-1v1h1v-1ZM15%2011h-1v1h1v-1ZM14%209h-1v2h1V9ZM13%207h-1v2h1V7ZM4%2014H3v1h1v-1ZM3%2013H2v1h1v-1ZM2%2011H1v2h1v-2ZM5%205H4v6h1V5ZM7%202H6v1h1V2ZM6%203H5v2h1V3Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%205H1v2h1V5ZM6%205H5v2h1V5Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%203H4v2h1V3Z%22%20fill%3D%22%23ffb84b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%203h-1v1h1V3Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%202H3v1h1V2Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%202H5v1h1V2ZM9%204H8v2h1V4ZM10%203H9v1h1V3ZM5%2011H4v1h1v-1ZM4%2013H3v1h1v-1ZM3%2011H2v2h1v-2ZM8%2013v-1H7v-1H6v2h1v1h4v-1H8ZM9%2010H8v1h1v-1Z%22%20fill%3D%22%23ffb84b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%2013v-1H9v-2H8V6h1V4h1V3H7v1H6v3H5v4h1v2h1v1h4v-1h-1Z%22%20fill%3D%22url(%23badge-force-gradient-aaab0836-4133-4ac1-b74c-9e94f87aac26)%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%2012v-1h-1V9h-1V7h1V5h1V4h-3v1h-1v1H9v4h1v2h1v1h4v-1h-1Z%22%20fill%3D%22%23ff2c52%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M13%205h-1v2h1V5ZM14%204h-1v1h1V4ZM13%209h-1v1h1V9ZM12%2012v-1h-2v1h1v1h4v-1h-3Z%22%20fill%3D%22%23be0351%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%203H2v1h1V3ZM3%207H2v1h1V7ZM7%203H6v1h1V3Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%204h-1v1h1V4ZM10%206H9v1h1V6Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%204H9v2h1V4ZM7%2013H6v1h1v-1ZM6%2011H5v2h1v-2ZM11%2012h-1v1h1v-1ZM10%2010H9v2h1v-2Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cdefs%3E%3CradialGradient%20id%3D%22badge-force-gradient-aaab0836-4133-4ac1-b74c-9e94f87aac26%22%20cx%3D%220.75%22%20cy%3D%220.5%22%20r%3D%221%22%20fx%3D%220.75%22%20fy%3D%220.5%22%3E%3Cstop%20stop-color%3D%22%23ff2c52%22%20offset%3D%2230%25%22%3E%3C%2Fstop%3E%3Cstop%20stop-color%3D%22%23ffe361%22%20offset%3D%2270%25%22%3E%3C%2Fstop%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M15%202h-1V1h-3v3h-1V2H9V1H7v1H6v2H5V1H2v1H1v4h1v1h2v1h1v2h1v1h1v1h2v-1h1v-1h1V8h1V7h2V6h1V2Z%22%20fill%3D%22%23ff7fc0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%200H7v1h2V0ZM5%200H2v1h3V0ZM14%200h-3v1h3V0ZM15%201h-1v1h1V1ZM16%202h-1v4h1V2ZM10%201H9v1h1v2h1V1h-1ZM5%201v3h1V2h1V1H5ZM2%201H1v1h1V1ZM1%202H0v4h1V2ZM2%206H1v1h1V6ZM4%207H2v1h2V7ZM14%207h-2v1h2V7ZM15%206h-1v1h1V6ZM12%209V8h-1v2h4V9h-3ZM4%208v1H1v1h4V8H4ZM1%2010H0v4h1v-4ZM2%2014H1v1h1v-1ZM14%2015H2v1h12v-1ZM15%2014h-1v1h1v-1ZM16%2010h-1v4h1v-4ZM6%2010H5v1h1v-1ZM7%2011H6v1h1v-1ZM10%2011H9v1h1v-1ZM11%2010h-1v1h1v-1ZM9%2012H7v1h2v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%2010v1h-1v1H9v1H7v-1H6v-1H5v-1H1v4h1v1h12v-1h1v-4h-4Z%22%20fill%3D%22%236be473%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%2012H3v1h1v-1ZM3%2011H2v1h1v-1ZM12%2014v-1h-1v1H9v-1H7v1H5v-1H4v1H2v1h12v-1h-2ZM13%2012h-1v1h1v-1ZM14%2011h-1v1h1v-1ZM15%2013h-1v1h1v-1Z%22%20fill%3D%22%23008456%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%209H5v1h1V9ZM7%2010H6v1h1v-1ZM10%2010H9v1h1v-1ZM11%209h-1v1h1V9ZM12%207h-1v1h1V7ZM14%206h-1v1h1V6ZM15%204h-1v2h1V4ZM9%2011H7v1h2v-1Z%22%20fill%3D%22%23ff1c90%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%2012H9v1h1v-1ZM11%2011h-1v1h1v-1ZM12%2010h-1v1h1v-1ZM1%2010v2h1v-1h3v-1H1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%202H1v2h1V2ZM5%201H2v1h3V1ZM7%202H6v1h1V2ZM9%201H7v1h2V1ZM12%201h-1v2h1V2h2V1h-2Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M9%201H7v4h2V1ZM11%207V6h-1V5H6v1H5v1H1v2h4v1h1v1h1v4h2v-4h1v-1h1V9h4V7h-4Z%22%20fill%3D%22%23bcef42%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%200H3v1h1V0ZM6%205H5v1h1V5ZM11%205h-1v1h1V5ZM13%200h-1v1h1V0ZM14%201h-1v1h1V1ZM15%202h-1v1h1V2ZM16%203h-1v1h1V3ZM9%200H7v1h2V0Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%201H7v1h2V1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%203H7v1h2V3ZM9%204H7v1h2V4Z%22%20fill%3D%22%237fb134%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%2012H7v1h2v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%2014H7v1h2v-1ZM9%2011H7v1h2v-1Z%22%20fill%3D%22%237fb134%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%206H7v1h2V6ZM9%209H7v1h2V9ZM10%207H9v2h1V7Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%207h-1v2h1V7Z%22%20fill%3D%22%237fb134%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%207H6v2h1V7Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%206H5v2h1V6Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%201H2v1h1V1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%201v1H2v1H1v1h3V1H3Z%22%20fill%3D%22%236be473%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%201H3v1h1V1ZM3%202H2v1h1V2Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%203H1v1h3V3Z%22%20fill%3D%22%23008456%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%2012v3h1v-1h1v-1h1v-1h-3ZM1%2012v1h1v1h1v1h1v-3H1Z%22%20fill%3D%22%236be473%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%2012H1v1h3v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%2013v2h1v-2H3Z%22%20fill%3D%22%23008456%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%203V2h-1V1h-1v3h3V3h-1Z%22%20fill%3D%22%236be473%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M13%201h-1v1h1V1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M13%207h-1v1h1V7Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%208h-3v1h3V8Z%22%20fill%3D%22%237fb134%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%203h-3v1h3V3Z%22%20fill%3D%22%23008456%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%202H1v1h1V2ZM7%201H6v4h1V1ZM10%201H9v4h1V1ZM16%207h-1v2h1V7ZM15%206h-4v1h4V6ZM15%209h-4v1h4V9ZM1%207H0v2h1V7ZM5%206H1v1h4V6Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%207H1v2h1V8h2V7Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%209H1v1h4V9ZM1%203H0v1h1V3ZM4%2015H3v1h1v-1ZM6%2010H5v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%208H3v1h1V8ZM5%207H4v2h1V7Z%22%20fill%3D%22%237fb134%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%207H4v2h1V7Z%22%20fill%3D%22%233f581a%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%2010H6v1h4v-1Z%22%20fill%3D%22%237fb134%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%205H6v1h4V5Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%2010h-1v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%209h-1v1h1V9Z%22%20fill%3D%22%237fb134%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M13%2015h-1v1h1v-1ZM14%2014h-1v1h1v-1ZM15%2013h-1v1h1v-1ZM16%2012h-1v1h1v-1ZM9%2015H7v1h2v-1ZM3%2014H2v1h1v-1ZM2%2013H1v1h1v-1ZM7%2011H6v4h1v-4ZM10%2011H9v4h1v-4ZM4%204H1v1h4V1H4v3ZM12%204V1h-1v4h4V4h-3Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M1%2011v1h3v3h1v-4H1ZM11%2011v4h1v-3h3v-1h-4ZM1%2012H0v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M13%2014h-1v1h1v-1ZM14%2013h-1v1h1v-1ZM15%2012h-1v1h1v-1Z%22%20fill%3D%22%23008456%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M13%2012h-1v1h1v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%207H7v2h2V7Z%22%20fill%3D%22%237fb134%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%204H7v1h2V4ZM9%2011H7v1h2v-1ZM12%207h-1v2h1V7Z%22%20fill%3D%22%233f581a%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M10%204V3H9V1H7v2H6v1H5v1h1v1h1v1h2V6h1V5h1V4h-1Z%22%20fill%3D%22%2347baff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%2012v1H9v2H7v-2H6v-1H5v-1h1v-1h1V9h2v1h1v1h1v1h-1Z%22%20fill%3D%22%23ff2c52%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%200v1h2V0H7Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%201v1h2V1H7Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%206v1h2V6H7Z%22%20fill%3D%22%234282d8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%201H6v2h1V1ZM1%207H0v2h1V7ZM3%207V6H1v1h2ZM6%203H5v1h1V3Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%204H5v1h1V4ZM7%203H6v1h1V3Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%209v1h2V9H7Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%2014v1h2v-1H7ZM7%2012H6v1h1v-1ZM6%2011H5v1h1v-1Z%22%20fill%3D%22%23be0351%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%2010H6v1h1v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%2013h1v-1H9v1ZM10%2012h1v-1h-1v1ZM9%2011h1v-1H9v1Z%22%20fill%3D%22%23be0351%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M8%204H7v1h1V4Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%205H9v1h1V5ZM11%204h-1v1h1V4Z%22%20fill%3D%22%234282d8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%2010h1V9h2V7h-2V6h-1V5h-1v1h-1v1H9v2h1v1h1v1h1v-1Z%22%20fill%3D%22%23C7C7C7%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%207h-1v2h1V7Z%22%20fill%3D%22%23707070%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%206V5h-1v1h1ZM11%207V6h-1v1h1Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%2010V9h-1v1h1ZM10%209V8H9v1h1ZM13%2010V9h-1v1h1ZM12%2011v-1h-1v1h1Z%22%20fill%3D%22%23707070%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%2010H3V9H1V7h2V6h1V5h1v1h1v1h1v2H6v1H5v1H4v-1Z%22%20fill%3D%22%23C7C7C7%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M1%209h1V7H1v2Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%209h1V7H6v2Z%22%20fill%3D%22%23707070%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%206V5H4v1h1ZM4%207V6H3v1h1ZM5%208V7H4v1h1Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%2010V9H5v1h1ZM5%2011v-1H4v1h1Z%22%20fill%3D%22%23707070%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%204H4v1h1V4ZM6%205H5v1h1V5ZM7%206H6v1h1V6ZM9%207H7v2h2V7ZM10%209H9v1h1V9ZM11%2010h-1v1h1v-1ZM4%205H3v1h1V5ZM9%2016v-1H7v1h2ZM7%2013H6v2h1v-2ZM1%209v1h2V9H1ZM6%2012H5v1h1v-1ZM5%2011H4v1h1v-1ZM4%2010H3v1h1v-1ZM9%203h1V1H9v2ZM15%209h1V7h-1v2ZM15%207V6h-2v1h2ZM10%204h1V3h-1v1ZM11%205h1V4h-1v1ZM10%206h1V5h-1v1ZM9%207h1V6H9v1ZM6%2010h1V9H6v1ZM5%2011h1v-1H5v1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%205h1V4h-1v1ZM12%206h1V5h-1v1ZM9%2015h1v-2H9v2ZM13%209v1h2V9h-2ZM10%2013h1v-1h-1v1ZM11%2012h1v-1h-1v1ZM12%2011h1v-1h-1v1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M13%206V4h-1V1h-1v1h-1v1H9v1H8v1H3v1H2v2H1v4h1v1h1v1h1v1h8v-1h1v-1h1V6h-1Z%22%20fill%3D%22%23fd6214%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M0%208v4h1V8H0ZM15%209v3h1V9h-1ZM14%206v3h1V6h-1ZM13%204v2h1V4h-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%209v3h1V9h-1ZM13%206v3h1V6h-1ZM12%204v2h1V4h-1Z%22%20fill%3D%22%23ba3500%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M1%206v2h1V6H1ZM7%203H6v1h1V3ZM9%203H8v1h1V3ZM8%204H7v1h1V4ZM2%205v1h1V5H2ZM1%2012v1h1v-1H1ZM2%2013v1h1v-1H2ZM3%2014v1h1v-1H3ZM14%2012v1h1v-1h-1ZM13%2013v1h1v-1h-1ZM12%2014v1h1v-1h-1ZM4%2015v1h8v-1H4ZM3%204v1h1V4H3ZM4%203v1h1V3H4ZM5%202v1h1V2H5ZM9%202v1h1V2H9ZM10%201v1h1V1h-1ZM11%200v1h1V0h-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%201v1h1V1h-1ZM10%202v1h1V2h-1ZM9%203v1h1V3H9ZM8%204v1h1V4H8ZM5%203v1h1V3H5ZM4%204v1h1V4H4ZM6%204v1h1V4H6Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%204v1h1V4H5Z%22%20fill%3D%22%23fd6214%22%3E%3C%2Fpath%3E%3Cpath%20opacity%3D%22.5%22%20d%3D%22M11%204v1h1V4h-1ZM12%209V8h-1V6h-1v1H9v1H6V7H5v2H3v2h1v2h1v1h6v-1h1v-2h1V9h-1Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%205v1h1V5H3ZM2%206v2h1V6H2ZM4%208v1h1V8H4Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%2012v1h1v-1H2ZM3%2013v1h1v-1H3ZM12%2013v1h1v-1h-1ZM13%2012v1h1v-1h-1ZM4%2014v1h8v-1H4Z%22%20fill%3D%22%23ba3500%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M1%208v2h1V8H1ZM11%2010h-1V9H6v1H5v2h1v1h4v-1h1v-2Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%201v3h1V1h-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M7%202v1h2V2H7ZM9%201v1h4V1H9ZM13%202v1h1V2h-1ZM14%203v1h1V3h-1ZM15%204v5h1V4h-1ZM14%209v2h1V9h-1ZM13%2011v1h1v-1h-1ZM11%2012v1h2v-1h-2ZM9%2013v1h2v-1H9ZM7%2014v1h2v-1H7Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%204h-1V3h-1V2H9v1H7V2H3v1H2v1H1v5h1v2h1v1h2v1h2v1h2v-1h2v-1h2v-1h1V9h1V4Z%22%20fill%3D%22%23ff7fc0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%204h-1v5h1V4ZM14%209h-1v2h1V9ZM3%209H2v2h1V9ZM13%2011h-2v1h2v-1ZM11%2012H9v1h2v-1ZM9%2013H7v1h2v-1ZM7%2012H5v1h2v-1ZM5%2011H3v1h2v-1Z%22%20fill%3D%22%23ff1b90%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%201v1h4V1H3ZM2%202v1h1V2H2ZM1%203v1h1V3H1ZM0%204v5h1V4H0ZM1%209v2h1V9H1ZM2%2011v1h1v-1H2ZM3%2012v1h2v-1H3ZM5%2013v1h2v-1H5Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%202v1h4V2H3ZM9%202v1h4V2H9ZM7%203v1h2V3H7Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20opacity%3D%22.6%22%20d%3D%22M11%206V5H9v1H7V5H5v1H4v3h1v1h2.01v1h2v-1H11V9h1V6h-1Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M13%203v1h1V3h-1ZM2%203v1h1V3H2ZM3%204v1h1V4H3ZM1%204v2h1V4H1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M15%202V1H9v1H3v5H1v5h12V7h2V2Z%22%20fill%3D%22%23bcef42%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%2013v-1H5v1h6Z%22%20fill%3D%22%237fb134%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%202V1H9v1h6ZM9%203V2H5v1h4Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%2011v1h2v-1H3ZM13%2010h-1v2h1v-2ZM15%205h-1v2h1V5ZM14%207h-1v3h1V7Z%22%20fill%3D%22%237fb134%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M16%201h-1v6h1V1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%209H2v6h1V9Z%22%20fill%3D%22%234a8359%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%200H9v1h6V0ZM11%2013H5v1h6v-1ZM9%201H5v1h4V1ZM5%202H3v1h2V2ZM3%203H2v2h1V3ZM1%207H0v5h1v3h1v-3H1V7h1V5H1v2ZM13%2012h-2v1h2v-1ZM14%2010h-1v2h1v-2h1V7h-1v3ZM4%2013h1v-1H3v3h1v-2ZM3%2015H2v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%207h1V5H2v2ZM1%209h1V7H1v2ZM5%203H3v2h1V4h1V3Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%208h2V7H4v1ZM6%207h2V6H6v1ZM8%206h2V5H8v1ZM10%205h1V4h-1v1ZM11%204h1V3h-1v1Z%22%20fill%3D%22%234a8359%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%204v1h1V4H5Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%208v1h1V8H3Z%22%20fill%3D%22%234a8359%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M5%206H4v1H2v2h6v2H7v1H6v1H5v1H4v1h2v-1h1v-1h1v-1h1v-1h2v-1h1V9h2V7H7V6h1V5h1V4h1V3H8v1H7v1H5v1Z%22%20fill%3D%22%23ffe361%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M1%207H0v2h1V7Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%207H1v2h1V7Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M16%207h-1v2h1V7ZM3%206H1v1h2V6ZM6%204H4v1h2V4ZM4%205H3v1h1V5Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%206H3v1h1V6ZM5%205H4v1h1V5ZM6%206H5v1h1V6ZM7%204H6v1h1V4ZM8%203H7v1h1V3ZM8%2010H7v1h1v-1ZM7%2011H6v1h1v-1ZM6%2012H5v1h1v-1ZM5%2013H4v1h1v-1ZM4%2014H3v1h1v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%202h-1v1h1V2ZM13%209h-1v1h1V9ZM12%2010h-1v1h1v-1ZM10%2011H9v1h1v-1ZM9%2012H8v1h1v-1ZM15%208h-1v1h1V8Z%22%20fill%3D%22%23ffb84b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%207h-1v1h1V7Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%203h-1v1h1V3ZM10%204H9v1h1V4ZM9%205H8v1h1V5ZM8%206H7v1h1V6Z%22%20fill%3D%22%23ffb84b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%202H9v1h1V2Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%202H7v1h2V2ZM7%203H6v1h1V3ZM13%200h-3v1h3V0Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M13%201h-3v1h3V1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%206H8v1h7V6ZM10%201H9v1h1V1ZM14%201h-1v1h1V1ZM13%202h-1v1h1V2ZM12%203h-1v1h1V3ZM11%204h-1v1h1V4ZM10%205H9v1h1V5ZM15%209h-2v1h2V9ZM12%2011h-2v1h2v-1ZM13%2010h-1v1h1v-1ZM9%2013H7v1h2v-1ZM10%2012H9v1h1v-1ZM6%2015H3v1h3v-1ZM8%209H1v1h7V9ZM7%2014H6v1h1v-1ZM3%2014H2v1h1v-1ZM4%2013H3v1h1v-1ZM5%2012H4v1h1v-1ZM6%2011H5v1h1v-1ZM7%2010H6v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%202h-1v1h1V2Z%22%20fill%3D%22%23ffe361%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M14%205V3h-1V2h-1V1h-2v1h1v1h1v4h-1v1h-1v1H6V8H5V7H4V3h1V2h1V1H4v1H3v1H2v2H1v6h1v2h1v1h2v1h6v-1h2v-1h1v-2h1V5h-1Z%22%20fill%3D%22%23b79cf8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%200H4v1h2V0ZM2%203H1v2h1V3ZM5%203H4v4h1V3ZM10%208H6v1h4V8Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%209H6v1h4V9Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M1%205H0v6h1V5ZM11%2015H5v1h6v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%2010H1v1h1v-1ZM13%2012h-2v1H5v-1H3v-1H2v2h1v1h2v1h6v-1h2v-1h1v-2h-1v1ZM15%2010h-1v1h1v-1Z%22%20fill%3D%22%23816bee%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%201H3v1h1V1ZM3%202H2v1h1V2Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%201H4v1h2V1ZM4%202H3v1h1V2ZM3%203H2v1h1V3ZM2%205H1v1h1V5ZM3%206H2v1h1V6ZM5%207H4v1h1V7ZM6%208H5v1h1V8ZM12%207h-1v1h1V7ZM11%201h-1v1h1V1ZM11%208h-1v1h1V8Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%201H6v1h1V1ZM6%202H5v1h1V2ZM6%207H5v1h1V7ZM2%2011H1v2h1v-2ZM3%2013H2v1h1v-1ZM12%200h-2v1h2V0ZM13%2014h-2v1h2v-1ZM5%2014H3v1h2v-1ZM15%203h-1v2h1V3ZM12%203h-1v4h1V3ZM16%205h-1v6h1V5ZM13%201h-1v1h1V1ZM14%202h-1v1h1V2ZM10%201H9v1h1V1ZM11%202h-1v1h1V2ZM11%207h-1v1h1V7ZM15%2011h-1v2h1v-2ZM14%2013h-1v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%202H4v1h1V2Z%22%20fill%3D%22%23b79cf8%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M11%2012v-2h-1V9H6v1H5v2H4v3h8v-3h-1Z%22%20fill%3D%22%23ffe361%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%203V2h-2V1H4v1H2v1H1v6h1v1h2V9h8v1h2V9h1V3h-1Z%22%20fill%3D%22%23ff2c52%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%200H4v1h8V0Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%201H4v1h8V1ZM4%202H2v1h2V2ZM14%202h-2v1h2V2Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%2015H4v1h8v-1ZM1%203H0v6h1V3ZM4%201H2v1h2V1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%207V3H1v6h2V7H2Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%203h-1v6h1V3Z%22%20fill%3D%22%23be0351%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%206h-2v2h2V6ZM12%202h-2v2h2V2Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20opacity%3D%22.5%22%20d%3D%22M15%206h-1v2h1V6Z%22%20fill%3D%22%23be0351%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%207H6v1h4V7ZM12%208h-2v1h2V8ZM6%208H4v1h2V8Z%22%20fill%3D%22%23be0351%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%2010H5v2h1v-2Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%2010h-1v2h1v-2ZM11%2012v2H4v1h8v-3h-1Z%22%20fill%3D%22%23ffb84b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%2012H4v2h1v-2Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%209H2v1h2V9ZM14%209h-2v1h2V9Z%22%20fill%3D%22%23be0351%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M8%206H6v2h2V6Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20opacity%3D%22.5%22%20d%3D%22M8%207H6v1h2V7Z%22%20fill%3D%22%23be0351%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%208H6v1h4V8Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M10%209H6v1h4V9Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%202H1v1h1V2Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%203H4v1h1V3Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%2012H3v3h1v-3ZM5%2010h1V9H4v1H2v1h2v1h1v-2ZM2%209H1v1h1V9ZM16%203h-1v6h1V3ZM14%201h-2v1h2V1ZM15%202h-1v1h1V2ZM14%2010h-2V9h-2v1h1v2h1v3h1v-3h-1v-1h2v-1h1V9h-1v1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M14%204V3h-1V2h-1V1H4v1H3v1H2v1H1v6h1v1h1v1h1v2h1v1h6v-1h1v-2h1v-1h1v-1h1V4h-1Z%22%20fill%3D%22%23d1cdd5%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%201H3v1h1V1ZM3%202H2v1h1V2ZM2%203H1v1h1V3ZM4%2012H3v2h1v-2ZM3%2011H2v1h1v-1ZM5%2014H4v1h1v-1ZM2%2010H1v1h1v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%2011H3v1h1v-1ZM5%2013H4v1h1v-1ZM3%2010H2v1h1v-1ZM7%207H4v3h3V7Z%22%20fill%3D%22%23847d8b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%208H5v2h2V8Z%22%20fill%3D%22%2357595f%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%207H9v3h3V7Z%22%20fill%3D%22%23847d8b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%208h-2v2h2V8Z%22%20fill%3D%22%2357595f%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%2012.01h1v-1h-1v1ZM11%2014.01h1v-1h-1v1ZM13%2011.01h1v-1h-1v1Z%22%20fill%3D%22%23847d8b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M1%204H0v6h1V4Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%204H1v6h1V4Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%202.01h1v-1h-1v1ZM13%203.01h1v-1h-1v1ZM14%204.01h1v-1h-1v1ZM12%2014.01h1v-2h-1v2ZM13%2012.01h1v-1h-1v1ZM11%2015.01h1v-1h-1v1ZM14%2011.01h1v-1h-1v1ZM15%2010.01h1v-6h-1v6Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%2010.01h1v-6h-1v6Z%22%20fill%3D%22%23847d8b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%200v1h8V0H4Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%202H3v1h1V2ZM3%203H2v1h1V3ZM4%204H3v1h1V4ZM12%203.01h1v-1h-1v1ZM13%204.01h1v-1h-1v1ZM4%201v1h8V1H4Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%2015v1h6v-1H5Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%2014v1h6v-1H5Z%22%20fill%3D%22%23847d8b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%2013H6v2h1v-2ZM10%2013H9v2h1v-2Z%22%20fill%3D%22%2357595f%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M13%206V5h-1V4h-1V3h-1V2H9V1H7v1H6v1H5v1H4v1H3v1H2v2H1v5h1v1h2v1h8v-1h2v-1h1V8h-1V6h-1Z%22%20fill%3D%22%230abbff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%200v1h2V0H7ZM6%201v1h1V1H6ZM9%201v1h1V1H9ZM10%202v1h1V2h-1ZM11%203v1h1V3h-1ZM12%204v1h1V4h-1ZM13%205v1h1V5h-1ZM14%206v2h1V6h-1ZM1%206v2h1V6H1ZM0%208v5h1V8H0ZM15%208v5h1V8h-1ZM5%202v1h1V2H5ZM4%203v1h1V3H4ZM3%204v1h1V4H3ZM2%205v1h1V5H2ZM1%2013v1h1v-1H1ZM14%2013v1h1v-1h-1ZM4%2015v1h8v-1H4Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%2014v1h8v-1H4Z%22%20fill%3D%22%234282d8%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%2014v1h2v-1H2ZM14%2015v-1h-2v1h2Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%201v1h2V1H7Z%22%20fill%3D%22%23ffffff%22%3E%3C%2Fpath%3E%3Cpath%20opacity%3D%22.5%22%20d%3D%22M11%208V7h-1V6H9V5H7v1H6v1H5v1H4v3h1v1h6v-1h1V8h-1Z%22%20fill%3D%22%23fff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M6%202v1h1V2H6ZM5%203v1h1V3H5ZM6%204v1h1V4H6ZM4%204v1h1V4H4ZM3%205v1h1V5H3ZM2%206v2h1V6H2ZM1%208v2h1V8H1Z%22%20fill%3D%22%23ffffff%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M12%205v1h1V5h-1ZM13%206v2h1V6h-1ZM14%208v4h-1v1h-1v1h2v-1h1V8h-1ZM2%2014h2v-1H2v1Z%22%20fill%3D%22%234282d8%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20role%3D%22img%22%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M11%201v1h-1v1H9v1H8v1H7v2H6v1h2v2h1V9h2V8h1V7h1V6h1V5h1V1h-4Z%22%20fill%3D%22%23d1cdd5%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%209h1v1h2v2h1v1h2v1h2v-2H9v-1H8v-1H7V9H6V8H5V7H4V5H2v2h1v2Z%22%20fill%3D%22%23ffe361%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%2011H3v2h2v-2ZM3%2013H1v2h2v-2Z%22%20fill%3D%22%23ffe361%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%201h-1v1h1V1ZM10%202H9v1h1V2ZM9%203H8v1h1V3ZM8%204H7v1h1V4ZM7%205H6v2h1V5ZM5%205H4v2h1V5ZM2%205H1v2h1V5ZM3%207H2v2h1V7ZM11%209H9v1h2V9ZM11%2011H9v1h2v-1ZM12%2012h-1v2h1v-2Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M15%201h-1v4h1V1Z%22%20fill%3D%22%23847d8b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M1%2013H0v2h1v-2ZM11%2014H9v1h2v-1ZM9%2013H7v1h2v-1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M5%2012H3v1h2v-1ZM3%2014H1v1h2v-1Z%22%20fill%3D%22%23ffb84b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M3%2014v1h1v-1h1v-1H3v1ZM6%2012v-2H4V9H3v2h2v2h2v-1H6ZM3%2012v-1H2v1H1v1h2v-1ZM3%2015H1v1h2v-1ZM4%204H2v1h2V4ZM7%209v1h1V8H6v1h1Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M13%203h-1v1h1V3ZM12%204h-1v1h1V4ZM11%205h-1v1h1V5ZM10%206H9v1h1V6ZM9%207H8v1h1V7Z%22%20fill%3D%22%23847d8b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M7%207H6v1h1V7Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%208H3v1h1V8ZM3%206H2v1h1V6ZM5%209H4v1h1V9ZM7%2011H6v1h1v-1ZM8%2012H7v1h1v-1ZM10%2013H9v1h1v-1Z%22%20fill%3D%22%23ffb84b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M9%2010H8v1h1v-1ZM6%207H5v1h1V7ZM15%205h-1v1h1V5ZM14%206h-1v1h1V6ZM13%207h-1v1h1V7ZM12%208h-1v1h1V8ZM11%200v1h4v4h1V0h-5Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M11%2012h-1v1h1v-1ZM9%2011H8v1h1v-1ZM8%2010H7v1h1v-1ZM7%209H6v1h1V9ZM6%208H5v1h1V8ZM5%207H4v1h1V7Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M8%205H7v1h3V5H9V4H8v1ZM10%202v1H9v1h3V3h-1V2h-1ZM14%201h-3v1h3V1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M14%205h-1v1h1V5ZM13%206h-1v1h1V6ZM12%207h-1v1h1V7ZM11%208h-1v1h1V8ZM9%209H8v1h1V9Z%22%20fill%3D%22%23847d8b%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M4%205H3v1h1V5ZM4%2011H3v1h1v-1ZM2%2013H1v1h1v-1Z%22%20fill%3D%22%23f0f0f0%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_490_474)%22%3E%0A%3Cpath%20d%3D%22M9.99999%2018V20H14V26H8.00003V30H24V26H18V20H22V18H24V16H28V14H30V7.99998H28V5.99998H24V2H8.00003V6H4.00003V7.99998H2V14H3.99999V16H7.99999V18H9.99999Z%22%20fill%3D%22%23FFE361%22%2F%3E%0A%3Cpath%20d%3D%22M24%2030H8V32H24V30Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M24%2028H8V30H24V28Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M26%2026H24V30H26V26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%2018V16H4V18H8Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%2026H6V30H8V26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M10%2020V22H12V24H8V26H14V20H10Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M0%2014H2V8H0V14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M2%2014H4V8H2V14Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M10%2016H12V8H10V16Z%22%20fill%3D%22%23FD6214%22%2F%3E%0A%3Cpath%20d%3D%22M6%2014H8V8H6V14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M24%2014H26V8H24V14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M24%2016H22V14H18V16H14V20H16V26H18V20H22V18H24V16Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M10%2018H8V20H10V18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M10%2016H8V18H10V16Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M12%2018H10V20H12V18Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M14%2016H12V18H14V16Z%22%20fill%3D%22%23FD6214%22%2F%3E%0A%3Cpath%20d%3D%22M14%2014H12V16H14V14Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M22%2014H20V16H22V14Z%22%20fill%3D%22%23FD6214%22%2F%3E%0A%3Cpath%20d%3D%22M28%2014H24V16H28V14Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M20%2016H18V18H20V16Z%22%20fill%3D%22%23FD6214%22%2F%3E%0A%3Cpath%20d%3D%22M22%204H20V14H22V4Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M12%204H10V7.99998H12V4Z%22%20fill%3D%22%23FFE361%22%2F%3E%0A%3Cpath%20d%3D%22M28%208V6H24V8H28Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M16%2020H14V24H16V20Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M3.99999%2014H2V16H3.99999V14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%2014V8H4V16H8V14H6Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M3.99999%206H2V8H3.99999V6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M20%2024V22H22V20H18V26H24V24H20Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2018V16H24V18H28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M32%208H30V14H32V8Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%208H26V14H28V8Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M26%204V0H6V4H4V6H8V2H24V6H28V4H26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M22%2020H24V18H22V20Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2016H30V14H28V16Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%208H30V6H28V8Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M14%2026H8V28H14V26Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M8%202V16H10V4H12V14H14V4H24V2H8Z%22%20fill%3D%22white%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_490_474%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_490_514)%22%3E%0A%3Cpath%20d%3D%22M4.00001%2030V28H2V18H4.00001V16H6.00001V14H8.00001V12H24V14H26V16H28V18H30V28H28V30H4.00001Z%22%20fill%3D%22%23FFE361%22%2F%3E%0A%3Cpath%20d%3D%22M28%2030H4V32H28V30Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%202V4H8V6H24V4H26V2H6Z%22%20fill%3D%22%23FFE361%22%2F%3E%0A%3Cpath%20d%3D%22M2%2030H4.00001V28H2V30Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M2%2018H4.00001V16H2V18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%2018H6V16H4V18Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M6%2016H8V14H6V16Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M8%2014H10V12H8V14Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M22%2014H24V12H22V14Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M18%2024H20V16H18V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M12%2024H14V16H12V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2020H30V18H28V20Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M4%2016H6V14H4V16Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%2014H8V12H6V14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%206H8V4H6V6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%204H14V2H8V4Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M2%2018V24H3.99999V18H2Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M18%2024H14V26H18V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M18%2014H14V16H18V14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M18%2016H14V24H18V16Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M4%2028V24H2V28H4Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M30%2028V24H28V28H30Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M4%2030H28V26H4V30Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M0%2028H2V18H0V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%2028H28V30H30V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%2016H28V18H30V16Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2014H26V16H28V14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%2012H24V14H26V12Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%204H24V6H26V4Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%200H6H4V4H6V2H26V4H28V0H26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M24%206V4H8V6H24Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M10%208V12H22V8H10Z%22%20fill%3D%22%23AD7A60%22%2F%3E%0A%3Cpath%20d%3D%22M32%2018H30V28H32V18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%206V12H10V8H22V12H24V6H8Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M18%2016H14V18H18V16Z%22%20fill%3D%22white%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_490_514%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_490_551)%22%3E%0A%3Cpath%20d%3D%22M32%2023.859V18H30V23.859H32Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M32%2024V18H30V24H32Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M2%2014V8H0V14H2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%2014V6H22V2H10V6H4V8H2V14H4V16H10V18H2V26H10V30H22V26H28V24H30V18H28V16H22V14H30Z%22%20fill%3D%22%236BE473%22%2F%3E%0A%3Cpath%20d%3D%22M30%2024H28V26H30V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%2018H24V20H26V18Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M24%2016H16V18H24V16Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M10%206H4V8H10V6Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M14%2018H12V20H14V18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M16%2012H14V14H16V12Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M16%2010H14V12H16V10Z%22%20fill%3D%22%23008456%22%2F%3E%0A%3Cpath%20d%3D%22M14%2020H12V22H14V20Z%22%20fill%3D%22%23008456%22%2F%3E%0A%3Cpath%20d%3D%22M12%2018H10V20H12V18Z%22%20fill%3D%22%23008456%22%2F%3E%0A%3Cpath%20d%3D%22M18%2012H16V14H18V12Z%22%20fill%3D%22%23008456%22%2F%3E%0A%3Cpath%20d%3D%22M4%206H2V8H4V6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%208H2V10H4V8Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M22%2026V30H10V26H2.00001V18H12V16H4.00001V14H2.00001V16H0V28H8.00001V32H24V28H28V26H22Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%206V14H30V6H26Z%22%20fill%3D%22%23008456%22%2F%3E%0A%3Cpath%20d%3D%22M18%202V6H22V2H18Z%22%20fill%3D%22%23008456%22%2F%3E%0A%3Cpath%20d%3D%22M18%2026V30H22V26H18Z%22%20fill%3D%22%23008456%22%2F%3E%0A%3Cpath%20d%3D%22M28%2018V16H24V18H26V24H24V26H28V24H30V18H28Z%22%20fill%3D%22%23008456%22%2F%3E%0A%3Cpath%20d%3D%22M24%2010V8H22V6H18V2H10V4H14V6H16V8H18V10H20V12H22V14H26V10H24Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M18%2024V22H16V20H14V22H12V20H10V18H2V20H8V22H10V24H12V26H14V28H16V30H18V26H20V24H18Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M24%204V0H8V4H4V6H10V2H22V6H24H30V14H16V16H28V18H30V16H32V4H24Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_490_551%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_490_209)%22%3E%0A%3Cmask%20id%3D%22mask0_490_209%22%20style%3D%22mask-type%3Aluminance%22%20maskUnits%3D%22userSpaceOnUse%22%20x%3D%220%22%20y%3D%220%22%20width%3D%2232%22%20height%3D%2232%22%3E%0A%3Cpath%20d%3D%22M32%200H0V32H32V0Z%22%20fill%3D%22white%22%2F%3E%0A%3C%2Fmask%3E%0A%3Cg%20mask%3D%22url(%23mask0_490_209)%22%3E%0A%3Cpath%20d%3D%22M26%2016V12H28V8H30V2H22V6H20V14H22V16H10V14H12V6H10V2H2V8H4V12H6V16H8V18H6V20H4V24H2V28H4V30H28V28H30V24H28V20H26V18H24V16H26Z%22%20fill%3D%22%23D1CDD5%22%2F%3E%0A%3Cpath%20d%3D%22M10%2016H8V12H6V8H4V4H8V8H10V16Z%22%20fill%3D%22%23FF7FC0%22%2F%3E%0A%3Cpath%20d%3D%22M24%2016H22V8H24V4H28V8H26V12H24V16Z%22%20fill%3D%22%23FF7FC0%22%2F%3E%0A%3Cpath%20fill-rule%3D%22evenodd%22%20clip-rule%3D%22evenodd%22%20d%3D%22M18%2022H20V24H22V26H24V30H8V26H10V24H12V22H14V18H18V22Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M18%2024V26H14V24H18Z%22%20fill%3D%22%23FF1B90%22%2F%3E%0A%3Cpath%20d%3D%22M28%2030V32H4V30H28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%2030H2V28H4V30Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%2030H28V28H30V30Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%2028H2V26H4V28Z%22%20fill%3D%22%23847D8B%22%2F%3E%0A%3Cpath%20d%3D%22M30%2028H28V26H30V28Z%22%20fill%3D%22%23847D8B%22%2F%3E%0A%3Cpath%20d%3D%22M2%2028H0V24H2V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M32%2028H30V24H32V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%2024H2V20H4V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%2024H28V20H30V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%2020H4V18H6V20Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2020H26V18H28V20Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%2018H6V16H8V18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%2018H24V16H26V18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%2016H4V12H6V16Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M14%2014H18V6H20V14H22V16H10V14H12V6H14V14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2016H26V12H28V16Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%2012H2V8H4V12Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%2012H28V8H30V12Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M2%208H0V2H2V8Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M32%208H30V2H32V8Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M12%206H10V2H12V6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M22%206H20V2H22V6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M10%202H2V0H10V2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%202H22V0H30V2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M12%2024H10V20H12V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M22%2024H20V20H22V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2028H24V30H28V28Z%22%20fill%3D%22%23847D8B%22%2F%3E%0A%3Cpath%20d%3D%22M8%2028H4V30H8V28Z%22%20fill%3D%22%23847D8B%22%2F%3E%0A%3C%2Fg%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_490_209%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_490_248)%22%3E%0A%3Cpath%20d%3D%22M6%204V10H22V12H19.9999V14H17.9999V16H30V20H28V22H16V28H2V20V8H4V4H6Z%22%20fill%3D%22%23F6A830%22%2F%3E%0A%3Cpath%20d%3D%22M16%2016V18H14V22H12V24H6V22H4V20H2V28H16V22H28V20H30V16H16Z%22%20fill%3D%22%23FFE880%22%2F%3E%0A%3Cpath%20d%3D%22M18%2024H16V28H18V24Z%22%20fill%3D%22%23FF1C90%22%2F%3E%0A%3Cpath%20d%3D%22M16%204H14V8H16V4Z%22%20fill%3D%22%23F6A830%22%2F%3E%0A%3Cpath%20d%3D%22M10%204V2H6V4H10Z%22%20fill%3D%22%23F6A830%22%2F%3E%0A%3Cpath%20d%3D%22M8%2010H12V4H8V10Z%22%20fill%3D%22%23FF7FC0%22%2F%3E%0A%3Cpath%20d%3D%22M16%208H20V4H16V8Z%22%20fill%3D%22%23FF7FC0%22%2F%3E%0A%3Cpath%20d%3D%22M18%2024V30H22V24H18Z%22%20fill%3D%22%23FF7FC0%22%2F%3E%0A%3Cpath%20d%3D%22M24%2016V18H26V20H30V16H24Z%22%20fill%3D%22%23705224%22%2F%3E%0A%3Cpath%20d%3D%22M18%202H16V4H18V2Z%22%20fill%3D%22%23F6A830%22%2F%3E%0A%3Cpath%20d%3D%22M20%202H18V4H20V2Z%22%20fill%3D%22%23FF7FC0%22%2F%3E%0A%3Cpath%20d%3D%22M24%2012H22V14H24V12Z%22%20fill%3D%22%23F6A830%22%2F%3E%0A%3Cpath%20d%3D%22M18%2028H2V30H18V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M2%2028V8H0V28H2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%204H2V8H4V4Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%204H6V10H8V4Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M22%2032V30H18V32H22Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M12%2018H14V12H12V18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%202H4V4H6V2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M16%202H14V4H16V2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%2010H4V12H6V10Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M24%2010H22V12H24V10Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28.0001%2020V22H16V24H22.0001V30H24.0001V26H26.0001V24H30.0001V20H28.0001Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26.0001%2014V12H24.0001V14H22.0001V12H20V14H18V16H30.0001V20H32.0001V14H26.0001Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%200V2H10V4H12V0H6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M16%200V2H20V8H14V4H12V10H22.0001V0H16Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_490_248%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_490_352)%22%3E%0A%3Cpath%20d%3D%22M4%202H8V4H10V6H12V8H20V6H22V4H24V2H28V12H30V26H28V28H26V30H6V28H4V26H2V12H4V2Z%22%20fill%3D%22%2374767F%22%2F%3E%0A%3Cpath%20d%3D%22M26%2030V32H6V30H26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2030H26V28H28V30Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2028H26V26H28V28Z%22%20fill%3D%22%23D1CDD5%22%2F%3E%0A%3Cpath%20d%3D%22M6%2028H4V26H6V28Z%22%20fill%3D%22%23D1CDD5%22%2F%3E%0A%3Cpath%20d%3D%22M6%2030H4V28H6V30Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M10%204H8V2H10V4Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M12%206H10V4H12V6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%202H4V0H8V2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M22%202H24V4H22V2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M20%204H22V6H20V4Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M20%2020H22V22H20V20Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M18%2022H24V24H18V22Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M8%2022H14V24H8V22Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M8%2024H24V26H8V24Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M6%2026.001H26V28.001H6V26.001Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M10%2020H12V22H10V20Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M12%2018.0005H20V20.0004H12V18.0005Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M24%200H28V2H24V0Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M20%208H12V6H20V8Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%2028H28V26H30V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2026H26V24H28V26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%2028H2V26H4V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%2026H4V24H6V26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M32%2026H30V12H32V26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%2012H28V0H30V12Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%2012H2V0H4V12Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M2%2026H0V12H2V26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M20%205.99951H22V11.9995H20V5.99951Z%22%20fill%3D%22%23353639%22%2F%3E%0A%3Cpath%20d%3D%22M10%205.99951H12V11.9995H10V5.99951Z%22%20fill%3D%22%23353639%22%2F%3E%0A%3Cpath%20d%3D%22M14%207.99951H18V13.9997H14V7.99951Z%22%20fill%3D%22%23353639%22%2F%3E%0A%3Cpath%20d%3D%22M24%206H26V8H24V6Z%22%20fill%3D%22%23FF7FC0%22%2F%3E%0A%3Cpath%20d%3D%22M26%204H28V10H26V4Z%22%20fill%3D%22%23FF7FC0%22%2F%3E%0A%3Cpath%20d%3D%22M24%2017.9999H22V14H24V17.9999Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M10%2017.9999H8V14H10V17.9999Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%208H6V6H8V8Z%22%20fill%3D%22%23FF7FC0%22%2F%3E%0A%3Cpath%20d%3D%22M6%2010H4V4H6V10Z%22%20fill%3D%22%23FF7FC0%22%2F%3E%0A%3Cpath%20d%3D%22M30%2022H24V20H30V22Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%2022H2V20H8V22Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%2028H6V30H26V28Z%22%20fill%3D%22%23D1CDD5%22%2F%3E%0A%3Cpath%20d%3D%22M20%2022H12V20H20V22Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M18%2024H14V22H18V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M18%2018H14V14H18V18Z%22%20fill%3D%22white%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_490_352%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_490_316)%22%3E%0A%3Cpath%20d%3D%22M30%2012H26V16H30V12Z%22%20fill%3D%22%23B88166%22%2F%3E%0A%3Cpath%20d%3D%22M5.99999%2012H2V16H5.99999V12Z%22%20fill%3D%22%23B88166%22%2F%3E%0A%3Cpath%20d%3D%22M20%2028H12V10H14V8H18V10H20V28Z%22%20fill%3D%22%23B88166%22%2F%3E%0A%3Cpath%20d%3D%22M20%2012V14H18V20H22V22H24V12H20Z%22%20fill%3D%22%2387553B%22%2F%3E%0A%3Cpath%20d%3D%22M12%2012V14H14V20H10V22H8V12H12Z%22%20fill%3D%22%2387553B%22%2F%3E%0A%3Cpath%20d%3D%22M20%2024H12V26H20V24Z%22%20fill%3D%22%2387553B%22%2F%3E%0A%3Cpath%20d%3D%22M30%2014H26V16H30V14Z%22%20fill%3D%22%2387553B%22%2F%3E%0A%3Cpath%20d%3D%22M5.99999%2014H2V16H5.99999V14Z%22%20fill%3D%22%2387553B%22%2F%3E%0A%3Cpath%20d%3D%22M18%2028H14V30H18V28Z%22%20fill%3D%22%2387553B%22%2F%3E%0A%3Cpath%20d%3D%22M20%208H18V10H20V8Z%22%20fill%3D%22%23D1CDD5%22%2F%3E%0A%3Cpath%20d%3D%22M14%208H12V10H14V8Z%22%20fill%3D%22%23D1CDD5%22%2F%3E%0A%3Cpath%20d%3D%22M22%2010H20V12H22V10Z%22%20fill%3D%22%23D1CDD5%22%2F%3E%0A%3Cpath%20d%3D%22M12%2010H10V12H12V10Z%22%20fill%3D%22%23D1CDD5%22%2F%3E%0A%3Cpath%20d%3D%22M12%2010H8V6H6V4H4V2H10V4H12V10Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M20%2010H24V6H26V4H28V2H22V4H20V10Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M24%204H22V6H24V4Z%22%20fill%3D%22%23D1CDD5%22%2F%3E%0A%3Cpath%20d%3D%22M10%204H8V6H10V4Z%22%20fill%3D%22%23D1CDD5%22%2F%3E%0A%3Cpath%20d%3D%22M10%200H4V2H10V0Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%200H22V2H28V0Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M12%2018V14H10V18H12Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M22%2018V14H20V18H22Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M18%2024H14V26H18V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M18%2020H14V22H18V20Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%2010V6H24V10H22V12H24V22H26V18H30V16H26V12H30V16H32V10H26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M10%2010H8V6H6V10H0V16H2V12H6V16H2V18H6V22H8V12H10V10Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M22%2022V20H20V28H22V24H24V22H22Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M20%2028H18V30H20V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M14%2030V28H12V30H10V32H18V30H14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M10%2020V22H8V24H10V28H12V20H10Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%204V2H2V6H6V4H4Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M12%202H10V4H12V2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M18%204V6H14V4H12V8H20V4H18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M22%202H20V4H22V2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%202V4H26V6H30V2H28Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_490_316%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cpath%20d%3D%22M18%204V6H14V4H6V6H4V14H2V24H4V26H8V28H24V26H28V24H30V14H28V6H26V4H18Z%22%20fill%3D%22%236BE473%22%2F%3E%0A%3Cpath%20d%3D%22M26%206V4H20V6H26Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M26%2014V12H20V14H26Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M28%2012V6H26V12H28Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M20%2012V6H18V12H20Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M12%206V4H6V6H12Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M12%2014V12H6V14H12Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M14%2012V6H12V12H14Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M6%2012V6H4V12H6Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M6%2020V24H8V26H24V24H26V20H6Z%22%20fill%3D%22%23FFE361%22%2F%3E%0A%3Cpath%20d%3D%22M24%2026H8V28H24V26Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M26%2026V24H24V26H26Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M7.99998%2026V24H6V26H7.99998Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M28%2026V24H26V26H28Z%22%20fill%3D%22%23008456%22%2F%3E%0A%3Cpath%20d%3D%22M6.00002%2026V24H4V26H6.00002Z%22%20fill%3D%22%23008456%22%2F%3E%0A%3Cpath%20d%3D%22M30%2022H28V24H30V22Z%22%20fill%3D%22%23008456%22%2F%3E%0A%3Cpath%20d%3D%22M4%2022H2V24H4V22Z%22%20fill%3D%22%23008456%22%2F%3E%0A%3Cpath%20d%3D%22M28%2028V26H24V28H28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M18%206V4H14V6H18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%204V2H18V4H26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M14%204V2H6V4H14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%2028V26H4V28H8Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%2024H28V26H30V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%204H26V6H28V4Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%204H4V6H6V4Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%2024H2V26H4V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M24%2028H8V30H24V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M32%2024V14H30V24H32Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%2014V6H28V14H30Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%2014V6H2V14H4Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M2%2024V14H0V24H2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%2012V6H20V12H26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M12%2012V6H6V12H12Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%2018H6V20H26V18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2016H26V18H28V16Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M14%2014H12V16H14V14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M20%2014H18V16H20V14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%2016H4V18H6V16Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cpath%20d%3D%22M24%204H8V6H6V8H4V10H2V16H4V18H6V20H8V22H10V24H12V26H14V28H18V26H20V24H22V22H24V20H26V18H28V16H30V10H28V8H26V6H24V4Z%22%20fill%3D%22%2300BBFF%22%2F%3E%0A%3Cpath%20d%3D%22M16%2026H14V28H16V26Z%22%20fill%3D%22%234282D8%22%2F%3E%0A%3Cpath%20d%3D%22M14%2024H12V26H14V24Z%22%20fill%3D%22%234282D8%22%2F%3E%0A%3Cpath%20d%3D%22M12%2022H10V24H12V22Z%22%20fill%3D%22%234282D8%22%2F%3E%0A%3Cpath%20d%3D%22M10%2020H8V22H10V20Z%22%20fill%3D%22%234282D8%22%2F%3E%0A%3Cpath%20d%3D%22M8%2018H6V20H8V18Z%22%20fill%3D%22%234282D8%22%2F%3E%0A%3Cpath%20d%3D%22M6%2016H4V18H6V16Z%22%20fill%3D%22%234282D8%22%2F%3E%0A%3Cpath%20d%3D%22M4%2014H2V16H4V14Z%22%20fill%3D%22%234282D8%22%2F%3E%0A%3Cpath%20d%3D%22M8%206H6V8H8V6Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M6%208H4V10H6V8Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M24.0001%2014V16H22.0001V18H20V20H18V22H16V26H18V24H20V22H22.0001V20H24.0001V18H26.0001V16H28.0001V14H24.0001Z%22%20fill%3D%22%234282D8%22%2F%3E%0A%3Cpath%20opacity%3D%220.5%22%20d%3D%22M8%2014V16H10V18H12V20H14V22H16V26H14V24H12V22H10V20H8V18H6V16H4V14H8Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M4%2010H2V14H4V10Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M8%204V6H24V4H8Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M15.9961%2013.9919V21.992H13.9961V19.9919H11.9961V17.9919H9.99609V15.9919H7.99609V13.9919H15.9961Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M15.9961%2013.9919H23.9961V11.9919H21.9961V9.99194H19.9961V7.99194H17.9961V5.99194H15.9961V13.9919Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20opacity%3D%220.5%22%20d%3D%22M29.9961%209.99194V13.9919H23.9961V5.99194H25.9961V7.99194H27.9961V9.99194H29.9961Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M8%206V12H10V10H12V8H14V6H8Z%22%20fill%3D%22%234282D8%22%2F%3E%0A%3Cpath%20d%3D%22M4%208H2V10H4V8Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%2016H2V18H4V16Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%2018H4V20H6V18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%2020H6V22H8V20Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M10%2022H8V24H10V22Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M12%2024H10V26H12V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M14%2026H12V28H14V26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%206H4V8H6V6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%204H6V6H8V4Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2010H30V8H28V10Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2018H30V16H28V18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%2020H28V18H26V20Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M24%2022H26V20H24V22Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M22%2024H24V22H22V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M20%2026H22V24H20V26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M18%2028H20V26H18V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%208H28V6H26V8Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M24%206H26V4H24V6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M2%2010H0V16H2V10Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M32%2010H30V16H32V10Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M14%2028V30H18V28H14Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M8%202V4H24V2H8Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_490_439)%22%3E%0A%3Cpath%20d%3D%22M2%204V28H3.99999V30H28V28H30V4H28V6H26V8H22V6H20V4H18V2H14V4H12V6H9.99999V8H5.99999V6H3.99999V4H2Z%22%20fill%3D%22%23FFE361%22%2F%3E%0A%3Cpath%20d%3D%22M2%206H3.99999V4H2V6Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M4%208H6V6H4V8Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M10%208H12V6H10V8Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M20%208H22V6H20V8Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M18%204V2H14V4H12V6H14V10H18V6H20V4H18Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M4%2010V8H2V26H4V28H6V10H4Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M26%2010V8H28V30H24V10H26Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M9.99998%2010H6V30H9.99998V10Z%22%20fill%3D%22%23FFB84B%22%2F%3E%0A%3Cpath%20d%3D%22M14%2030H18V26H14V30Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M20%2014V12H18V10H14V12H12V14H10V16H12V22H14V24H18V22H20V16H22V14H20Z%22%20fill%3D%22%23FF1C90%22%2F%3E%0A%3Cpath%20d%3D%22M14%2024H18V20H14V24Z%22%20fill%3D%22%23FF7FC0%22%2F%3E%0A%3Cpath%20d%3D%22M18%2014V12H14V14H12V18H20V14H18Z%22%20fill%3D%22%23FF7FC0%22%2F%3E%0A%3Cpath%20d%3D%22M14%2018H18V14H14V18Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M2%2030H3.99999V28H2V30Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M4%206H6V4H4V6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M10%206H12V4H10V6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M12%204H14V2H12V4Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M14%202H18V0H14V2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M6%208H10V6H6V8Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M18%204H20V2H18V4Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M20%206H22V4H20V6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M26%206H28V4H26V6Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M22%208H26V6H22V8Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2030H30V28H28V30Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M2%202.00001V0H0V28H2V4.00001H4V2.00001H2Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%200V2.00001H28V4.00001H30V28H32V0H30Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M28%2030H4V32H28V30Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M14%2026H18V24H14V26Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M18%2024H20V22H18V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M12%2024H14V22H12V24Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M10%2022H12V16H10V22Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M20%2022H22V16H20V22Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_490_439%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_485_63)%22%3E%0A%3Cpath%20d%3D%22M12%2026H10V24H12V26ZM4%2022H2V18H4V22ZM8%2012H4V14H2V10H8V12ZM28%2012H24V10H28V12ZM14%204H12V8H10V2H14V4ZM22%204H18V2H22V4Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M18%2024H20V28H10V26H12V22H18V24ZM28%2014H26V18H28V22H24V20H22V18H20V14H22V12H28V14ZM10%2020H4V12H10V20ZM20%208H18V10H12V4H20V8Z%22%20fill%3D%22%2335ED3B%22%2F%3E%0A%3Cpath%20d%3D%22M14%2030H10V28H14V30ZM20%2028V24H22V30H18V28H20ZM20%2024H18V22H20V24ZM8%2022H4V20H8V22ZM18%2022H14V20H18V22ZM30%2022H28V18H30V22ZM12%2018H10V14H12V18ZM28%2018H26V14H28V18ZM30%2014H28V10H30V14ZM18%2012H14V10H18V12ZM20%2010H18V8H20V10ZM22%208H20V4H22V8Z%22%20fill%3D%22%2329BB21%22%2F%3E%0A%3Cpath%20d%3D%22M30%2030H28V28H30V30ZM28%2028H26V26H28V28ZM26%2026H24V24H26V26ZM10%2024H8V22H10V24ZM24%2024H22V22H24V24ZM12%2022H10V20H12V22ZM22%2022H20V20H22V22ZM14%2020H12V18H14V20ZM20%2020H18V18H20V20ZM18%2018H14V14H18V18ZM14%2014H12V12H14V14ZM20%2014H18V12H20V14ZM12%2012H10V10H12V12ZM22%2012H20V10H22V12ZM10%2010H8V8H10V10ZM24%2010H22V8H24V10Z%22%20fill%3D%22%23006638%22%2F%3E%0A%3Cpath%20d%3D%22M14%2032H10V30H14V32ZM22%2032H18V30H22V32ZM30%2030V28H32V32H28V30H30ZM10%2030H8V24H10V30ZM18%2030H14V28H18V30ZM24%2026H26V28H24V30H22V24H24V26ZM28%2030H26V28H28V30ZM30%2028H28V26H30V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M30%2024H28V26H26V24H24V22H30V24ZM8%2024H2V22H8V24ZM12%2024H10V22H12V24ZM22%2024H20V22H22V24ZM2%2022H0V18H2V22ZM10%2022H8V20H10V22ZM14%2022H12V20H14V22ZM20%2022H18V20H20V22ZM24%2022H22V20H24V22ZM32%2022H30V18H32V22ZM12%2020H10V18H12V20ZM18%2020H14V18H18V20ZM22%2020H20V18H22V20ZM4%2018H2V14H4V18ZM14%2018H12V14H14V18ZM20%2018H18V14H20V18ZM30%2018H28V14H30V18ZM2%2014H0V10H2V14ZM12%2014H10V12H12V14ZM18%2014H14V12H18V14ZM22%2014H20V12H22V14ZM32%2014H30V10H32V14ZM10%2012H8V10H10V12ZM14%2012H12V10H14V12ZM20%2012H18V10H20V12ZM24%2012H22V10H24V12ZM8%2010H2V8H8V10ZM12%2010H10V8H12V10ZM22%2010H20V8H22V10ZM30%2010H24V8H30V10ZM10%208H8V2H10V8ZM24%208H22V2H24V8ZM18%204H14V2H18V4ZM14%202H10V0H14V2ZM22%202H18V0H22V2Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_485_63%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_485_71)%22%3E%0A%3Cpath%20d%3D%22M18%2020H14V16H18V20Z%22%20fill%3D%22%23FCF4A9%22%2F%3E%0A%3Cpath%20d%3D%22M18%2020V22H14V20H18ZM10%2020H8V18H10V20ZM14%2020H12V16H14V20ZM20%2020H18V16H20V20ZM24%2020H22V18H24V20ZM18%2016H14V14H18V16ZM12%2012H10V10H12V12ZM22%2012H20V10H22V12Z%22%20fill%3D%22%23B3269C%22%2F%3E%0A%3Cpath%20d%3D%22M18%2026H16V24H18V26ZM14%2024H12V22H14V24ZM20%2024H18V22H20V24ZM12%2022H10V20H12V22ZM22%2022H20V20H22V22ZM12%2016H10V12H12V16ZM22%2016H20V14H18V12H22V16Z%22%20fill%3D%22%23FF7CDE%22%2F%3E%0A%3Cpath%20d%3D%22M16%2030H14V28H16V30ZM10%206H8V8H6V4H10V6Z%22%20fill%3D%22%230E7941%22%2F%3E%0A%3Cpath%20d%3D%22M18%2030H16V28H18V30ZM26%208H24V6H22V4H26V8Z%22%20fill%3D%22%23054725%22%2F%3E%0A%3Cpath%20d%3D%22M22%2030H20V28H22V30ZM6%2028H4V22H6V28ZM20%2028H18V26H20V28ZM8%2022H6V20H8V22ZM4%2016H2V10H6V12H4V16ZM14%2014H12V12H14V14ZM30%2012H24V10H30V12ZM16%204H14V2H16V4Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M10%2022H12V24H16V26H14V28H12V30H6V28H8V26H6V22H8V20H10V22ZM26%2022H28V28H26V26H24V28H26V30H22V28H20V26H18V24H20V22H22V20H26V22ZM10%2018H4V12H6V10H10V18ZM24%2012H30V16H28V18H22V10H24V12ZM18%204H20V6H22V10H20V12H12V10H10V6H12V4H16V2H18V4Z%22%20fill%3D%22%23FD99E9%22%2F%3E%0A%3Cpath%20d%3D%22M6%2030H4V28H6V30ZM28%2030H26V28H28V30ZM8%2028H6V26H8V28ZM26%2028H24V26H26V28ZM18%2024H14V22H18V24ZM14%2022H12V20H14V22ZM20%2022H18V20H20V22ZM12%2020H10V16H12V20ZM22%2020H20V16H22V20ZM14%2016H12V14H14V16ZM20%2016H18V14H20V16ZM18%2014H14V12H18V14Z%22%20fill%3D%22%23FF4CD2%22%2F%3E%0A%3Cpath%20d%3D%22M12%2032H4V30H12V32ZM18%2032H14V30H18V32ZM28%2030V32H20V30H28ZM8%2020H6V22H4V30H2V20H4V18H8V20ZM14%2030H12V28H14V30ZM20%2030H18V28H20V30ZM28%2020H30V30H28V22H26V20H24V18H28V20ZM18%2028H14V26H18V28ZM4%2018H2V16H4V18ZM30%2018H28V16H30V18ZM10%204H6V8H8V6H10V10H2V16H0V8H4V2H10V4ZM28%208H32V16H30V10H22V6H24V8H26V4H22V2H28V8ZM12%206H10V4H12V6ZM22%206H20V4H22V6ZM14%204H12V2H14V4ZM20%204H18V2H20V4ZM18%202H14V0H18V2Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_485_71%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_485_82)%22%3E%0A%3Cpath%20d%3D%22M14%2012H10V10H12V8H14V12ZM20%2010H22V12H18V8H20V10ZM10%2010H8V8H10V10ZM24%2010H22V8H24V10ZM8%208H6V6H8V8ZM26%208H24V6H26V8Z%22%20fill%3D%22%23003E22%22%2F%3E%0A%3Cpath%20d%3D%22M16%2018H14V8H16V18Z%22%20fill%3D%22%2314A95C%22%2F%3E%0A%3Cpath%20fill-rule%3D%22evenodd%22%20clip-rule%3D%22evenodd%22%20d%3D%22M12%206H14V8H12V10H10V8H8V10H4V4H12V6ZM6%208H8V6H6V8Z%22%20fill%3D%22%2314A95C%22%2F%3E%0A%3Cpath%20d%3D%22M28%206H24V8H22V10H20V6H22V4H28V6Z%22%20fill%3D%22%2314A95C%22%2F%3E%0A%3Cpath%20d%3D%22M18%2018H16V8H18V18ZM10%2012H6V10H10V12ZM30%208H28V10H26V12H22V10H24V8H26V6H28V4H30V8Z%22%20fill%3D%22%23027D46%22%2F%3E%0A%3Cpath%20d%3D%22M26%2022V24H6V22H26Z%22%20fill%3D%22%23FD7531%22%2F%3E%0A%3Cpath%20d%3D%22M8%2028H6V24H8V28ZM10%2022H6V20H10V22ZM4%208H2V4H4V8ZM20%208H18V6H20V8ZM22%206H20V4H22V6ZM10%204H4V2H10V4ZM28%204H22V2H28V4Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M24%2028H8V24H24V28ZM26%2022H10V20H26V22Z%22%20fill%3D%22%23FFC781%22%2F%3E%0A%3Cpath%20d%3D%22M24%2028V30H8V28H24ZM26%2028H24V24H26V28Z%22%20fill%3D%22%23FFAE49%22%2F%3E%0A%3Cpath%20d%3D%22M24%2030V32H8V30H24ZM8%2030H6V28H8V30ZM26%2030H24V28H26V30ZM14%2018H18V12H26V14H20V18H28V28H26V20H6V28H4V18H12V14H6V12H14V18ZM6%2012H4V10H6V12ZM28%2012H26V10H28V12ZM4%2010H2V8H4V10ZM30%2010H28V8H30V10ZM2%208H0V4H2V8ZM18%208H14V6H18V8ZM32%208H30V4H32V8ZM14%206H12V4H14V6ZM20%206H18V4H20V6ZM4%204H2V2H4V4ZM12%204H10V2H12V4ZM22%204H20V2H22V4ZM30%204H28V2H30V4ZM10%202H4V0H10V2ZM28%202H22V0H28V2Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_485_82%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_485_94)%22%3E%0A%3Cpath%20d%3D%22M10%2024H8V22H10V24ZM14%2024H12V20H10V18H12V12H14V24ZM10%2018H8V16H10V18ZM8%2016H6V14H8V16ZM6%2014H4V12H6V14Z%22%20fill%3D%22%23730E17%22%2F%3E%0A%3Cpath%20d%3D%22M10%2024V22H8V20H4V14H6V16H8V14H6V12H10V14H12V18H10V16H8V18H10V20H12V26H6V24H10ZM14%2012H12V10H14V12ZM16%206H14V4H16V6Z%22%20fill%3D%22%23FF514C%22%2F%3E%0A%3Cpath%20d%3D%22M18%2026H16V8H18V14H20V16H18V20H20V22H18V26ZM24%2024H22V22H24V24ZM22%2020H20V18H22V20ZM24%2018H22V16H24V18ZM26%2016H24V14H26V16ZM28%2014H26V12H28V14ZM20%208H18V6H20V8Z%22%20fill%3D%22%234E0B11%22%2F%3E%0A%3Cpath%20d%3D%22M4%2028H2V26H4V28ZM6%2026H4V24H6V26ZM8%2024H6V22H8V24ZM8%2012H4V16H2V10H8V12ZM24%2014H22V12H24V14ZM26%2012H24V10H26V12ZM14%2010H12V4H14V10ZM18%204H14V2H18V4Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M30%2026V28H20V26H30ZM28%2020H24V18H28V20ZM30%2016H28V14H30V16Z%22%20fill%3D%22%23AC1F2B%22%2F%3E%0A%3Cpath%20d%3D%22M16%2030H14V6H16V4H20V6H18V8H16V30ZM10%2028H4V26H10V28ZM24%2022H22V24H24V22H26V24H28V26H18V22H20V20H22V18H24V22Z%22%20fill%3D%22%23EB2823%22%2F%3E%0A%3Cpath%20d%3D%22M24%2016H22V18H20V20H18V16H20V14H24V16ZM28%2018H24V16H26V14H28V18ZM20%2014H18V8H20V14ZM26%2014H24V12H26V14ZM30%2014H28V12H26V10H30V14Z%22%20fill%3D%22%23EB2823%22%2F%3E%0A%3Cpath%20d%3D%22M14%2030H16V26H20V28H18V32H12V28H10V26H12V24H14V30ZM10%2030H2V28H10V30ZM30%2030H20V28H30V30ZM2%2028H0V26H2V28ZM32%2028H30V26H32V28ZM4%2026H2V24H4V26ZM30%2026H28V24H30V26ZM8%2022H6V24H4V20H8V22ZM28%2024H26V22H24V20H28V24ZM4%2020H2V16H4V20ZM30%2020H28V16H30V20ZM8%2010H2V16H0V8H8V10ZM22%2010H24V8H32V16H30V10H24V12H22V14H20V4H22V10ZM12%2014H10V12H8V10H10V4H12V14ZM14%204H12V2H14V4ZM20%204H18V2H20V4ZM18%202H14V0H18V2Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_485_94%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_485_104)%22%3E%0A%3Cpath%20d%3D%22M4%2024H6V26H8V28H10V26H12V28H14V30H6V28H4V26H2V20H4V24ZM10%2026H8V24H10V26ZM22%204H12V6H10V8H8V24H6V6H8V4H10V2H22V4Z%22%20fill%3D%22%232DC92D%22%2F%3E%0A%3Cpath%20d%3D%22M4%2020H2V18H4V20ZM16%2020H14V18H16V20ZM18%2014H16V8H18V14ZM20%208H18V6H20V8Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M16%2022H14V20H16V22ZM18%2020H16V18H18V20ZM28%2020H24V18H28V20ZM20%2018H18V16H20V18ZM24%2018H22V16H24V18ZM22%2016H20V12H22V16ZM24%2012H22V6H24V12Z%22%20fill%3D%22%23480733%22%2F%3E%0A%3Cpath%20d%3D%22M22%2018H24V20H22V22H16V20H18V18H20V16H22V18Z%22%20fill%3D%22%23800E6F%22%2F%3E%0A%3Cpath%20d%3D%22M28%2020V18H30V22H24V20H28ZM22%2012H20V16H18V18H16V14H18V8H20V6H22V12ZM26%208H28V18H24V16H22V12H24V6H26V8Z%22%20fill%3D%22%23E011AC%22%2F%3E%0A%3Cpath%20d%3D%22M10%2028H8V26H10V28ZM8%2026H6V24H8V26ZM6%2024H4V22H6V24ZM24%206H18V4H24V6Z%22%20fill%3D%22%23096A4C%22%2F%3E%0A%3Cpath%20d%3D%22M4%2028H6V30H14V28H16V32H4V30H2V26H4V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M14%2028H12V26H14V28ZM6%2022H4V18H2V26H0V14H2V16H4V6H6V22ZM12%2026H10V24H12V26ZM10%2024H8V8H10V24ZM22%2024H14V22H22V24ZM30%2024H24V22H30V24ZM14%2022H12V18H14V22ZM24%2022H22V20H24V22ZM32%2022H30V18H32V22ZM16%2018H14V8H16V18ZM30%2018H28V8H30V18ZM12%208H10V6H12V8ZM18%208H16V6H12V4H18V8ZM28%208H26V6H28V8ZM8%206H6V4H8V6ZM26%206H24V4H26V6ZM10%204H8V2H10V4ZM24%204H22V2H24V4ZM22%202H10V0H22V2Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_485_104%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_485_114)%22%3E%0A%3Cpath%20d%3D%22M14%2010H16V12H14V10Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M12%2020H14V22H12V24H10V26H4V24H6V22H4V24H2V20H4V18H12V20ZM28%2020H30V24H28V22H26V24H28V26H22V24H20V22H18V20H20V18H28V20ZM12%2016H4V10H6V8H12V16ZM26%2010H28V16H20V8H26V10Z%22%20fill%3D%22%230DA9FE%22%2F%3E%0A%3Cpath%20d%3D%22M10%2028H4V26H10V28ZM28%2026V28H22V26H28ZM4%2026H2V24H4V26ZM12%2026H10V24H12V26ZM22%2026H20V24H22V26ZM30%2026H28V24H30V26ZM6%2024H4V22H6V24ZM14%2024H12V22H14V24ZM20%2024H18V22H20V24ZM28%2024H26V22H28V24ZM4%2012H2V10H4V12ZM30%2012H28V10H30V12ZM10%208H6V10H4V6H10V8ZM28%2010H26V8H22V6H28V10Z%22%20fill%3D%22%239AF2FF%22%2F%3E%0A%3Cpath%20d%3D%22M8%2030H4V28H8V30ZM28%2028V30H24V28H28ZM4%2028H2V26H4V28ZM30%2028H28V26H30V28ZM14%2020H12V18H14V20ZM20%2020H18V18H20V20ZM12%2018H6V16H12V18ZM26%2018H20V16H26V18ZM6%204H8V6H4V10H2V2H6V4ZM30%2010H28V6H24V4H26V2H30V10Z%22%20fill%3D%22%235C0084%22%2F%3E%0A%3Cpath%20d%3D%22M8%2032H4V30H8V32ZM28%2032H24V30H28V32ZM4%2030H2V28H4V30ZM10%2030H8V28H10V30ZM24%2030H22V28H24V30ZM30%2030H28V28H30V30ZM2%2028H0V20H2V28ZM12%2028H10V26H12V28Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20fill-rule%3D%22evenodd%22%20clip-rule%3D%22evenodd%22%20d%3D%22M18%208H20V18H18V24H20V26H18V28H14V26H12V24H14V18H12V8H14V6H18V8ZM14%2012H16V10H14V12Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M22%2028H20V26H22V28ZM32%2028H30V20H32V28ZM4%2020H2V18H4V20ZM30%2020H28V18H30V20ZM6%2018H4V16H6V18ZM28%2018H26V16H28V18ZM2%2012H4V16H2V14H0V2H2V12ZM32%2014H30V16H28V12H30V2H32V14ZM12%208H10V6H12V8ZM22%208H20V6H22V8ZM10%206H8V4H10V6ZM14%206H12V2H14V6ZM20%206H18V2H20V6ZM24%206H22V4H24V6ZM8%204H6V2H8V4ZM26%204H24V2H26V4ZM6%202H2V0H6V2ZM12%202H10V0H12V2ZM22%202H20V0H22V2ZM30%202H26V0H30V2Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_485_114%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_485_123)%22%3E%0A%3Cpath%20d%3D%22M18%2026H16V24H18V26ZM16%2024H14V22H16V24ZM14%2022H12V18H14V22ZM24%2020H22V18H24V20ZM22%2018H20V16H22V18ZM26%2018H24V16H26V18ZM24%2016H22V14H24V16ZM4%2012H2V10H4V12ZM16%2010H12V8H16V10ZM8%204H6V2H8V4Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M16%2026H14V24H16V26ZM24%2024V22H26V20H28V14H26V12H24V10H16V8H26V10H28V12H30V24H26V26H18V24H24ZM14%2024H12V22H14V24Z%22%20fill%3D%22%23C7531A%22%2F%3E%0A%3Cpath%20d%3D%22M20%2020H24V22H16V18H18V16H20V20ZM26%2020H24V18H26V20Z%22%20fill%3D%22%23C7531A%22%2F%3E%0A%3Cpath%20d%3D%22M24%2014H18V16H16V18H12V16H14V14H16V12H24V14ZM26%2016H24V14H26V16ZM16%2012H14V10H16V12Z%22%20fill%3D%22%23C7531A%22%2F%3E%0A%3Cpath%20d%3D%22M26%2026V28H14V26H26ZM14%2026H12V24H14V26ZM28%2026H26V24H28V26ZM12%2024H10V18H12V24ZM24%2024H16V22H24V24ZM16%2022H14V18H16V22ZM26%2022H24V20H26V22ZM22%2020H20V18H22V20ZM28%2020H26V14H28V20ZM18%2018H16V16H18V18ZM24%2018H22V16H24V18ZM22%2016H18V14H22V16ZM16%2014H14V12H16V14ZM26%2014H24V12H26V14ZM24%2012H16V10H24V12Z%22%20fill%3D%22%237E1B1B%22%2F%3E%0A%3Cpath%20d%3D%22M10%2030H8V28H10V30ZM8%2028H6V26H8V28ZM6%2026H4V24H6V26ZM6%2010H10V12H12V16H4V24H2V12H4V4H6V10Z%22%20fill%3D%22%23E6D23B%22%2F%3E%0A%3Cpath%20d%3D%22M10%2026H12V28H10V26ZM14%2030H10V28H14V30ZM30%2028V30H26V28H30ZM6%2018H8V20H10V28H8V26H6V24H4V16H6V18ZM10%208H8V6H10V8ZM12%206H10V4H12V6ZM14%204H12V2H14V4Z%22%20fill%3D%22%23B86F00%22%2F%3E%0A%3Cpath%20d%3D%22M26%2030H30V28H32V32H8V30H14V28H26V30ZM8%2030H6V28H8V30ZM6%2028H4V26H6V28ZM14%2028H12V26H14V28ZM30%2028H26V26H28V24H30V28ZM4%2026H2V24H4V26ZM12%2026H10V24H12V26ZM2%2024H0V10H2V24ZM32%2024H30V12H32V24ZM12%2018H10V20H8V18H6V16H12V18ZM10%202H12V0H16V4H14V2H12V4H10V6H8V8H10V6H12V4H14V6H26V8H12V10H14V16H12V12H10V10H6V4H8V2H6V0H10V2ZM30%2012H28V10H30V12ZM4%2010H2V4H4V10ZM28%2010H26V8H28V10ZM6%204H4V2H6V4Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_485_123%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_485_133)%22%3E%0A%3Cpath%20d%3D%22M6%2028H4V26H6V28ZM4%2026H2V24H4V26ZM10%2026H6V24H4V22H10V26ZM24%2020H28V22H26V26H22V24H20V20H22V18H24V20ZM30%2024H28V22H30V24ZM14%2010H12V8H10V14H14V16H12V20H10V18H8V6H10V4H12V2H14V10ZM22%2010H24V12H22V14H20V8H22V10ZM20%208H18V6H20V8Z%22%20fill%3D%22%231DAA5A%22%2F%3E%0A%3Cpath%20d%3D%22M30%2022H28V20H30V22ZM28%2020H24V18H28V20ZM24%2010H22V8H24V10ZM22%208H20V6H22V8ZM20%206H18V4H20V6ZM18%204H14V2H18V4Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M8%2028H6V26H8V28ZM6%2026H4V24H6V26ZM10%2020H12V24H10V22H8V18H10V20ZM24%2018H22V20H20V14H22V12H24V18ZM12%2010H14V14H10V8H12V10ZM18%208H14V4H18V8Z%22%20fill%3D%22%2305562C%22%2F%3E%0A%3Cpath%20d%3D%22M20%2024H22V26H28V24H30V28H28V30H22V28H20V26H18V10H16V20H14V26H12V28H10V30H4V28H8V26H10V24H12V16H14V8H20V24ZM4%2028H2V26H4V28Z%22%20fill%3D%22%23E6CF1E%22%2F%3E%0A%3Cpath%20d%3D%22M10%2032H4V30H10V32ZM28%2030V32H22V30H28ZM4%2030H2V28H4V30ZM12%2030H10V28H12V30ZM22%2030H20V28H22V30ZM30%2030H28V28H30V30ZM2%2028H0V24H2V28ZM14%2028H12V26H14V28ZM20%2028H18V26H20V28ZM32%2028H30V20H32V28ZM18%2026H14V20H16V10H18V26ZM28%2026H26V22H28V26ZM4%2024H2V22H4V24ZM8%2022H4V20H6V6H8V22ZM30%2020H28V18H30V20ZM26%2016H28V18H24V8H26V16ZM32%2018H30V14H32V18ZM30%2014H28V12H30V14ZM24%208H22V6H24V8ZM10%206H8V4H10V6ZM22%206H20V4H22V6ZM12%204H10V2H12V4ZM20%204H18V2H20V4ZM18%202H12V0H18V2Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_485_133%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_485_140)%22%3E%0A%3Cpath%20d%3D%22M14%2022H12V20H14V22ZM20%2022H18V20H20V22ZM18%2020H14V18H18V20ZM20%2010H18V12H14V10H12V6H20V10Z%22%20fill%3D%22%23DA1846%22%2F%3E%0A%3Cpath%20d%3D%22M18%2024H14V20H18V24ZM12%2012H14V14H18V12H20V10H22V16H20V18H18V16H14V18H12V16H10V10H12V12Z%22%20fill%3D%22%231F1F1F%22%2F%3E%0A%3Cpath%20d%3D%22M18%2026V28H14V26H18ZM14%2024H12V22H14V24ZM20%2024H18V22H20V24ZM18%2014H14V12H18V14ZM14%2012H12V10H14V12ZM20%2012H18V10H20V12ZM12%2010H10V8H12V10ZM22%2010H20V8H22V10Z%22%20fill%3D%22%23950123%22%2F%3E%0A%3Cpath%20d%3D%22M14%2028H12V26H14V28ZM20%2028H18V26H20V28Z%22%20fill%3D%22%2335ED7E%22%2F%3E%0A%3Cpath%20fill-rule%3D%22evenodd%22%20clip-rule%3D%22evenodd%22%20d%3D%22M6%2014H8V8H10V16H12V18H14V20H12V24H20V20H18V18H20V16H22V8H24V14H26V6H28V8H30V14H28V16H26V18H24V20H22V22H24V20H28V18H32V20H30V22H28V24H24V26H28V28H30V30H32V32H28V30H24V28H20V26H12V28H8V30H4V32H0V30H2V28H4V26H8V24H4V22H2V20H0V18H4V20H8V18H6V16H4V14H2V8H4V6H6V14ZM8%2022H10V20H8V22Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M20%2032H18V30H14V32H12V28H20V32ZM18%2018H14V16H18V18ZM12%208H10V6H12V8ZM22%208H20V6H22V8ZM8%206H6V4H8V6ZM18%204H20V6H12V4H16V0H18V4ZM26%206H24V4H26V6Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_485_140%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E",
        "data:image/svg+xml,%3Csvg%20width%3D%2232%22%20height%3D%2232%22%20viewBox%3D%220%200%2032%2032%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%0A%3Cg%20clip-path%3D%22url(%23clip0_485_148)%22%3E%0A%3Cpath%20d%3D%22M16%2010V12H10V10H16ZM10%2010H8V8H10V10ZM22%2010H20V8H22V10ZM8%208H6V4H8V8ZM20%208H18V6H20V8ZM18%206H16V4H18V6ZM16%204H14V2H16V4Z%22%20fill%3D%22%23B7DBF6%22%2F%3E%0A%3Cpath%20d%3D%22M18%2012H16V10H10V8H8V2H12V4H14V6H16V8H18V12ZM26%2014H28V16H26V14Z%22%20fill%3D%22white%22%2F%3E%0A%3Cpath%20d%3D%22M26%2016H28V18H24V14H26V16Z%22%20fill%3D%22%23B7DBF6%22%2F%3E%0A%3Cpath%20d%3D%22M8%2022H6V20H8V22ZM12%2022H10V20H12V22ZM20%2022H18V20H16V14H18V12H20V22ZM14%2020H12V18H14V20ZM8%2018H6V16H8V18ZM14%2016H12V18H10V14H14V16ZM8%2014H6V12H8V14Z%22%20fill%3D%22%23FAE330%22%2F%3E%0A%3Cpath%20d%3D%22M14%2026H10V22H12V20H14V26ZM18%2022H22V24H20V26H16V20H18V22ZM8%2024H6V22H8V24ZM8%2016H6V18H8V20H6V22H4V14H8V16ZM12%2020H10V18H12V20ZM14%2018H12V16H14V18Z%22%20fill%3D%22%23E79418%22%2F%3E%0A%3Cpath%20d%3D%22M10%2032H8V30H10V32ZM16%2032H14V30H16V32Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20fill-rule%3D%22evenodd%22%20clip-rule%3D%22evenodd%22%20d%3D%22M24%2010H26V6H28V10H30V12H32V22H30V24H24V28H22V26H20V28H18V30H16V28H12V30H10V28H8V26H6V24H8V12H6V8H8V10H10V12H18V8H20V10H22V8H20V6H22V4H24V10ZM10%2026H14V14H10V26ZM18%2014H16V26H20V24H22V22H20V12H18V14ZM24%2018H28V14H24V18Z%22%20fill%3D%22black%22%2F%3E%0A%3Cpath%20d%3D%22M22%2030H20V28H22V30ZM6%2024H4V22H6V24ZM4%2022H2V18H0V16H2V14H4V22ZM6%2014H4V12H6V14ZM6%208H4V4H6V8ZM18%208H16V6H18V8ZM16%206H14V4H16V6ZM20%206H18V4H20V6ZM30%206H28V4H30V6ZM8%204H6V2H8V4ZM14%204H12V2H14V4ZM18%204H16V2H18V4ZM26%204H24V2H26V4ZM12%202H8V0H12V2ZM16%202H14V0H16V2Z%22%20fill%3D%22black%22%2F%3E%0A%3C%2Fg%3E%0A%3Cdefs%3E%0A%3CclipPath%20id%3D%22clip0_485_148%22%3E%0A%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%0A%3C%2FclipPath%3E%0A%3C%2Fdefs%3E%0A%3C%2Fsvg%3E"
      ];
    }
  });

  // src/serverPage.ts
  function boostLevelText(look) {
    return look.boostLevel == null ? "The real level" : `${look.boostLevel}`;
  }
  function describe(look) {
    if (!look || !hasLarp(look))
      return "The real server";
    const parts = [];
    if (look.verified)
      parts.push("Verified");
    if (look.partner)
      parts.push("Partnered");
    if (look.boostLevel != null)
      parts.push(`Boost level: ${look.boostLevel}`);
    if (look.boostCount != null)
      parts.push(`Boosts: ${look.boostCount.toLocaleString()}`);
    if (look.name)
      parts.push(`Name: ${look.name}`);
    if (look.iconUrl)
      parts.push("Custom icon");
    if (look.bannerUrl)
      parts.push("Custom banner");
    if (look.members != null)
      parts.push(`Members: ${look.members.toLocaleString()}`);
    if (look.online != null)
      parts.push(`Online: ${look.online.toLocaleString()}`);
    return parts.join(" · ");
  }
  function ServerPage({ onClose, larps, onChange: onChange3 }) {
    const [looks2, setLooks] = useState2(() => ({ ...larps }));
    const [guilds, setGuilds] = useState2(() => editableGuilds());
    const [serverId, setServerId] = useState2("");
    const [fetching, setFetching] = useState2(false);
    const apply = (next) => {
      setLooks(next);
      onChange3(next);
    };
    const change = (guildId, patch) => {
      apply(setLarp(guildId, patch));
      setGuilds(editableGuilds());
    };
    const askCount = (guildId, kind, current2) => {
      Promise.resolve().then(() => (init_dialogs(), dialogs_exports)).then(({ prompt: prompt2 }) => prompt2({
        title: kind === "members" ? "Members" : "Online",
        description: "Only you see these numbers. Leave the box empty to show the real one.",
        placeholder: kind === "members" ? "250000" : "48000",
        initial: current2?.toString() ?? "",
        keyboardType: "numeric",
        allowEmpty: true,
        onSubmit: (value) => change(guildId, { [kind]: toCount(value) })
      }));
    };
    const openLook = (guild) => {
      const { id } = guild;
      const look = looks2[id] ?? {};
      Promise.resolve().then(() => (init_dialogs(), dialogs_exports)).then(({ choose: choose2, prompt: prompt2 }) => {
        const actions = [
          { label: "Verified", subLabel: onOff(look.verified), value: "verified" },
          { label: "Partnered", subLabel: onOff(look.partner), value: "partner" },
          { label: "Boost level", subLabel: boostLevelText(look), value: "boostLevel" },
          { label: "Boost count", subLabel: look.boostCount != null ? look.boostCount.toLocaleString() : "The real count", value: "boostCount" },
          { label: "Members", subLabel: look.members != null ? look.members.toLocaleString() : "The real count", value: "members" },
          { label: "Online", subLabel: look.online != null ? look.online.toLocaleString() : "The real count", value: "online" },
          { label: "Server name", subLabel: look.name || "The real one", value: "name" },
          { label: "Icon URL", subLabel: look.iconUrl || "Discord's own icon", value: "icon" },
          { label: "Banner URL", subLabel: look.bannerUrl || "Discord's own banner", value: "banner" }
        ];
        if (isRemoteGuild(id))
          actions.push({ label: "Stop showing this server", value: "remove", danger: true });
        if (look && hasLarp(look))
          actions.push({ label: "Show it as it is", value: "reset", danger: true });
        choose2(look.name || guild.name || id, actions, (action) => {
          if (action === "verified")
            change(id, { verified: !look.verified });
          else if (action === "partner")
            change(id, { partner: !look.partner });
          else if (action === "boostLevel") {
            choose2("Boost level", [
              { label: "The real level", value: "real" },
              ...BOOST_LEVELS.map((level) => ({ label: `Level ${level}`, value: `${level}` }))
            ], (picked) => {
              const level = picked === "real" ? void 0 : Number(picked);
              change(id, { boostLevel: level });
            });
          } else if (action === "boostCount" || action === "members" || action === "online") {
            setTimeout(() => {
              if (action === "boostCount") {
                prompt2({
                  title: "Boost count",
                  description: "Only you see this number.",
                  placeholder: "14",
                  initial: look.boostCount?.toString() ?? "",
                  keyboardType: "numeric",
                  allowEmpty: true,
                  onSubmit: (value) => change(id, { boostCount: toCount(value) })
                });
              } else {
                askCount(id, action, look[action]);
              }
            }, 300);
          } else if (action === "name") {
            setTimeout(() => prompt2({
              title: "Server name",
              initial: look.name ?? "",
              placeholder: guild.name ?? "My Server",
              allowEmpty: true,
              onSubmit: (value) => change(id, { name: value.trim() || void 0 })
            }), 300);
          } else if (action === "icon") {
            setTimeout(() => prompt2({
              title: "Icon URL",
              description: "A https link or a data URL.",
              initial: look.iconUrl ?? "",
              placeholder: "https://...",
              allowEmpty: true,
              onSubmit: (value) => change(id, { iconUrl: value.trim() || void 0 })
            }), 300);
          } else if (action === "banner") {
            setTimeout(() => prompt2({
              title: "Banner URL",
              description: "A https link or a data URL.",
              initial: look.bannerUrl ?? "",
              placeholder: "https://...",
              allowEmpty: true,
              onSubmit: (value) => change(id, { bannerUrl: value.trim() || void 0 })
            }), 300);
          } else if (action === "remove") {
            forgetRemoteGuild(id);
            apply({ ...getServerLarps() });
            setGuilds(editableGuilds());
          } else if (action === "reset") {
            change(id, {
              partner: void 0,
              verified: void 0,
              boostLevel: void 0,
              boostCount: void 0,
              name: void 0,
              iconUrl: void 0,
              bannerUrl: void 0,
              members: void 0,
              online: void 0
            });
          }
        });
      });
    };
    const add = async () => {
      const id = serverId.trim();
      if (!SNOWFLAKE3.test(id))
        return;
      setFetching(true);
      try {
        const guild = await resolveGuild(id);
        if (!guild)
          throw new Error("Discord doesn't know a server with that ID");
        setServerId("");
        setGuilds(editableGuilds());
        showToast("Server added");
        setTimeout(() => openLook(guild), 300);
      } catch (e) {
        toastError(e);
      } finally {
        setFetching(false);
      }
    };
    const sorted = [...guilds].sort((a, b) => {
      const an = looks2[a.id]?.name || a.name || a.id;
      const bn = looks2[b.id]?.name || b.name || b.id;
      return an.localeCompare(bn);
    });
    return h(Page, { title: "Server looks", onClose }, [
      h(TextField, { key: "id", label: "Server ID", value: serverId, placeholder: "123456789012345678", keyboardType: "numeric", onChange: setServerId }),
      h(RN.TouchableOpacity, {
        key: "add",
        onPress: add,
        disabled: !SNOWFLAKE3.test(serverId.trim()) || fetching,
        style: { backgroundColor: themeColor("card"), borderRadius: 8, padding: 10, alignItems: "center", opacity: SNOWFLAKE3.test(serverId.trim()) && !fetching ? 1 : 0.5 }
      }, h(RN.Text, { style: { color: themeColor("text"), fontWeight: "600" } }, fetching ? "Fetching..." : "Add a server by ID")),
      h(SectionLabel, { key: "list" }, "Servers"),
      ...sorted.map((guild) => h(RN.TouchableOpacity, {
        key: guild.id,
        onPress: () => openLook(guild),
        style: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: themeColor("border"), gap: 2 }
      }, [
        h(RN.Text, { key: "l", style: { color: themeColor("text"), fontSize: 15, fontWeight: "600" } }, looks2[guild.id]?.name || guild.name || guild.id),
        h(RN.Text, { key: "s", style: { color: themeColor("sub"), fontSize: 12 } }, describe(looks2[guild.id]))
      ])),
      !sorted.length ? h(ThemedText, { key: "empty", muted: true, style: { fontSize: 13 } }, "No servers yet.") : null,
      h(
        ThemedText,
        { key: "note", muted: true, style: { fontSize: 12, marginTop: 8 } },
        "These changes are only on this phone. They're saved with this account's CustomProfile."
      ),
      h(FooterButtons, { key: "done", buttons: [{ label: "Done", onPress: () => onClose?.() }] })
    ]);
  }
  var React4, useState2, SNOWFLAKE3, BOOST_LEVELS, onOff;
  var init_serverPage = __esm({
    "src/serverPage.ts"() {
      "use strict";
      init_serverEngine();
      init_v();
      init_uiKit();
      init_v();
      React4 = new Proxy(function() {
      }, {
        get(_t, key) {
          return React()[key];
        }
      });
      useState2 = (...args) => React().useState(...args);
      SNOWFLAKE3 = /^\d{17,20}$/;
      BOOST_LEVELS = [0, 1, 2, 3];
      onOff = (on) => on ? "On" : "Off";
    }
  });

  // src/Editor.ts
  var Editor_exports = {};
  __export(Editor_exports, {
    CustomProfileEditor: () => CustomProfileEditor
  });
  function TagIcon({ source, index }) {
    if (!svgXml) {
      try {
        svgXml = v.metro.findByProps("SvgXml")?.SvgXml;
      } catch {
      }
    }
    if (typeof svgXml === "function") {
      try {
        const encoded = source.slice(source.indexOf(",") + 1);
        const xml = decodeURIComponent(encoded);
        return h(svgXml, { xml, width: 30, height: 30 });
      } catch {
      }
    }
    return h(RN.Text, { style: { color: themeColor("text"), fontSize: 11, fontWeight: "700" } }, String(index + 1));
  }
  function NameStylePicker({ value, previewName, set }) {
    const fonts = useMemo(nameFonts, []);
    const effects = useMemo(nameEffects, []);
    if (!fonts.length || !effects.length) {
      return h(
        RN.View,
        { style: { gap: 8 } },
        h(SectionLabel, null, "Display name style"),
        h(ThemedText, { muted: true, style: { fontSize: 12 } }, "This version of Discord has no display name styles.")
      );
    }
    const current2 = value ?? {
      fontId: fonts.find((f) => f.name === "Default")?.id ?? fonts[0].id,
      effectId: effects.find((e) => e.name === "Solid")?.id ?? effects[0].id,
      colors: [NAME_COLOR]
    };
    const update = (patch) => set("displayNameStyles", { ...current2, ...patch });
    const first = current2.colors[0] ?? NAME_COLOR;
    const second = current2.colors[1];
    const toHex = (n) => n != null ? `#${n.toString(16).padStart(6, "0")}` : "";
    return h(RN.View, { style: { gap: 8 } }, [
      h(SectionLabel, { key: "l" }, "Display name style"),
      h(RN.Text, { key: "p", numberOfLines: 1, style: { color: toHex(first), fontSize: 18, fontWeight: "600", paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, backgroundColor: "rgba(0,0,0,0.25)" } }, previewName),
      h(RN.View, { key: "n", style: wrapStyle }, h(Pill, { label: "None", active: !value, onPress: () => set("displayNameStyles", void 0) })),
      h(RN.View, { key: "f", style: wrapStyle }, fonts.map((font) => h(Pill, { key: font.id, label: font.name, active: value?.fontId === font.id, onPress: () => update({ fontId: font.id }) }))),
      h(RN.View, { key: "e", style: wrapStyle }, effects.map((effect) => h(Pill, { key: effect.id, label: effect.name, active: value?.effectId === effect.id, onPress: () => update({ effectId: effect.id }) }))),
      h(ColorField, { key: "c1", label: "Color 1", value: first, placeholder: toHex(NAME_COLOR), onChange: (val) => val != null && update({ colors: [val, ...current2.colors.slice(1)] }) }),
      h(ColorField, { key: "c2", label: "Color 2", value: second, placeholder: `${toHex(first)} (optional)`, onChange: (val) => update({ colors: val != null ? [first, val] : [first] }) }),
      h(ThemedText, { key: "h", muted: true, style: { fontSize: 12 } }, "The second color is for Gradient, Glow and Prism.")
    ]);
  }
  function FakeDMTab({ data, set }) {
    return fakeDMPageContent(!!data.fakeDMEnabled, (enabled2) => {
      set("fakeDMEnabled", enabled2 || void 0);
      if (!enabled2) {
        Promise.resolve().then(() => (init_fakeDMEngine(), fakeDMEngine_exports)).then(({ stopFakeDMEngine: stopFakeDMEngine2 }) => stopFakeDMEngine2());
      }
    });
  }
  function FriendsTab() {
    const [friends, setFriends] = useState(() => listFakeFriends());
    const [newId, setNewId] = useState("");
    const refresh2 = () => setFriends(listFakeFriends());
    const add = (mode) => {
      const id = newId.trim();
      if (!id)
        return;
      Promise.resolve().then(() => (init_friendEngine(), friendEngine_exports)).then(({ addFakeFriend: addFakeFriend3 }) => {
        addFakeFriend3(id, mode).then((result) => {
          if (result === "not-found")
            showToast("Discord doesn't know a user with that ID");
          else if (result === "bot")
            showToast("That's a bot; bots can't be fake friends");
          else if (result === "known")
            showToast("They're on the list already");
          else
            showToast(result === "added" ? "Added to your friends list (only here)" : "Their request is on your list (only here)");
          setNewId("");
          refresh2();
        }).catch(toastError);
      });
    };
    return h(RN.View, { style: { gap: 10 } }, [
      h(SectionLabel, { key: "l" }, "Fake friends and requests"),
      h(ThemedText, { key: "d", muted: true, style: { fontSize: 12 } }, "A fake friend is on your friends list only on this phone, gone when Discord restarts. A request waits for you to accept it."),
      h(TextField, { key: "i", value: newId, onChange: setNewId, placeholder: "User ID or mention", keyboardType: "numeric" }),
      h(RN.View, { key: "b", style: { flexDirection: "row", gap: 8 } }, [
        h(
          RN.TouchableOpacity,
          { key: "f", onPress: () => add("friend"), style: { flex: 1, backgroundColor: BRAND, borderRadius: 8, padding: 10, alignItems: "center" } },
          h(RN.Text, { style: { color: "#fff", fontWeight: "600" } }, "Add as friend")
        ),
        h(
          RN.TouchableOpacity,
          { key: "r", onPress: () => add("request"), style: { flex: 1, backgroundColor: themeColor("card"), borderRadius: 8, padding: 10, alignItems: "center" } },
          h(RN.Text, { style: { color: themeColor("text"), fontWeight: "600" } }, "Incoming request")
        )
      ]),
      ...friends.map((f) => h(RN.View, {
        key: f.id,
        style: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8, borderTopWidth: 1, borderTopColor: themeColor("border") }
      }, [
        h(RN.View, { key: "t", style: { flex: 1 } }, [
          h(RN.Text, { style: { color: themeColor("text"), fontSize: 15 } }, f.name),
          h(RN.Text, { style: { color: themeColor("sub"), fontSize: 12 } }, f.state === "accepted" ? "Friend" : "Sent you a request")
        ]),
        f.state === "pending" ? h(RN.TouchableOpacity, {
          key: "a",
          onPress: () => {
            removeFakeFriend(f.id);
            Promise.resolve().then(() => (init_friendEngine(), friendEngine_exports)).then(({ addFakeFriend: addFakeFriend3 }) => addFakeFriend3(f.id, "friend").then(refresh2));
          },
          style: { backgroundColor: BRAND, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 }
        }, h(RN.Text, { style: { color: "#fff", fontWeight: "600" } }, "Accept")) : null,
        h(RN.TouchableOpacity, {
          key: "x",
          onPress: () => {
            removeFakeFriend(f.id);
            refresh2();
          },
          style: { backgroundColor: themeColor("danger"), borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 }
        }, h(RN.Text, { style: { color: "#fff", fontWeight: "600" } }, "Remove"))
      ])),
      friends.length ? h(RN.TouchableOpacity, {
        key: "clear",
        onPress: () => Promise.resolve().then(() => (init_friendEngine(), friendEngine_exports)).then(({ clearFakeFriends: clearFakeFriends3 }) => {
          clearFakeFriends3();
          refresh2();
        }),
        style: { backgroundColor: themeColor("card"), borderRadius: 8, padding: 10, alignItems: "center" }
      }, h(RN.Text, { style: { color: themeColor("danger"), fontWeight: "600" } }, "Clear all")) : null
    ]);
  }
  function TagTab({ data, set }) {
    const tag = data.fakeTag ?? {};
    const update = (patch) => set("fakeTag", { ...tag, ...patch });
    const icons = TAG_ICONS;
    return h(RN.View, { style: { gap: 10 } }, [
      h(SectionLabel, { key: "l" }, "Clan tag"),
      h(ThemedText, { key: "d", muted: true, style: { fontSize: 12 } }, "The tag shows next to your name, only on this phone. Up to 5 characters."),
      h(TextField, { key: "tag", label: "Tag", value: tag.tag ?? "", onChange: (val) => update({ tag: val.toUpperCase().slice(0, 5) }), placeholder: "LARP" }),
      h(SectionLabel, { key: "icons-label" }, "Badge icon"),
      h(RN.View, { key: "icons", style: { flexDirection: "row", flexWrap: "wrap", gap: 8 } }, icons.map((icon, i) => h(RN.Pressable, {
        key: i,
        onPress: () => update({ badge: tag.badge === icon ? void 0 : icon }),
        style: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 8, borderWidth: 2, borderColor: tag.badge === icon ? BRAND : themeColor("border"), backgroundColor: themeColor("card") }
      }, h(TagIcon, { source: icon, index: i })))),
      h(TextField, { key: "badge", label: "Custom badge image URL (optional)", value: tag.badge && !icons.includes(tag.badge) ? tag.badge : "", onChange: (val) => update({ badge: val || void 0 }), placeholder: "https://..." }),
      h(TextField, { key: "guild", label: "Server ID the tag opens (optional)", value: tag.guildId ?? "", onChange: (val) => update({ guildId: val || void 0 }), placeholder: "123456789012345678", keyboardType: "numeric" })
    ]);
  }
  function ConnectionsTab({ data, set }) {
    const connections = data.connections ?? [];
    const [newType, setNewType] = useState(CONNECTION_PLATFORMS[0].type);
    const [newHandle, setNewHandle] = useState("");
    const patch = (id, update) => {
      set("connections", connections.map((c) => c.id === id ? { ...c, ...update } : c));
    };
    const remove = (id) => {
      set("connections", connections.filter((c) => c.id !== id));
    };
    const add = () => {
      const handle = newHandle.trim();
      if (!handle || connections.length >= MAX_CONNECTIONS)
        return;
      const id = connectionId(newType);
      set("connections", [...connections, { id, enabled: true, type: newType, name: handle, accountId: handle, verified: true }]);
      setNewHandle("");
    };
    return h(RN.View, { style: { gap: 10 } }, [
      h(SwitchRow, {
        key: "hide",
        label: "Hide my real connections",
        subLabel: "Only the custom connections will show on the profile",
        value: data.hideRealConnections === true,
        onChange: (val) => set("hideRealConnections", val || void 0)
      }),
      h(SectionLabel, { key: "add" }, "Add a connection"),
      h(
        RN.View,
        { key: "type", style: wrapStyle },
        CONNECTION_PLATFORMS.map((p) => h(Pill, { key: p.type, label: p.label, active: newType === p.type, onPress: () => setNewType(p.type) }))
      ),
      h(TextField, { key: "handle", value: newHandle, onChange: setNewHandle, placeholder: platformOf(newType).placeholder }),
      h(
        RN.TouchableOpacity,
        { key: "addb", onPress: add, disabled: !newHandle.trim(), style: { backgroundColor: BRAND, borderRadius: 8, padding: 10, alignItems: "center", opacity: newHandle.trim() ? 1 : 0.5 } },
        h(RN.Text, { style: { color: "#fff", fontWeight: "600" } }, "Add")
      ),
      ...connections.map((c) => {
        const url = connectionUrl(c);
        return h(RN.View, { key: c.id, style: { gap: 6, borderTopWidth: 1, borderTopColor: themeColor("border"), paddingTop: 8 } }, [
          h(RN.View, { style: { flexDirection: "row", alignItems: "center", gap: 8 } }, [
            h(RN.View, { style: { flex: 1 } }, [
              h(RN.Text, { style: { color: themeColor("text"), fontSize: 15, fontWeight: "600" } }, `${platformOf(c.type).label}: ${c.name}`),
              url ? h(RN.Text, { numberOfLines: 1, style: { color: BRAND, fontSize: 12 } }, url) : null
            ]),
            h(
              RN.TouchableOpacity,
              { onPress: () => patch(c.id, { enabled: !c.enabled }), style: { paddingHorizontal: 8 } },
              h(RN.Text, { style: { color: c.enabled ? BRAND : themeColor("sub"), fontWeight: "700" } }, c.enabled ? "On" : "Off")
            ),
            h(
              RN.TouchableOpacity,
              { onPress: () => remove(c.id), style: { paddingHorizontal: 8 } },
              h(RN.Text, { style: { color: themeColor("danger"), fontWeight: "700" } }, "✕")
            )
          ]),
          h(TextField, { label: "Username / ID", value: c.accountId ?? "", onChange: (val) => patch(c.id, { accountId: val }), placeholder: platformOf(c.type).placeholder }),
          h(TextField, { label: "Profile link (optional)", value: c.url ?? "", onChange: (val) => patch(c.id, { url: val || void 0 }), placeholder: "https://..." }),
          h(SwitchRow, { label: "Verified", value: c.verified, onChange: (val) => patch(c.id, { verified: val }) })
        ]);
      })
    ]);
  }
  function CustomProfileEditor({ onClose }) {
    const me = myId() ?? "";
    const [tab, setTab] = useState("profile");
    const [data, setData] = useState(() => accountData(me));
    const [saving, setSaving] = useState(false);
    const [stage, setStage] = useState(0);
    useEffect(() => {
      if (stage >= LAST_STAGE)
        return;
      const timer = setTimeout(() => startTransition(() => setStage((s) => s + 1)), stage ? 16 : 50);
      return () => clearTimeout(timer);
    }, [stage]);
    useEffect(() => () => {
      const id = myId();
      const saved_ = id ? accountData(id) : null;
      Promise.all([
        Promise.resolve().then(() => (init_serverEngine(), serverEngine_exports)).then(({ setServerLarps: setServerLarps3 }) => setServerLarps3(saved_?.serverLooks ?? {})),
        Promise.resolve().then(() => (init_tagEngine(), tagEngine_exports)).then(({ setFakeTag: setFakeTag2 }) => setFakeTag2(saved_?.fakeTag ?? {}))
      ]);
    }, []);
    const set = useCallback((key, val) => setData((d) => ({ ...d, [key]: val })), []);
    const previewName = data.globalName || "Wishcord";
    const shop = useShopCollectibles();
    const openServers = () => {
      const ReactAny = React5;
      setTab("server");
    };
    const save = () => {
      try {
        setSaving(true);
        const id = myId();
        if (!id)
          throw new Error("No account is logged in");
        saveAccount(id, { ...data });
        showToast("Profile Saved");
        Promise.resolve().then(() => (init_v(), v_exports)).then(({ emitStores: emitStores2 }) => emitStores2(["UserStore", "UserProfileStore", "MultiAccountStore"]));
      } catch (e) {
        toastError(e);
      } finally {
        setSaving(false);
        onClose?.();
      }
    };
    const reset = () => {
      try {
        const id = myId();
        resetAccount(id);
        showToast("Profile Reset");
        Promise.resolve().then(() => (init_v(), v_exports)).then(({ emitStores: emitStores2 }) => emitStores2(["UserStore", "UserProfileStore", "MultiAccountStore"]));
      } catch (e) {
        toastError(e);
      } finally {
        onClose?.();
      }
    };
    const accounts2 = useMemo(() => {
      try {
        const users = v.metro.findByStoreName("MultiAccountStore")?.getUsers?.();
        if (Array.isArray(users) && users.length)
          return users;
      } catch {
      }
      const meUser = v.metro.findByStoreName("UserStore")?.getCurrentUser?.();
      return meUser ? [meUser] : [];
    }, []);
    const [accountId, setAccountId] = useState(me);
    useEffect(() => setData(accountData(accountId)), [accountId]);
    const account = accounts2.find((a) => a?.id === accountId);
    const tabPage = (() => {
      switch (tab) {
        case "profile":
          return [
            h(PresetsBar, { key: "presets", accountId, currentData: data, onLoad: (d) => setData(d) }),
            h(TextField, { key: "u", label: "Username", value: data.username ?? "", placeholder: "my_username_00", onChange: (val) => set("username", val) }),
            h(TextField, { key: "gn", label: "Display name", value: data.globalName ?? "", placeholder: "My Name", onChange: (val) => set("globalName", val) }),
            h(ImageField, { key: "av", label: "Profile picture", value: data.avatar ?? "", onChange: (val) => set("avatar", val), isAvatar: true }),
            h(SwitchRow, { key: "n", label: "Simulate Nitro", subLabel: "Enables gradient profile color", value: data.nitro ?? false, onChange: (val) => set("nitro", val || void 0) }),
            stage >= 1 ? h(RN.View, { key: "rest", style: { gap: 10 } }, [
              h(ImageField, { label: "Banner", value: data.banner ?? "", onChange: (val) => set("banner", val) }),
              h(TextField, { label: "Bio", value: data.bio ?? "", placeholder: "My description...", multiline: true, onChange: (val) => set("bio", val) }),
              h(TextField, { label: "Pronouns", value: data.pronouns ?? "", placeholder: "he/him", onChange: (val) => set("pronouns", val) }),
              h(RN.View, { style: { gap: 6 } }, [
                h(SectionLabel, null, "Profile color (Nitro — gradient possible)"),
                h(ColorField, { label: "Color 1", value: data.accentColor, placeholder: "#5865f2", onChange: (val) => set("accentColor", val) }),
                h(ColorField, { label: "Color 2", value: data.accentColor2, placeholder: "#eb459e (optional)", onChange: (val) => set("accentColor2", val) })
              ]),
              h(DateField, { label: "Account creation date", value: data.createdAt ?? "", onChange: (val) => set("createdAt", val) }),
              h(TextField, { label: "Email address (local display)", value: data.email ?? "", placeholder: "exemple@mail.com", keyboardType: "email-address", onChange: (val) => set("email", val) }),
              h(TextField, { label: "Phone (local display)", value: data.phone ?? "", placeholder: "+33 6 00 00 00 00", keyboardType: "phone-pad", onChange: (val) => set("phone", val) }),
              h(DateField, { label: "Nitro date", value: data.nitroSince ?? "", onChange: (val) => set("nitroSince", val || void 0) })
            ]) : null
          ];
        case "badges":
          return [
            h(BadgePicker, { key: "b", badgeFlags: data.badgeFlags, nitroLevel: data.nitroLevel, boostMonths: data.boostMonths, customBadgeIds: data.customBadgeIds, tieredBadges: data.tieredBadges, oldName: data.oldName, set })
          ];
        case "shop":
          return [
            stage >= 1 ? h(RN.View, { key: "deco", style: { gap: 8 } }, [
              h(DecorationPicker, { selected: data.decorationAsset, shop: shop.byType[CollectibleType.AVATAR_DECORATION], set }),
              h(EffectPicker, { selected: data.profileEffectId, shop: shop.byType[CollectibleType.PROFILE_EFFECT], set })
            ]) : null,
            stage >= 2 ? h(RN.View, { key: "rest", style: { gap: 8 } }, [
              h(FramePicker, { selected: data.profileFrameId, shop: shop.byType[CollectibleType.PROFILE_FRAME], set }),
              h(NameplatePicker, { selected: data.nameplate?.skuId, shop: shop.byType[CollectibleType.NAMEPLATE], set }),
              shop.loading ? h(ThemedText, { muted: true, style: { fontSize: 12 } }, "Loading the Discord shop...") : null,
              shop.failed ? h(ThemedText, { muted: true, style: { fontSize: 12 } }, "Couldn't load the Discord shop. Close this and try again.") : null,
              h(NameStylePicker, { value: data.displayNameStyles, previewName, set })
            ]) : null
          ];
        case "tag":
          return [h(TagTab, { key: "t", data, set })];
        case "connections":
          return [h(ConnectionsTab, { key: "c", data, set })];
        case "fakedm":
          return [h(FakeDMTab, { key: "f", data, set })];
        case "friends":
          return [h(FriendsTab, { key: "fr" })];
        case "server":
          return [h(ServerPage, {
            key: "s",
            larps: data.serverLooks ?? {},
            onChange: (next) => {
              set("serverLooks", next);
              Promise.resolve().then(() => (init_serverEngine(), serverEngine_exports)).then(({ setServerLarps: setServerLarps3 }) => setServerLarps3(next));
            },
            onClose
          })];
        default:
          return [];
      }
    })();
    return h(Page, { title: "Custom Profile", onClose }, [
      // Tab bar
      h(
        RN.ScrollView,
        { key: "tabs", horizontal: true, showsHorizontalScrollIndicator: false, contentContainerStyle: { gap: 6, paddingBottom: 8 } },
        TABS.map((t) => h(Pill, { key: t.id, label: t.label, active: tab === t.id, onPress: () => setTab(t.id) }))
      ),
      ...tabPage,
      tab !== "server" ? h(RN.View, { key: "note", style: { gap: 4, marginTop: 12 } }, [
        h(ThemedText, { muted: true, style: { fontSize: 12 } }, "Visual and local modifications only — persistent between restarts."),
        h(ThemedText, { muted: true, style: { fontSize: 12 } }, "Everything here is only on this phone; nothing is sent to Discord.")
      ]) : null,
      tab !== "server" ? h(FooterButtons, {
        key: "footer",
        buttons: [
          { label: "Cancel", onPress: () => onClose?.(), variant: "secondary" },
          { label: "Reset", onPress: reset, variant: "danger" },
          { label: "Repair", onPress: () => {
            repair();
            onClose?.();
          }, variant: "secondary" },
          { label: saving ? "Saving..." : "Save", onPress: save, disabled: saving }
        ]
      }) : null
    ]);
  }
  function frameThumbnail(frame) {
    const layers = Array.isArray(frame.item?.layers) ? frame.item.layers.filter((layer2) => layer2?.id) : [];
    const placed = (anchor) => layers.find((layer2) => layer2.type === "staple" && layer2.anchor === anchor);
    const layer = placed("top") ?? placed("bottom") ?? layers.find((l) => l.type === "staple") ?? layers[0];
    return layer ? `https://cdn.discordapp.com/media/v1/collectibles-shop/${frame.skuId}/${layer.id}/static` : void 0;
  }
  var React5, TABS, NAME_COLOR, BadgePicker, wrapStyle, svgXml, LAST_STAGE, EFFECT_TILE, EFFECT_ASPECT, getPixelSize, EFFECT_THUMB_WIDTH, DECORATION_TILE, DECORATION_THUMB, NAMEPLATE_TILE, NAMEPLATE_THUMB, FRAME_THUMB, DecorationPicker, EffectPicker, FramePicker, NameplatePicker;
  var init_Editor = __esm({
    "src/Editor.ts"() {
      "use strict";
      init_connections();
      init_data();
      init_fakeDMPage();
      init_friendEngine();
      init_v();
      init_tagIcons();
      init_v();
      init_store();
      init_uiKit();
      init_v();
      init_uiKit();
      init_serverPage();
      init_data();
      React5 = new Proxy(function() {
      }, {
        get(_t, key) {
          return React()[key];
        }
      });
      TABS = [
        { id: "profile", label: "Profile" },
        { id: "badges", label: "Badges" },
        { id: "shop", label: "Shop" },
        { id: "tag", label: "Tag" },
        { id: "connections", label: "Connections" },
        { id: "fakedm", label: "Fake DM" },
        { id: "friends", label: "Friends" },
        { id: "server", label: "Servers" }
      ];
      NAME_COLOR = 10275839;
      BadgePicker = useCallback(function BadgePicker2({ set, ...data }) {
        const selected = data.badgeFlags ?? 0;
        const nitroType = data.nitroLevel ?? -1;
        const boostLevel = data.boostMonths ?? -1;
        const customIds = data.customBadgeIds ?? [];
        const tiered = data.tieredBadges ?? {};
        const hasOldName = customIds.includes("oldname");
        const giftId = customIds.find((x) => GIFT_IDS.includes(x));
        const toggleSpecial = (id) => set("customBadgeIds", customIds.includes(id) ? customIds.filter((x) => x !== id) : [...customIds, id]);
        return h(RN.View, { style: { gap: 10 } }, [
          h(SectionLabel, { key: "b" }, "Badges"),
          h(
            RN.View,
            { key: "bw", style: wrapStyle },
            BADGES.map((b) => h(Pill, { key: b.flag, label: b.label, icon: b.icon, active: !!(selected & b.flag), onPress: () => set("badgeFlags", selected ^ b.flag) }))
          ),
          h(SectionLabel, { key: "n" }, "Evolving Nitro Badge"),
          h(RN.View, { key: "nw", style: wrapStyle }, [
            h(Pill, { key: "none", label: "None", active: nitroType === -1, onPress: () => set("nitroLevel", -1) }),
            ...NITRO_LEVELS.map((n, i) => h(Pill, {
              key: i,
              label: n.label,
              icon: n.icon,
              active: nitroType === i,
              onPress: () => {
                set("nitroLevel", i);
                if (i >= 1)
                  set("nitro", true);
              }
            }))
          ]),
          h(SectionLabel, { key: "s" }, "Special Badges"),
          h(RN.View, { key: "sw", style: wrapStyle }, [
            h(Pill, { key: "old", label: "Old username", icon: OLD_NAME_BADGE_ICON, active: hasOldName, onPress: () => toggleSpecial("oldname") }),
            ...["quest", "meadow", "orbs"].map((id) => h(Pill, {
              key: id,
              label: SPECIAL_BADGES[id].label,
              icon: SPECIAL_BADGES[id].icon,
              active: customIds.includes(id),
              onPress: () => toggleSpecial(id)
            }))
          ]),
          hasOldName ? h(TextField, {
            key: "oldname",
            label: "Old username displayed in tooltip",
            value: data.oldName ?? "",
            placeholder: "OldUser#0000",
            onChange: (val) => set("oldName", val)
          }) : null,
          h(SectionLabel, { key: "g" }, "Gifting"),
          h(RN.View, { key: "gw", style: wrapStyle }, [
            h(Pill, { key: "none", label: "None", active: !giftId, onPress: () => set("customBadgeIds", customIds.filter((x) => !GIFT_IDS.includes(x))) }),
            ...GIFT_IDS.map((id, i) => h(Pill, {
              key: id,
              label: GIFT_TIER_NAMES[i],
              icon: SPECIAL_BADGES[id].icon,
              active: giftId === id,
              onPress: () => set("customBadgeIds", [...customIds.filter((x) => !GIFT_IDS.includes(x)), id])
            }))
          ]),
          h(SectionLabel, { key: "bo" }, "Boost Badge (Server Booster)"),
          h(RN.View, { key: "bow", style: wrapStyle }, [
            h(Pill, { key: "none", label: "None", active: boostLevel === -1, onPress: () => set("boostMonths", -1) }),
            ...BOOST_LABELS.map((label, i) => h(Pill, { key: i, label, icon: BOOST_ICONS[i], active: boostLevel === i, onPress: () => set("boostMonths", i) }))
          ]),
          ...TIERED_BADGES.map((type) => {
            const current2 = tiered[type.key] ?? -1;
            const pickTier = (tier) => {
              const next = { ...tiered };
              if (tier < 0)
                delete next[type.key];
              else
                next[type.key] = tier;
              set("tieredBadges", next);
            };
            return h(RN.View, { key: type.key, style: { gap: 8 } }, [
              h(SectionLabel, null, type.label),
              h(RN.View, { style: wrapStyle }, [
                h(Pill, { label: "None", active: current2 === -1, onPress: () => pickTier(-1) }),
                ...type.tiers.map((tier, i) => h(Pill, { key: i, label: tier.label, icon: tier.icon, active: current2 === i, onPress: () => pickTier(i) }))
              ])
            ]);
          })
        ]);
      }, []);
      wrapStyle = { flexDirection: "row", flexWrap: "wrap", gap: 6 };
      LAST_STAGE = 3;
      EFFECT_TILE = { width: 64, height: 86 };
      EFFECT_ASPECT = 880 / 450;
      getPixelSize = (n) => {
        try {
          return RN.PixelRatio.getPixelSizeForLayoutSize(n);
        } catch {
          return Math.round(n * 2);
        }
      };
      EFFECT_THUMB_WIDTH = getPixelSize(EFFECT_TILE.width + 6);
      DECORATION_TILE = { width: 52, height: 52 };
      DECORATION_THUMB = getPixelSize(DECORATION_TILE.width + 6);
      NAMEPLATE_TILE = { width: 150, height: 44 };
      NAMEPLATE_THUMB = { width: getPixelSize(NAMEPLATE_TILE.width * 1.3), height: getPixelSize(NAMEPLATE_TILE.height * 1.3) };
      FRAME_THUMB = { width: getPixelSize(EFFECT_TILE.width + 6), height: getPixelSize((EFFECT_TILE.width + 6) * EFFECT_TILE.height / EFFECT_TILE.width) };
      DecorationPicker = useCallback(function DecorationPicker2({ selected, shop, set }) {
        const items = useMemo(() => {
          const seen = /* @__PURE__ */ new Set();
          return [...shop.map((dec) => ({ id: dec.skuId, label: dec.name })), ...AVATAR_DECORATIONS].filter((dec) => !seen.has(dec.id) && !!seen.add(dec.id)).map((dec) => ({ id: dec.id, name: dec.label, thumbnail: shopThumbnail(getDecorationUrl(dec.id), DECORATION_THUMB, DECORATION_THUMB) }));
        }, [shop]);
        const pick = (id) => set("decorationAsset", selected === id ? void 0 : id);
        return h(ShopSection, { label: "Avatar decoration", items, tile: DECORATION_TILE, selected, onPick: pick, onNone: () => set("decorationAsset", void 0) });
      }, []);
      EffectPicker = useCallback(function EffectPicker2({ selected, shop, set }) {
        const items = useMemo(() => shop.map(({ skuId, name, item }) => {
          const preview = item.thumbnailPreviewSrc ?? item.staticFrameSrc ?? item.reducedMotionSrc;
          return { id: skuId, name, thumbnail: typeof preview === "string" ? shopThumbnail(preview, EFFECT_THUMB_WIDTH, EFFECT_THUMB_WIDTH * EFFECT_ASPECT) : void 0 };
        }), [shop]);
        const pick = (id) => set("profileEffectId", selected === id ? void 0 : id);
        return h(ShopSection, { label: "Profile Effect", items, tile: EFFECT_TILE, selected, onPick: pick, onNone: () => set("profileEffectId", void 0) });
      }, []);
      FramePicker = useCallback(function FramePicker2({ selected, shop, set }) {
        const items = useMemo(() => shop.map((frame) => {
          const image = shopThumbnail(getDecorationUrl(frame.skuId), FRAME_THUMB.width, FRAME_THUMB.height);
          const layer = frameThumbnail(frame);
          return { id: frame.skuId, name: frame.name, thumbnail: layer ? shopThumbnail(layer, FRAME_THUMB.width, FRAME_THUMB.height) : image, fallback: layer ? image : void 0 };
        }), [shop]);
        const pick = (id) => set("profileFrameId", selected === id ? void 0 : id);
        return h(ShopSection, { label: "Profile frame", items, tile: EFFECT_TILE, selected, onPick: pick, onNone: () => set("profileFrameId", void 0) });
      }, []);
      NameplatePicker = useCallback(function NameplatePicker2({ selected, shop, set }) {
        const items = useMemo(() => shop.map((plate) => ({
          id: plate.skuId,
          name: plate.name,
          thumbnail: shopThumbnail(getDecorationUrl(plate.skuId), NAMEPLATE_THUMB.width, NAMEPLATE_THUMB.height)
        })), [shop]);
        const pick = (id) => {
          const plate = shop.find((p) => p.skuId === id);
          set("nameplate", selected === id || !plate ? void 0 : { skuId: plate.skuId, asset: plate.item.asset, label: plate.item.label, palette: plate.item.palette });
        };
        return h(ShopSection, { label: "Nameplate", items, tile: NAMEPLATE_TILE, selected, onPick: pick, onNone: () => set("nameplate", void 0) });
      }, []);
    }
  });

  // src/index.ts
  var src_exports = {};
  __export(src_exports, {
    default: () => src_default
  });

  // src/badges.ts
  init_v();
  var findByNameMetro = (name, defaultExp) => {
    try {
      return v.metro.findByName(name, defaultExp);
    } catch {
      return void 0;
    }
  };
  var PROFILE_ID_PREFIX = "ec_cp_";
  var ID_BASE = 9e4;
  var ID_SPAN = 9e3;
  var idCache = /* @__PURE__ */ new Map();
  function badgeTypeId(key) {
    let id = idCache.get(key);
    if (id == null) {
      let hash = 0;
      for (let i = 0; i < key.length; i++)
        hash = hash * 31 + key.charCodeAt(i) >>> 0;
      id = ID_BASE + hash % ID_SPAN;
      idCache.set(key, id);
    }
    return id;
  }
  var isOurId = (id) => typeof id === "number" && id >= ID_BASE && id < ID_BASE + ID_SPAN;
  var active = [];
  var layout = {};
  var currentUser = () => void 0;
  var saveLayout = () => {
  };
  var entryCache = /* @__PURE__ */ new Map();
  var BadgeDirectoryStore = () => {
    try {
      return v.metro.findByStoreName("BadgeDirectoryStore");
    } catch {
      return void 0;
    }
  };
  function emitCatalogChange() {
    try {
      BadgeDirectoryStore()?.emitChange?.();
    } catch {
    }
  }
  var badgeTypes = () => {
    try {
      const mod = v.metro.findByFilePath?.("../discord_common/js/shared/shared-constants/BadgeId.tsx");
      return mod?.BadgeId;
    } catch {
      return void 0;
    }
  };
  function setManagedBadges(badges) {
    active = badges;
    const types = badgeTypes();
    for (const b of badges) {
      const id = badgeTypeId(b.key);
      const name = (PROFILE_ID_PREFIX + b.key).toUpperCase();
      try {
        if (types) {
          types[id] = name;
          types[name] = id;
        }
      } catch {
      }
    }
    emitCatalogChange();
  }
  function setBadgeLayout(next) {
    layout = next;
    emitCatalogChange();
  }
  function catalogEntry(b, hidden) {
    const cacheKey = `${b.key}\0${hidden}\0${b.label}\0${b.icon}`;
    let entry = entryCache.get(cacheKey);
    if (!entry) {
      entry = {
        badge_id: badgeTypeId(b.key),
        owned: true,
        hidden,
        name: b.label,
        description: b.label,
        simple_icon_url: b.icon,
        simple_icon_raster_url: b.icon,
        complex_icon_static_url: b.icon,
        tiers: [],
        current_tier: null,
        next_tier: null,
        requirements: [],
        progress: [],
        tier_obtained_at: {},
        obtained_at: null
      };
      entryCache.set(cacheKey, entry);
    }
    return entry;
  }
  function sortByLayout(items, typeIdOf) {
    const { order } = layout;
    if (!order?.length)
      return items;
    const rank = new Map(order.map((id, i) => [id, i]));
    const ordered = items.filter((it) => rank.has(typeIdOf(it))).sort((a, b) => rank.get(typeIdOf(a)) - rank.get(typeIdOf(b)));
    let next = 0;
    return items.map((it) => rank.has(typeIdOf(it)) ? ordered[next++] : it);
  }
  function applyLayout(badges) {
    const hidden = new Set(layout.hidden ?? []);
    const typeIdOf = (b) => b.id.startsWith(PROFILE_ID_PREFIX) ? badgeTypeId(b.id.slice(PROFILE_ID_PREFIX.length)) : void 0;
    return sortByLayout(badges.filter((b) => !hidden.has(typeIdOf(b))), typeIdOf);
  }
  function stripOurIds(body) {
    if (!body || typeof body !== "object")
      return false;
    let found2 = false;
    for (const [field, value] of Object.entries(body)) {
      if (Array.isArray(value) && value.some(isOurId)) {
        found2 = true;
        if (/hid/i.test(field))
          layout.hidden = value.filter(isOurId);
        else
          layout.order = [...value];
        const rest = value.filter((v3) => !isOurId(v3));
        if (rest.length)
          body[field] = rest;
        else
          delete body[field];
      } else if (value && typeof value === "object" && !Array.isArray(value)) {
        found2 = stripOurIds(value) || found2;
      }
    }
    return found2;
  }
  function startBadgeManagement(options2) {
    ({ currentUser, saveLayout } = options2);
    const unpatches5 = [];
    let storePatchOk = false;
    const badgeStore = BadgeDirectoryStore();
    if (typeof badgeStore?.getBadges === "function") {
      storePatchOk = true;
      unpatches5.push(v.patcher.instead("getBadges", badgeStore, function(args, original) {
        const real = original.apply(this, args);
        const me = currentUser();
        if (!active.length || (args[0] ?? me) !== me || !Array.isArray(real))
          return real;
        const hidden = new Set(layout.hidden ?? []);
        return sortByLayout(active.map((b) => catalogEntry(b, hidden.has(badgeTypeId(b.key)))), (e) => e.badge_id);
      }));
    }
    if (typeof badgeStore?.getBadgeById === "function") {
      unpatches5.push(v.patcher.instead("getBadgeById", badgeStore, function(args, original) {
        const [id, userId] = args;
        if (isOurId(id) && (userId ?? currentUser()) === currentUser()) {
          const b = active.find((x) => badgeTypeId(x.key) === id);
          if (b)
            return catalogEntry(b, layout.hidden?.includes(id) ?? false);
        }
        return original.apply(this, args);
      }));
    }
    const httpModule = props("getAPIBaseURL", "get");
    for (const method of ["patch", "put", "post"]) {
      if (typeof httpModule?.[method] !== "function")
        continue;
      try {
        unpatches5.push(v.patcher.instead(method, httpModule, function(args, original) {
          const req = args[0];
          try {
            if (active.length && currentUser() && req && typeof req === "object" && req.body && stripOurIds(req.body)) {
              saveLayout(layout);
              emitCatalogChange();
              if (/badge/i.test(String(req.url)) && !Object.keys(req.body).length) {
                return Promise.resolve({ ok: true, status: 200, body: {}, headers: {} });
              }
            }
          } catch {
          }
          return original.apply(this, args);
        }));
      } catch {
      }
    }
    return () => {
      for (const off of unpatches5.splice(0)) {
        try {
          off();
        } catch {
        }
      }
    };
  }
  var sources = /* @__PURE__ */ new Map();
  function linkedBadge(id, description, uri) {
    sources.set(id, uri);
    return { id, description, icon: "dummy", iconSrc: uri };
  }
  var isPluginBadge = (badge) => typeof badge?.id === "string" && sources.has(badge.id);
  var extenders = /* @__PURE__ */ new Map();
  function extendProfileBadges(key, extend) {
    extenders.set(key, extend);
    return () => {
      extenders.delete(key);
    };
  }
  function patchProfileBadges() {
    const unpatches5 = [];
    try {
      const useBadges = findByNameMetro("useBadges", false);
      if (typeof useBadges?.default === "function") {
        unpatches5.push(v.patcher.instead("default", useBadges, function(args, original) {
          let result = original.apply(this, args);
          const userId = args[0]?.userId;
          if (!userId || !Array.isArray(result))
            return result;
          for (const [, extend] of extenders) {
            try {
              result = extend(userId, result);
            } catch (e) {
              console.error("[CustomProfile] couldn't change the badges", e);
            }
          }
          return result;
        }));
      }
      const withSource = (props_) => {
        const uri = props_?.id && sources.get(props_.id);
        return uri ? { ...props_, source: { uri } } : props_;
      };
      const badge = findByNameMetro("ProfileBadge", false);
      if (typeof badge?.default === "function") {
        unpatches5.push(v.patcher.before("default", badge, (args) => void (args[0] = withSource(args[0]))));
      } else {
        const runtime = props("jsx", "jsxs");
        const check = (args) => {
          const type = args[0];
          const name = typeof type === "function" ? type.name : type?.type?.name;
          if (name === "ProfileBadge")
            args[1] = withSource(args[1]);
        };
        if (runtime)
          unpatches5.push(v.patcher.before("jsx", runtime, check), v.patcher.before("jsxs", runtime, check));
      }
      const ids = props("resolveProfileBadgeId");
      for (const key of ["resolveProfileBadgeId", "toProfileBadgeLegacyId"]) {
        if (typeof ids?.[key] === "function") {
          unpatches5.push(v.patcher.instead(key, ids, function(args, original) {
            return typeof args[0] === "string" && sources.has(args[0]) ? args[0] : original.apply(this, args);
          }));
        }
      }
    } catch (e) {
      console.warn("[CustomProfile] Discord's profile badges couldn't be patched", e);
    }
    return () => unpatches5.forEach((u) => {
      try {
        u();
      } catch {
      }
    });
  }

  // src/profileEngine.ts
  init_data();
  init_connections();
  init_tagEngine();
  init_store();
  init_v();
  init_v();
  var OUR_DECORATIONS = new Set(AVATAR_DECORATIONS.map((d) => d.id));
  var SHOP_SKU = /^\d{17,20}$/;
  var DATE_SUFFIX = "T12:00:00Z";
  var nameStyleIds = null;
  var nameStyleIdsTriedAt = 0;
  function knownNameStyle(styles) {
    if (!styles || !Array.isArray(styles.colors) || !styles.colors.length)
      return void 0;
    if (!nameStyleIds && Date.now() - nameStyleIdsTriedAt > 3e4) {
      nameStyleIdsTriedAt = Date.now();
      const fonts = new Set(nameFonts().map((option) => option.id)), effects = new Set(nameEffects().map((option) => option.id));
      if (fonts.size && effects.size)
        nameStyleIds = { fonts, effects };
    }
    if (!nameStyleIds?.fonts.has(styles.fontId) || !nameStyleIds.effects.has(styles.effectId))
      return void 0;
    return { fontId: styles.fontId, effectId: styles.effectId, colors: styles.colors.slice(0, 2) };
  }
  var palettes = null;
  var palettesTriedAt = 0;
  function knownPalettes() {
    if (!palettes && Date.now() - palettesTriedAt > 3e4) {
      palettesTriedAt = Date.now();
      palettes = nameplatePalettes();
    }
    return palettes ?? KNOWN_PALETTES;
  }
  function knownNameplate(plate, pickedHere) {
    if (!plate)
      return void 0;
    try {
      const products = store("CollectiblesCategoryStore")?.products;
      const product = products instanceof Map ? products.get(plate.skuId) : void 0;
      const item = product?.items?.length === 1 ? product.items[0] : void 0;
      if (item?.type === CollectibleType.NAMEPLATE && typeof item.asset === "string" && typeof item.palette === "string") {
        return { skuId: plate.skuId, asset: item.asset, label: typeof item.label === "string" ? item.label : void 0, palette: item.palette };
      }
    } catch {
    }
    return pickedHere || plate.palette && knownPalettes().has(plate.palette) ? plate : void 0;
  }
  function monthsAgo(months) {
    const date = /* @__PURE__ */ new Date();
    date.setMonth(date.getMonth() - months);
    return date;
  }
  var fakeCache = /* @__PURE__ */ new Map();
  var building = /* @__PURE__ */ new WeakSet();
  function userIfStaffWorks(fake, raw) {
    try {
      if (!fake || fake === raw)
        return fake || raw;
      if (typeof raw?.isStaff === "function" && typeof fake.isStaff !== "function")
        return raw;
      return fake;
    } catch {
      return raw;
    }
  }
  function fakeUser(user, forceMe) {
    if (!user || user.__cp_isClone || building.has(user))
      return user;
    const pd = getProfileDataFor(user.id);
    if (!pd)
      return user;
    const cached = fakeCache.get(user.id);
    if (cached && cached.v === dataVersion() && cached.src === user)
      return cached.fake;
    building.add(user);
    try {
      const isMe = forceMe ?? user.id === myId();
      const real = user.__cp_origUser || user;
      const realUsername = real.username;
      const realGlobalName = real.globalName;
      const clone = Object.create(Object.getPrototypeOf(real));
      const setProp = (k, val, enumerable = true) => Object.defineProperty(clone, k, { value: val, writable: true, configurable: true, enumerable });
      for (const key of Reflect.ownKeys(real)) {
        if (key === "username" || key === "globalName" || key === "displayName" || key === "discriminator" || key === "__cp_isClone" || key === "__cp_origUser" || key === "primaryGuild")
          continue;
        const desc = Object.getOwnPropertyDescriptor(real, key);
        if (!desc)
          continue;
        if ("value" in desc)
          Object.defineProperty(clone, key, { value: desc.value, writable: true, configurable: true, enumerable: !!desc.enumerable });
        else
          Object.defineProperty(clone, key, { get: desc.get, set: desc.set ?? (() => {
          }), configurable: true, enumerable: !!desc.enumerable });
      }
      setProp("__cp_isClone", true, false);
      setProp("__cp_origUser", real, false);
      const fakeUsername = pd.username || realUsername;
      const fakeGlobal = isMe && pd.globalName ? pd.globalName : realGlobalName;
      const fakeDisplay = isMe && pd.globalName ? pd.globalName : realGlobalName || realUsername;
      setProp("username", fakeUsername);
      setProp("globalName", fakeGlobal);
      setProp("displayName", fakeDisplay);
      setProp("discriminator", "0");
      if (pd.email && isMe)
        setProp("email", pd.email);
      if (pd.phone && isMe)
        setProp("phone", pd.phone);
      setProp("getTag", () => fakeUsername, false);
      setProp("getGlobalName", () => fakeGlobal, false);
      setProp("hasUniqueUsername", () => true, false);
      setProp("isPomelo", () => true, false);
      setProp("hasHadPomelo", () => true, false);
      setProp("toString", () => fakeDisplay, false);
      if (pd.createdAt)
        setProp("createdAt", new Date(pd.createdAt + DATE_SUFFIX));
      if (pd.decorationAsset) {
        const decoration = { asset: pd.decorationAsset, skuId: pd.decorationAsset };
        setProp("avatarDecoration", decoration);
        setProp("avatarDecorationData", decoration);
      }
      const nameplate = knownNameplate(pd.nameplate, isSavedHere(user.id));
      if (nameplate)
        setProp("collectibles", { ...real.collectibles, nameplate: { ...nameplate, expiresAt: null } });
      const nameStyle = knownNameStyle(pd.displayNameStyles);
      if (nameStyle)
        setProp("displayNameStyles", nameStyle);
      if (isMe) {
        const tag = getFakeTag();
        const primaryGuild = tag.tag?.trim() ? {
          tag: tag.tag.trim().slice(0, 5).toUpperCase(),
          badge: tag.badge?.trim() || null,
          identityEnabled: true,
          identityGuildId: /^\d{5,25}$/.test(tag.guildId ?? "") ? tag.guildId : "0",
          id: /^\d{5,25}$/.test(tag.guildId ?? "") ? tag.guildId : "0"
        } : real.primaryGuild;
        if (primaryGuild)
          setProp("primaryGuild", primaryGuild);
      }
      const flags = pd.badgeFlags != null && pd.badgeFlags > 0 ? pd.badgeFlags : void 0;
      setProp("publicFlags", flags ?? real.publicFlags);
      setProp("flags", flags ?? real.flags);
      if (wantsNitroLook(pd)) {
        setProp("premiumSince", nitroSinceDate(pd));
        const boost = pd.boostMonths ?? -1;
        setProp("premiumGuildSince", boost >= 0 ? monthsAgo(BOOST_MONTHS[boost] ?? 1) : null);
      } else if (pd.nitro === false) {
        setProp("premiumType", null);
        setProp("premiumSince", null);
        setProp("premiumGuildSince", null);
      }
      if (fakeCache.size > 250)
        fakeCache.clear();
      fakeCache.set(user.id, { v: dataVersion(), src: user, fake: clone });
      return clone;
    } catch {
      return user;
    } finally {
      building.delete(user);
    }
  }
  function shownName(user, pd, isMe) {
    if (isMe && pd.globalName)
      return pd.globalName;
    if (pd.username && !user?.globalName)
      return pd.username;
    return void 0;
  }
  var BANNER_MARKER = "wishcord_custom_banner";
  var mergeCache = /* @__PURE__ */ new WeakMap();
  function mergeRecord(source, merged, key) {
    const hit = mergeCache.get(source);
    if (hit?.key === key)
      return hit.out;
    const out = Object.create(Object.getPrototypeOf(source));
    for (const k of Reflect.ownKeys(source)) {
      const desc = Object.getOwnPropertyDescriptor(source, k);
      if (desc)
        Object.defineProperty(out, k, { ...desc, configurable: true });
    }
    for (const [k, val] of Object.entries(merged))
      Object.defineProperty(out, k, { value: val, writable: true, configurable: true, enumerable: true });
    mergeCache.set(source, { key, out });
    return out;
  }
  function hookProfile(profile, userId) {
    if (!profile || !userId)
      return profile;
    const pd = getProfileDataFor(userId);
    if (!pd)
      return profile;
    try {
      const merged = {};
      if (pd.bio)
        merged.bio = pd.bio;
      if (pd.pronouns)
        merged.pronouns = pd.pronouns;
      if (pd.accentColor != null)
        merged.accentColor = pd.accentColor;
      if (pd.banner) {
        merged.banner = BANNER_MARKER;
        merged.premiumType = 2;
      }
      if (pd.decorationAsset) {
        const decoration = { asset: pd.decorationAsset, skuId: pd.decorationAsset };
        merged.avatarDecoration = decoration;
        merged.avatarDecorationData = decoration;
      }
      if (pd.profileEffectId) {
        merged.profileEffectId = pd.profileEffectId;
        merged.profileEffect = { expireAt: null, skuId: pd.profileEffectId };
        merged.premiumType ?? (merged.premiumType = 2);
      }
      if (pd.profileFrameId) {
        merged.profileFrame = { expiresAt: null, skuId: pd.profileFrameId };
        merged.premiumType ?? (merged.premiumType = 2);
      }
      if (wantsNitroLook(pd)) {
        merged.premiumType = 2;
        if (pd.accentColor != null)
          merged.themeColors = [pd.accentColor, pd.accentColor2 ?? pd.accentColor];
        merged.premiumSince = nitroSinceDate(pd);
        const boost = pd.boostMonths ?? -1;
        merged.premiumGuildSince = boost >= 0 ? monthsAgo(BOOST_MONTHS[boost] ?? 1) : null;
      } else if (pd.nitro === false) {
        merged.premiumType = profile.premiumType ?? null;
        merged.premiumSince = profile.premiumSince ?? null;
        merged.premiumGuildSince = profile.premiumGuildSince ?? null;
      }
      if (hasCustomBadgesConfigured(pd)) {
        merged.badges = [];
        if (pd.badgeFlags != null && pd.badgeFlags > 0)
          merged.publicFlags = pd.badgeFlags;
      }
      const connectedAccounts = buildConnectedAccounts(pd, profile.connectedAccounts);
      if (connectedAccounts)
        merged.connectedAccounts = connectedAccounts;
      return mergeRecord(profile, merged, `${userId}:${dataVersion()}`);
    } catch {
      return profile;
    }
  }
  var unpatches2 = [];
  function startProfileEngine(onChange3, logger2) {
    const cleanup = (fn) => {
      const list = Array.isArray(fn) ? fn : [fn];
      unpatches2.push(...list);
    };
    const optional = (what, fn) => {
      try {
        fn();
      } catch (e) {
        (logger2?.warn ?? console.warn)(`${what} couldn't be set up, the rest of the profile still works`, e);
      }
    };
    const users = store("UserStore");
    if (typeof users?.getCurrentUser !== "function") {
      (logger2?.warn ?? console.warn)("Discord's user store wasn't found; CustomProfile is off");
      return () => {
      };
    }
    let lastReal, lastFake, lastVersion = -1;
    cleanup(v.patcher.after("getCurrentUser", users, (_args, raw) => {
      if (!raw)
        return raw;
      const real = raw.__cp_isClone ? raw.__cp_origUser ?? raw : raw;
      if (real === lastReal && lastVersion === dataVersion() && lastFake)
        return lastFake;
      lastReal = real;
      lastVersion = dataVersion();
      lastFake = userIfStaffWorks(fakeUser(real, true), real);
      return lastFake;
    }));
    if (typeof users.getUser === "function")
      cleanup(v.patcher.after("getUser", users, ([id], user) => {
        if (!user || !getProfileDataFor(id))
          return user;
        return userIfStaffWorks(fakeUser(user, id === myId()), user);
      }));
    const names = props("useName", "getGlobalName") ?? props("getUserTag", "getGlobalName");
    const nameOf = (user, name) => {
      const pd = user?.id && getProfileDataFor(user.id);
      return pd ? shownName(user, pd, user.id === myId()) ?? name : name;
    };
    for (const key of ["getName", "useName"]) {
      if (typeof names?.[key] === "function")
        cleanup(v.patcher.after(key, names, ([user], name) => nameOf(user, name)));
    }
    if (typeof names?.getGlobalName === "function")
      cleanup(v.patcher.after("getGlobalName", names, ([user], name) => {
        const pd = user?.id === myId() && getProfileDataFor(user.id);
        return pd && pd.globalName || name;
      }));
    if (typeof names?.getUserTag === "function")
      cleanup(v.patcher.after("getUserTag", names, ([user], tag) => {
        const pd = user?.id && getProfileDataFor(user.id);
        return pd && pd.username || tag;
      }));
    const profiles = store("UserProfileStore");
    if (typeof profiles?.getUserProfile === "function")
      cleanup(v.patcher.after("getUserProfile", profiles, ([id], profile) => hookProfile(profile, id)));
    if (typeof profiles?.getGuildMemberProfile === "function")
      cleanup(v.patcher.after("getGuildMemberProfile", profiles, ([id], profile) => hookProfile(profile, id)));
    const avatarOf = (user) => sizedPicture(getProfileDataFor(user?.id ?? user?.userId)?.avatar, 512, 512);
    const icons = props("getUserAvatarURL", "getUserAvatarSource") ?? props("getUserAvatarURL");
    if (typeof icons?.getUserAvatarURL === "function")
      cleanup(v.patcher.after("getUserAvatarURL", icons, ([user], url) => avatarOf(user) ?? url));
    if (typeof icons?.getUserAvatarSource === "function")
      cleanup(v.patcher.after("getUserAvatarSource", icons, ([user], source) => {
        const url = avatarOf(user);
        return url ? { uri: url } : source;
      }));
    const patchUserProto = (proto) => {
      if (typeof proto?.getAvatarURL === "function")
        cleanup(v.patcher.after("getAvatarURL", proto, function(_args, url) {
          return avatarOf(this) ?? url;
        }));
      if (typeof proto?.getAvatarSource === "function")
        cleanup(v.patcher.after("getAvatarSource", proto, function(_args, source) {
          const url = avatarOf(this);
          return url ? { uri: url } : source;
        }));
    };
    const me = users.getCurrentUser();
    if (me)
      patchUserProto(Object.getPrototypeOf(me.__cp_origUser ?? me));
    else {
      const listener = () => {
        dispatcher().unsubscribe("CONNECTION_OPEN", listener);
        const user = users.getCurrentUser();
        if (user)
          patchUserProto(Object.getPrototypeOf(user.__cp_origUser ?? user));
      };
      dispatcher().subscribe("CONNECTION_OPEN", listener);
      cleanup(() => dispatcher().unsubscribe("CONNECTION_OPEN", listener));
    }
    const bannerOf = (id) => sizedPicture(getProfileDataFor(id)?.banner, 1200, 480);
    const banners = props("getUserBannerURL");
    if (typeof banners?.getUserBannerURL === "function")
      cleanup(v.patcher.after("getUserBannerURL", banners, ([arg], url) => bannerOf(arg?.id ?? arg?.userId) ?? url));
    const DisplayProfile = props("userId", "getBannerURL") ?? (() => {
      try {
        return v.metro.findByFilePath?.("modules/user_profile/DisplayProfile.tsx")?.default;
      } catch {
        return void 0;
      }
    })();
    if (typeof DisplayProfile?.prototype?.getBannerURL === "function")
      cleanup(v.patcher.after("getBannerURL", DisplayProfile.prototype, function(_args, url) {
        return bannerOf(this?.userId) ?? url;
      }));
    const decorations = props("getAvatarDecorationURL");
    if (typeof decorations?.getAvatarDecorationURL === "function")
      cleanup(v.patcher.instead("getAvatarDecorationURL", decorations, function(args, original) {
        const opts = args[0];
        const custom = getProfileDataFor(opts?.userId)?.decorationAsset;
        if (typeof custom === "string" && custom)
          return getDecorationUrl(custom, custom.startsWith("a_"));
        const asset = opts?.avatarDecoration?.asset;
        if (typeof asset === "string" && (OUR_DECORATIONS.has(asset) || SHOP_SKU.test(asset)))
          return getDecorationUrl(asset);
        return original.apply(this, args);
      }));
    const snowflakes = props("extractTimestamp");
    if (typeof snowflakes?.extractTimestamp === "function")
      cleanup(v.patcher.instead("extractTimestamp", snowflakes, function(args, original) {
        const id = myId();
        const createdAt = args[0] === id ? getProfileDataFor(id)?.createdAt : void 0;
        return createdAt ? new Date(createdAt + DATE_SUFFIX).getTime() : original.apply(this, args);
      }));
    const accounts2 = store("MultiAccountStore");
    for (const key of ["getUsers", "getValidUsers"]) {
      if (typeof accounts2?.[key] !== "function")
        continue;
      let lastRaw, lastPatched, lastV = -1;
      cleanup(v.patcher.after(key, accounts2, (_args, list) => {
        if (!Array.isArray(list))
          return list;
        if (list === lastRaw && lastV === dataVersion() && lastPatched)
          return lastPatched;
        lastRaw = list;
        lastV = dataVersion();
        lastPatched = list.map((u) => u?.id && getProfileDataFor(u.id) ? fakeUser(u, true) : u);
        return lastPatched;
      }));
    }
    const refreshBadges = () => optional("Badges", () => {
      const id = myId();
      const pd = getProfileDataFor(id);
      setManagedBadges(pd ? buildBadges(pd) : []);
    });
    optional("Badges", () => {
      cleanup(startBadgeManagement({ currentUser: myId, saveLayout: (layout2) => {
        const id = myId();
        if (id)
          saveLayout2(id, layout2);
      } }));
      setBadgeLayout(layoutOf(myId()));
      refreshBadges();
      cleanup(extendProfileBadges("custom-profile", (userId, badges) => {
        const pd = getProfileDataFor(userId);
        if (!pd || !hasCustomBadgesConfigured(pd))
          return badges;
        const isMe = userId === myId();
        const ours = buildBadges(pd).map((b) => linkedBadge(isMe ? profileBadgeId(b.key) : `${profileBadgeId(b.key)}_${userId}`, b.label, b.icon));
        const others = badges.filter((b) => isPluginBadge(b) && !String(b.id).startsWith(PROFILE_ID_PREFIX));
        return [...isMe ? applyLayout(ours) : ours, ...others];
      }));
      cleanup(patchProfileBadges());
    });
    optional("Connections", () => {
      cleanup(installConnectionLinkPatch());
      const connectedAccountsStore = store("ConnectedAccountsStore");
      if (typeof connectedAccountsStore?.getAccounts === "function") {
        let lastReal2 = null, lastPd = null, lastVersion2 = -1, lastBuilt = null;
        cleanup(v.patcher.after("getAccounts", connectedAccountsStore, (_args, real) => {
          const id = myId();
          const pd = getProfileDataFor(id);
          if (!pd)
            return real;
          if (real === lastReal2 && pd === lastPd && lastVersion2 === dataVersion() && lastBuilt)
            return lastBuilt;
          const built = buildConnectedAccounts(pd, real);
          lastReal2 = real;
          lastPd = pd;
          lastVersion2 = dataVersion();
          lastBuilt = built ?? real;
          return lastBuilt;
        }));
      }
    });
    optional("Clan tag", () => {
      cleanup(startTagPatches());
    });
    const redraw = () => {
      fakeCache.clear();
      lastFake = void 0;
      emitStores(["UserStore", "UserProfileStore", "MultiAccountStore"]);
      refreshBadges();
      onChange3();
    };
    cleanup(subscribeConnection(() => {
      syncFromSaved();
      setBadgeLayout(layoutOf(myId()));
      redraw();
    }));
    setChangeHandler(() => {
      syncFromSaved();
      redraw();
    });
    cleanup(() => setChangeHandler(() => {
    }));
    syncFromSaved();
    redraw();
    return () => {
      for (const off of unpatches2.splice(0)) {
        try {
          off();
        } catch {
        }
      }
      fakeCache.clear();
      mergeCache.clear?.();
      emitStores(["UserStore", "UserProfileStore", "MultiAccountStore"]);
    };
  }
  function syncFromSaved() {
    const id = myId();
    setFakeTag(id ? saved.accounts?.[id]?.fakeTag ?? {} : {});
  }
  function subscribeConnection(cb) {
    const listener = () => {
      try {
        cb();
      } catch (e) {
        console.error("[CustomProfile] connection listener failed", e);
      }
    };
    dispatcher().subscribe("CONNECTION_OPEN", listener);
    return () => dispatcher().unsubscribe("CONNECTION_OPEN", listener);
  }
  function startTagPatches() {
    const users = store("UserStore");
    const offs = [];
    if (typeof users?.getCurrentUser === "function") {
      let lastSource = null, lastKey = "", lastWrapped = null;
      offs.push(v.patcher.after("getCurrentUser", users, (_args, user) => {
        if (!user)
          return user;
        const tag = getFakeTag();
        const guildId = (tag.guildId ?? "").trim();
        const fake = tag.tag?.trim() ? {
          tag: tag.tag.trim().slice(0, 5).toUpperCase(),
          badge: tag.badge?.trim() || null,
          identityEnabled: true,
          identityGuildId: /^\d{5,25}$/.test(guildId) ? guildId : "0",
          id: /^\d{5,25}$/.test(guildId) ? guildId : "0"
        } : null;
        if (!fake)
          return user;
        const key = `${fake.tag}\0${fake.badge ?? ""}\0${fake.identityGuildId}`;
        if (user === lastSource && key === lastKey && lastWrapped)
          return lastWrapped;
        const wrapped = Object.create(Object.getPrototypeOf(user));
        for (const key2 of Object.getOwnPropertyNames(user)) {
          const desc = Object.getOwnPropertyDescriptor(user, key2);
          if (desc)
            Object.defineProperty(wrapped, key2, desc);
        }
        if (user.__cp_origUser)
          wrapped.__cp_origUser = user.__cp_origUser;
        wrapped.primaryGuild = fake;
        lastSource = user;
        lastKey = key;
        lastWrapped = wrapped;
        return wrapped;
      }));
    }
    return () => offs.forEach((off) => {
      try {
        off();
      } catch {
      }
    });
  }

  // src/index.ts
  init_serverEngine();
  init_fakeDMEngine();
  init_friendEngine();
  init_tagEngine();
  init_store();
  init_v();
  init_uiKit();

  // src/sharing.ts
  init_v();

  // src/sharingFormat.ts
  var PREFIX = "ecp1 ";
  var MAX_CONTENT = 2e3;
  var DISCORD_CDN = /^https:\/\/(?:cdn\.discordapp\.com|media\.discordapp\.net)\/[^\s"'<>]+$/;
  var TOKEN = /^[\w.-]{1,80}$/;
  var SNOWFLAKE2 = /^\d{1,25}$/;
  var ASSET_PATH = /^(?!.*\.\.)[\w\-./]{1,160}$/;
  var DATE = /^\d{4}-\d{2}-\d{2}$/;
  var UNSAFE_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
  var DECORATION = /^[A-Za-z0-9_-]{1,80}$/;
  var PALETTE = /^[a-z][a-z_]{0,23}$/;
  var MAX_PICTURE_LINK = 1024;
  var HIDDEN = /[\u0000-\u001f\u007f\u200b-\u200f\u2060\u202a-\u202e\u2066-\u2069\ufeff]/g;
  var HIDDEN_IN_BIO = /[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u2060\u202a-\u202e\u2066-\u2069\ufeff]/g;
  var isObjectsOwnName = (key) => key in {} || UNSAFE_KEYS.has(key);
  var PRIVATE_KEYS = ["email", "phone", "createdAt", "copiedUserId"];
  var SHARED_KEYS = [
    "username",
    "globalName",
    "bio",
    "pronouns",
    "oldName",
    "avatar",
    "banner",
    "accentColor",
    "accentColor2",
    "badgeFlags",
    "nitroLevel",
    "nitroSince",
    "boostMonths",
    "nitro",
    "decorationAsset",
    "profileEffectId",
    "profileFrameId",
    "customBadgeIds",
    "tieredBadges",
    "nameplate",
    "displayNameStyles"
  ];
  var text = (value, max) => typeof value === "string" && value.length <= max ? value : void 0;
  var shown = (value, max, hidden = HIDDEN) => text(value, max)?.replace(hidden, "") || void 0;
  var int = (value, min, max) => Number.isInteger(value) && value >= min && value <= max ? value : void 0;
  var matching = (value, pattern) => typeof value === "string" && pattern.test(value) ? value : void 0;
  var isRecord = (value) => !!value && typeof value === "object" && !Array.isArray(value);
  function sanitizeShared(raw) {
    if (!isRecord(raw))
      return null;
    const r = raw;
    const out = {};
    const set = (key, value) => {
      if (value !== void 0)
        out[key] = value;
    };
    set("username", shown(r.username, 32));
    set("globalName", shown(r.globalName, 32));
    set("bio", shown(r.bio, 400, HIDDEN_IN_BIO));
    set("pronouns", shown(r.pronouns, 40));
    set("oldName", shown(r.oldName, 32));
    set("avatar", matching(text(r.avatar, MAX_PICTURE_LINK), DISCORD_CDN));
    set("banner", matching(text(r.banner, MAX_PICTURE_LINK), DISCORD_CDN));
    set("accentColor", int(r.accentColor, 0, 16777215));
    set("accentColor2", int(r.accentColor2, 0, 16777215));
    set("badgeFlags", int(r.badgeFlags, 0, 2 ** 31 - 1));
    set("nitroLevel", int(r.nitroLevel, 0, 20));
    set("nitroSince", matching(r.nitroSince, DATE));
    set("boostMonths", int(r.boostMonths, 0, 30));
    if (typeof r.nitro === "boolean")
      out.nitro = r.nitro;
    const decoration = matching(r.decorationAsset, DECORATION);
    if (decoration && !isObjectsOwnName(decoration))
      out.decorationAsset = decoration;
    set("profileEffectId", matching(r.profileEffectId, SNOWFLAKE2));
    set("profileFrameId", matching(r.profileFrameId, SNOWFLAKE2));
    if (Array.isArray(r.customBadgeIds) && r.customBadgeIds.length <= 40) {
      const ids = [...new Set(r.customBadgeIds.filter((id) => matching(id, TOKEN) && !isObjectsOwnName(id)))];
      if (ids.length)
        out.customBadgeIds = ids;
    }
    if (isRecord(r.tieredBadges)) {
      const tiers = {};
      for (const [key, tier] of Object.entries(r.tieredBadges).slice(0, 20)) {
        if (matching(key, TOKEN) && !isObjectsOwnName(key) && int(tier, 0, 20) !== void 0)
          tiers[key] = tier;
      }
      if (Object.keys(tiers).length)
        out.tieredBadges = tiers;
    }
    const plate = r.nameplate;
    if (isRecord(plate)) {
      const skuId = matching(plate.skuId, SNOWFLAKE2), asset = matching(plate.asset, ASSET_PATH);
      if (skuId && asset) {
        out.nameplate = { skuId, asset };
        const label = shown(plate.label, 80), palette = matching(plate.palette, PALETTE);
        if (label)
          out.nameplate.label = label;
        if (palette && !isObjectsOwnName(palette))
          out.nameplate.palette = palette;
      }
    }
    const styles = r.displayNameStyles;
    if (isRecord(styles) && Array.isArray(styles.colors) && styles.colors.length <= 4) {
      const fontId = int(styles.fontId, 0, 1e6), effectId = int(styles.effectId, 0, 1e6);
      const colors = styles.colors.filter((color) => int(color, 0, 16777215) !== void 0);
      if (fontId !== void 0 && effectId !== void 0 && colors.length)
        out.displayNameStyles = { fontId, effectId, colors };
    }
    return Object.keys(out).length ? out : null;
  }
  function readProfileMessage(content, attachments = []) {
    if (typeof content !== "string" || !content.startsWith(PREFIX))
      return null;
    let raw;
    try {
      raw = JSON.parse(content.slice(PREFIX.length));
    } catch {
      return null;
    }
    if (!isRecord(raw))
      return null;
    const files = Array.isArray(attachments) ? attachments : [];
    for (const key of ["avatar", "banner"]) {
      const ref = raw[key];
      if (typeof ref === "string" && ref.startsWith("att:"))
        raw[key] = files.find((file) => file?.filename === ref.slice(4))?.url;
    }
    return sanitizeShared(raw) ?? {};
  }
  var EMPTY_PROFILE_MESSAGE = `${PREFIX}{}`;
  var isEmptyProfile = (data) => !data || Object.keys(data).length === 0;
  function pictureOf(url, key) {
    const match = /^data:(image\/(png|jpeg|gif|webp));base64,(.+)$/.exec(url);
    if (!match)
      return null;
    return { key, filename: `${key}.${match[2] === "jpeg" ? "jpg" : match[2]}`, mime: match[1], base64: match[3] };
  }
  function writeProfileMessage(data) {
    const shared = {};
    const checked = sanitizeShared({ ...data, avatar: void 0, banner: void 0 }) ?? {};
    for (const key of Object.keys(data)) {
      if (!SHARED_KEYS.includes(key) || PRIVATE_KEYS.includes(key))
        continue;
      if (key === "avatar" || key === "banner")
        shared[key] = data[key];
      else if (checked[key] !== void 0)
        shared[key] = checked[key];
    }
    const pictures = [];
    for (const key of ["avatar", "banner"]) {
      const value = data[key];
      if (typeof value !== "string" || !value) {
        delete shared[key];
        continue;
      }
      if (value.startsWith("data:")) {
        const picture = pictureOf(value, key);
        if (picture) {
          pictures.push(picture);
          shared[key] = `att:${picture.filename}`;
          continue;
        }
      }
      if (!DISCORD_CDN.test(value) || value.length > MAX_PICTURE_LINK)
        delete shared[key];
    }
    let content = PREFIX + JSON.stringify(shared);
    if (content.length > MAX_CONTENT && typeof shared.bio === "string") {
      shared.bio = shared.bio.slice(0, Math.max(0, shared.bio.length - (content.length - MAX_CONTENT) - 1));
      content = PREFIX + JSON.stringify(shared);
    }
    if (content.length > MAX_CONTENT) {
      delete shared.bio;
      content = PREFIX + JSON.stringify(shared);
    }
    return { content, pictures, fits: content.length <= MAX_CONTENT };
  }
  function withoutPictures(content, keys) {
    if (!keys.length || !content.startsWith(PREFIX))
      return content;
    const shared = JSON.parse(content.slice(PREFIX.length));
    for (const key of keys)
      delete shared[key];
    return PREFIX + JSON.stringify(shared);
  }
  function fingerprint(data) {
    const text_ = data ? `${writeProfileMessage(data).content + (data.avatar?.length ?? 0)}:${data.banner?.length ?? 0}` : "";
    let hash = 2166136261;
    for (let i = 0; i < text_.length; i++)
      hash = Math.imul(hash ^ text_.charCodeAt(i), 16777619);
    return `${(hash >>> 0).toString(36)}.${text_.length}`;
  }
  var newer = (a, b) => a.length !== b.length ? a.length > b.length : a > b;
  var BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var BASE64_INDEX = new Map([...BASE64].map((c, i) => [c, i]));
  function base64ToBytes(b64) {
    const clean = b64.replace(/\s+/g, "");
    if (clean.length % 4 === 1 || !/^[A-Za-z0-9+/]*={0,2}$/.test(clean))
      return null;
    const body = clean.replace(/=+$/, "");
    const out = new Uint8Array(Math.floor(body.length * 3 / 4));
    let buffer = 0, bits = 0, n = 0;
    for (const char of body) {
      buffer = (buffer << 6 | BASE64_INDEX.get(char)) & 16777215;
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        out[n++] = buffer >> bits & 255;
      }
    }
    return n === out.length ? out : out.slice(0, n);
  }
  var isMessageId = (id, now = Date.now()) => typeof id === "string" && /^[1-9]\d{14,19}$/.test(id) && Number(id) / 4194304 + DISCORD_EPOCH <= now + DAY;

  // src/sharing.ts
  var PROFILES_GUILD_ID = "1543323763695820942";
  var PROFILES_CHANNEL_ID = "1575191153672986694";
  var PROFILES_INVITE_CODE = "wishcord";
  var PROFILES_INVITE = `https://discord.gg/${PROFILES_INVITE_CODE}`;
  var FULL_SYNC_EVERY = 12 * 60 * 60 * 1e3;
  var SYNC_EVERY = 10 * 60 * 1e3;
  var PASSIVE_SPREAD = 3e3;
  var PAGE_DELAY = 500;
  var MAX_PAGES = 1e3;
  var UPLOAD_TIMEOUT = 6e4;
  var MESSAGE_FLAGS = 1 << 2 | 1 << 12;
  var MESSAGES_URL = `/channels/${PROFILES_CHANNEL_ID}/messages`;
  var emptyCache = () => ({ channel: PROFILES_CHANNEL_ID, newest: null, fullAt: 0, profiles: {} });
  var cache = emptyCache();
  var onChange2 = () => {
  };
  var logger = console;
  var generation = 0;
  var unsubscribes = [];
  var syncTimer;
  var firstSyncTimer;
  var syncing2;
  var retryTimer;
  var retryAt = 0;
  var pendingTimer;
  var passiveTimer;
  var askedFor = null;
  var getMine = () => null;
  var offer;
  var cacheStore_;
  var publishedStore_;
  var cacheData = () => {
    if (!cacheStore_) {
      try {
        cacheStore_ = v.plugin.storage.sharedProfiles;
      } catch {
      }
      cacheStore_ ?? (cacheStore_ = emptyCache());
    }
    return cacheStore_;
  };
  var publishedData = () => {
    if (!publishedStore_) {
      try {
        publishedStore_ = v.plugin.storage.publishedProfiles;
      } catch {
      }
      publishedStore_ ?? (publishedStore_ = { accounts: {}, offered: [] });
    }
    return publishedStore_;
  };
  function saveCacheNow() {
    try {
      v.plugin.storage.sharedProfiles = cacheData();
    } catch (err) {
      logger.warn("Couldn't keep the shared profiles", err);
    }
  }
  function savePublished() {
    try {
      v.plugin.storage.publishedProfiles = publishedData();
    } catch (err) {
      logger.warn("Couldn't remember the shared profile", err);
    }
  }
  var isInProfilesServer = () => !!store("GuildStore")?.getGuild?.(PROFILES_GUILD_ID);
  var signedInAs = (userId) => store("AuthenticationStore")?.getId?.() === userId;
  var entryOf = (target, userId) => Object.prototype.hasOwnProperty.call(target.profiles, userId) ? target.profiles[userId] : void 0;
  var getSharedProfile = (userId) => {
    const data = userId ? entryOf(cacheData(), userId)?.d : void 0;
    return data && !isEmptyProfile(data) ? data : null;
  };
  var hasSharedProfiles = () => Object.keys(cacheData().profiles).length > 0;
  var sharedProfileIds = () => Object.keys(cacheData().profiles);
  var takenLive = null;
  var droppedLive = null;
  var DAY2 = 24 * 60 * 60 * 1e3;
  function takeMessage(message, target = cacheData()) {
    const author = message?.author?.id;
    const id = message?.id;
    if (typeof author !== "string" || !SNOWFLAKE2.test(author) || !isMessageId(id) || typeof message.content !== "string")
      return false;
    if (target.newest == null || newer(id, target.newest))
      target.newest = id;
    const current2 = entryOf(target, author);
    if (current2 && current2.m !== id && !newer(id, current2.m))
      return false;
    const data = readProfileMessage(message.content, Array.isArray(message.attachments) ? message.attachments : []);
    if (!data) {
      if (current2?.m !== id)
        return false;
      delete target.profiles[author];
      return true;
    }
    if (current2?.m === id && JSON.stringify(current2.d) === JSON.stringify(data))
      return false;
    target.profiles[author] = { m: id, d: data };
    return true;
  }
  function dropMessage(messageId) {
    const target = cacheData();
    for (const [author, entry] of Object.entries(target.profiles)) {
      if (entry.m === messageId) {
        delete target.profiles[author];
        return author;
      }
    }
    return null;
  }
  var sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function fetchPage(query) {
    const params = Object.entries({ limit: "100", ...query }).map(([k, val]) => `${k}=${encodeURIComponent(val)}`).join("&");
    const res = await http().get({ url: `${MESSAGES_URL}?${params}`, retries: 2, oldFormErrors: true });
    return Array.isArray(res?.body) ? res.body : [];
  }
  async function sync() {
    if (!isInProfilesServer())
      return;
    const run = generation;
    const target = cacheData();
    const full = !target.newest || Date.now() - target.fullAt > FULL_SYNC_EVERY || target.channel !== PROFILES_CHANNEL_ID;
    const before = new Map(Object.entries(target.profiles).map(([id, entry]) => [id, entry.m]));
    if (full) {
      const fresh = { ...emptyCache(), fullAt: Date.now() };
      const live = takenLive = /* @__PURE__ */ new Set();
      const dropped = droppedLive = /* @__PURE__ */ new Set();
      try {
        let oldest;
        for (let pages = 0; pages < MAX_PAGES; pages++) {
          const page = await fetchPage(oldest ? { before: oldest } : {});
          if (run !== generation)
            return;
          for (const message of page)
            takeMessage(message, fresh);
          const last = page[page.length - 1]?.id;
          if (page.length < 100 || typeof last !== "string" || last === oldest)
            break;
          oldest = last;
          await sleep(PAGE_DELAY);
        }
        for (const [author, entry] of Object.entries(fresh.profiles)) {
          if (dropped.has(entry.m))
            delete fresh.profiles[author];
        }
        for (const author of live) {
          const liveEntry = entryOf(cacheData(), author), read = entryOf(fresh, author);
          if (liveEntry && (!read || newer(liveEntry.m, read.m)))
            fresh.profiles[author] = liveEntry;
        }
        if (target.newest && (!fresh.newest || newer(target.newest, fresh.newest)))
          fresh.newest = target.newest;
        cacheStore_ = fresh;
      } finally {
        if (takenLive === live)
          takenLive = null;
        if (droppedLive === dropped)
          droppedLive = null;
      }
    } else {
      let after = target.newest;
      for (let pages = 0; pages < MAX_PAGES; pages++) {
        const page = await fetchPage({ after });
        if (run !== generation)
          return;
        for (const message of page)
          takeMessage(message);
        if (page.length < 100)
          break;
        const next = page.reduce((max, message) => typeof message?.id === "string" && SNOWFLAKE2.test(message.id) && newer(message.id, max) ? message.id : max, after);
        if (next === after)
          break;
        after = next;
        await sleep(PAGE_DELAY);
      }
    }
    if (run !== generation)
      return;
    const now = cacheData();
    const changed = [.../* @__PURE__ */ new Set([...before.keys(), ...Object.keys(now.profiles)])].filter((id) => before.get(id) !== now.profiles[id]?.m);
    if (changed.length) {
      onChange2(changed);
      saveCacheNow();
    }
  }
  function syncSoon() {
    if (syncing2)
      return syncing2;
    const current2 = sync().catch((err) => logger.warn("Couldn't read shared profiles", err)).finally(() => {
      if (syncing2 === current2)
        syncing2 = void 0;
    });
    return syncing2 = current2;
  }
  function onMessageCreate({ message, channelId }) {
    if ((channelId ?? message?.channel_id) !== PROFILES_CHANNEL_ID)
      return;
    if (takeMessage(message)) {
      takenLive?.add(message.author.id);
      onChange2([message.author.id]);
      saveCacheNow();
    }
  }
  function onMessageDelete({ id, channelId }) {
    if (channelId !== PROFILES_CHANNEL_ID || typeof id !== "string")
      return;
    droppedLive?.add(id);
    const author = dropMessage(id);
    if (author) {
      onChange2([author]);
      saveCacheNow();
    }
  }
  function onMessageDeleteBulk({ ids, channelId }) {
    if (channelId !== PROFILES_CHANNEL_ID || !Array.isArray(ids))
      return;
    const authors = [];
    for (const id of ids) {
      if (typeof id !== "string")
        continue;
      droppedLive?.add(id);
      const author = dropMessage(id);
      if (author)
        authors.push(author);
    }
    if (authors.length) {
      onChange2(authors);
      saveCacheNow();
    }
  }
  function latestKnown(event) {
    const ids = [];
    try {
      ids.push(store("ReadStateStore")?.lastMessageId?.(PROFILES_CHANNEL_ID));
    } catch {
    }
    for (const channel of Array.isArray(event?.channels) ? event.channels : []) {
      if (channel?.id === PROFILES_CHANNEL_ID)
        ids.push(channel.lastMessageId ?? channel.last_message_id);
    }
    return ids.filter((id) => typeof id === "string" && SNOWFLAKE2.test(id)).reduce((max, id) => !max || newer(id, max) ? id : max, null);
  }
  function onPassiveUpdate(event) {
    const latest = latestKnown(event);
    if (!latest || latest === askedFor || cacheData().newest && !newer(latest, cacheData().newest) || passiveTimer)
      return;
    askedFor = latest;
    passiveTimer = setTimeout(() => {
      passiveTimer = void 0;
      syncSoon();
    }, 300 + Math.random() * PASSIVE_SPREAD);
  }
  var connectedAt = 0;
  function onGuildCreate(event, read) {
    if ((event?.guild?.id ?? event?.guildId) !== PROFILES_GUILD_ID)
      return;
    if (Date.now() - connectedAt < 2e4)
      return;
    sharePendingSoon(3e3);
    if (!read)
      return;
    const run = generation;
    clearTimeout(firstSyncTimer);
    firstSyncTimer = setTimeout(() => {
      if (run === generation)
        syncSoon();
    }, 2e3);
  }
  async function startSharing(changed, options2) {
    stopSharing();
    const run = ++generation;
    onChange2 = changed;
    ({ mine: getMine, offer } = options2);
    if (options2.logger)
      ({ logger } = options2);
    connectedAt = Date.now();
    unsubscribes.push(
      subscribe("CONNECTION_OPEN", () => {
        connectedAt = Date.now();
        sharePendingSoon();
      }),
      subscribe("GUILD_CREATE", (event) => onGuildCreate(event, options2.read))
    );
    sharePendingSoon();
    const loaded = { ...emptyCache(), fullAt: typeof cacheData().fullAt === "number" && cacheData().fullAt > 0 && cacheData().fullAt <= Date.now() ? cacheData().fullAt : 0 };
    for (const [id, entry] of Object.entries(cacheData().profiles)) {
      const data = entry && typeof entry === "object" ? sanitizeShared(entry.d) : null;
      if (data && SNOWFLAKE2.test(id) && isMessageId(entry.m))
        loaded.profiles[id] = { m: entry.m, d: data };
    }
    cacheStore_ = loaded;
    if (hasSharedProfiles())
      onChange2(sharedProfileIds());
    if (!options2.read)
      return;
    unsubscribes.push(
      subscribe("MESSAGE_CREATE", onMessageCreate),
      subscribe("MESSAGE_UPDATE", onMessageCreate),
      subscribe("MESSAGE_DELETE", onMessageDelete),
      subscribe("MESSAGE_DELETE_BULK", onMessageDeleteBulk),
      subscribe("PASSIVE_UPDATE_V2", onPassiveUpdate)
    );
    syncTimer = setInterval(syncSoon, SYNC_EVERY);
    firstSyncTimer = setTimeout(syncSoon, 15e3);
  }
  function stopSharing() {
    generation++;
    for (const unsubscribe of unsubscribes.splice(0)) {
      try {
        unsubscribe();
      } catch {
      }
    }
    clearTimeout(pendingTimer);
    clearInterval(syncTimer);
    clearTimeout(firstSyncTimer);
    clearTimeout(passiveTimer);
    clearTimeout(retryTimer);
    pendingTimer = syncTimer = firstSyncTimer = passiveTimer = retryTimer = void 0;
    syncing2 = void 0;
    takenLive = droppedLive = null;
    askedFor = null;
    retryAt = 0;
    getMine = () => null;
    offer = void 0;
    const ids = sharedProfileIds();
    cacheStore_ = { ...cacheData(), profiles: {} };
    if (ids.length)
      onChange2(ids);
  }
  function put(url, mime, bytes) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", url);
      xhr.setRequestHeader("Content-Type", mime);
      xhr.timeout = UPLOAD_TIMEOUT;
      xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`The upload failed (${xhr.status})`));
      xhr.onerror = () => reject(new Error("The upload failed"));
      xhr.ontimeout = () => reject(new Error("The upload took too long"));
      xhr.send(bytes);
    });
  }
  async function upload(picture) {
    const bytes = base64ToBytes(picture.base64);
    if (!bytes?.length)
      throw new Error(`${picture.filename} isn't a picture`);
    const res = await http().post({
      url: `/channels/${PROFILES_CHANNEL_ID}/attachments`,
      body: { files: [{ id: "0", filename: picture.filename, file_size: bytes.length, is_clip: false }] },
      oldFormErrors: true
    });
    const slot = res?.body?.attachments?.[0];
    if (typeof slot?.upload_url !== "string" || !/^https:\/\/[^\s/]+\//i.test(slot.upload_url) || typeof slot.upload_filename !== "string") {
      throw new Error(`Discord didn't say where to upload ${picture.filename}`);
    }
    await put(slot.upload_url, picture.mime, bytes);
    return { filename: picture.filename, uploaded_filename: slot.upload_filename };
  }
  function sharePendingSoon(delay = 2e4) {
    clearTimeout(pendingTimer);
    const run = generation;
    pendingTimer = setTimeout(() => {
      if (run === generation)
        sharePending().catch((err) => logger.warn("Couldn't share the profile", err));
    }, delay);
  }
  async function sharePending() {
    const run = generation;
    const mine = getMine();
    const ask = offer;
    if (!mine || !isInProfilesServer())
      return;
    const published = publishedData();
    if (run !== generation)
      return;
    if (published.accounts[mine.id] === void 0) {
      if (mine.data && ask && !published.offered.includes(mine.id)) {
        published.offered.push(mine.id);
        savePublished();
        if (run === generation && getMine()?.id === mine.id)
          ask(mine.id);
      }
      return;
    }
    if (published.accounts[mine.id].f !== fingerprint(mine.data))
      await publishProfile(mine.id, mine.data);
    else if (published.accounts[mine.id].o?.length)
      await deleteLeftovers(mine.id);
  }
  async function deleteMessages(myId_, ids) {
    const left = [];
    for (const id of ids) {
      if (!signedInAs(myId_)) {
        left.push(id);
        continue;
      }
      try {
        await http().del({ url: `${MESSAGES_URL}/${id}`, oldFormErrors: true });
      } catch (err) {
        if (err?.status !== 404)
          left.push(id);
      }
    }
    return left;
  }
  async function deleteLeftovers(myId_) {
    const ids = publishedData().accounts[myId_]?.o ?? [];
    const left = new Set(await deleteMessages(myId_, ids));
    const published = publishedData();
    const entry = published.accounts[myId_];
    if (entry?.o) {
      const still = entry.o.filter((id) => !ids.includes(id) || left.has(id));
      if (still.length)
        entry.o = still;
      else
        delete entry.o;
      savePublished();
    }
  }
  async function publishProfile(myId_, data) {
    clearTimeout(retryTimer);
    retryTimer = void 0;
    retryAt = 0;
    if (!SNOWFLAKE2.test(myId_) || !signedInAs(myId_))
      return "failed";
    const published = publishedData();
    if (published.accounts[myId_] === void 0) {
      published.accounts[myId_] = { f: "" };
      savePublished();
    }
    if (!isInProfilesServer())
      return "not-member";
    const run = generation;
    const record = published.accounts[myId_];
    const previous = new Set([entryOf(cacheData(), myId_)?.m, record?.m, ...record?.o ?? []].filter((id) => isMessageId(id)));
    const wasShared = !!record?.f && record.f !== fingerprint(null);
    let posted;
    let withoutSomePictures = false;
    try {
      if (data) {
        const { content, pictures, fits } = writeProfileMessage(data);
        if (!fits)
          return "too-long";
        const attachments = [];
        const failed = [];
        for (const picture of pictures) {
          try {
            attachments.push({ id: String(attachments.length), ...await upload(picture) });
          } catch (err) {
            logger.warn(`Couldn't upload the ${picture.key} to share it`, err);
            failed.push(picture.key);
          }
        }
        withoutSomePictures = failed.length > 0;
        if (!signedInAs(myId_))
          return "failed";
        const res = await http().post({
          url: MESSAGES_URL,
          body: {
            content: withoutPictures(content, failed),
            flags: MESSAGE_FLAGS,
            allowed_mentions: { parse: [] },
            attachments
          },
          oldFormErrors: true
        });
        const message = res?.body;
        if (message?.id) {
          posted = String(message.id);
          takeMessage({ ...message, author: { id: typeof message.author?.id === "string" ? message.author.id : myId_ } });
        }
      } else if (Object.prototype.hasOwnProperty.call(cacheData().profiles, myId_)) {
        delete cacheData().profiles[myId_];
      }
      const left = await deleteMessages(myId_, [...previous].filter((id) => id !== posted));
      if (!data && (previous.size || wasShared) && signedInAs(myId_)) {
        try {
          const res = await http().post({
            url: MESSAGES_URL,
            body: { content: EMPTY_PROFILE_MESSAGE, flags: MESSAGE_FLAGS, allowed_mentions: { parse: [] }, attachments: [] },
            oldFormErrors: true
          });
          const message = res?.body;
          if (message?.id && isMessageId(String(message.id))) {
            posted = String(message.id);
            takeMessage({ ...message, id: posted, author: { id: myId_ } });
          }
        } catch (err) {
          if (left.length)
            throw err;
        }
      }
      if (run === generation) {
        onChange2([myId_]);
        saveCacheNow();
      }
      if (!data && left.length && !posted) {
        logger.warn("Couldn't take the shared profile back yet");
        return "failed";
      }
      published.accounts[myId_] = { f: fingerprint(data), m: posted, ...left.length ? { o: left } : {} };
      savePublished();
      return withoutSomePictures ? "published-without-pictures" : "published";
    } catch (err) {
      const wait = Number(err?.body?.retry_after);
      if (err?.status === 429 && Number.isFinite(wait)) {
        const delay = (Math.max(0, wait) + 2) * 1e3;
        retryAt = Date.now() + delay;
        retryTimer = setTimeout(() => {
          if (run === generation && signedInAs(myId_))
            publishProfile(myId_, data).catch((e) => logger.warn("Couldn't share the profile", e));
        }, delay);
        return "later";
      }
      logger.error("Couldn't share the profile", err);
      return "failed";
    }
  }

  // src/index.ts
  init_store();
  init_v();
  init_Editor();
  init_dialogs();
  var CP_BUILD = "2026-12-08-a";
  function openEditor() {
    const modals = (() => {
      try {
        return v.metro.findByProps("pushLazy");
      } catch {
        return void 0;
      }
    })();
    const nav = (() => {
      try {
        return v.metro.findByProps("Navigator", "getHeaderCloseButton");
      } catch {
        return void 0;
      }
    })();
    const React6 = React();
    if (typeof modals?.push !== "function" || !nav?.Navigator || typeof nav.getHeaderCloseButton !== "function") {
      showToast("Discord's screens weren't found; open the editor from the plugin's settings instead");
      return;
    }
    const close = () => modals.pop();
    modals.push(() => React6.createElement(nav.Navigator, {
      initialRouteName: "CP_PAGE",
      screens: {
        CP_PAGE: {
          title: "Custom Profile",
          headerLeft: nav.getHeaderCloseButton(close),
          render: () => React6.createElement(CustomProfileEditor, { onClose: close })
        }
      }
    }));
  }
  var src_default = (vendetta) => {
    try {
      globalThis.__cpVendetta = vendetta;
      globalThis.__cpDiag = { build: CP_BUILD, started: false, error: "" };
      return customProfile(vendetta);
    } catch (e) {
      const message = e instanceof Error ? `${e.message}` : String(e);
      try {
        vendetta?.ui?.toasts?.showToast?.(`CustomProfile can't start: ${message}`);
      } catch {
      }
      try {
        vendetta?.logger?.error?.("CustomProfile couldn't start", e);
      } catch {
      }
      globalThis.__cpDiag = { build: CP_BUILD, started: false, error: message };
      return {
        settings: () => null,
        onUnload() {
        }
      };
    }
  };
  function customProfile(vendetta) {
    const { patcher, metro: metro3, ui, commands, plugin } = vendetta;
    const logger2 = vendetta.logger ?? console;
    const React6 = React;
    const unloads = [];
    let stopped = false;
    let starting;
    const start = async () => {
      await loadSaved();
      if (stopped)
        return;
      const optional = (what, fn) => {
        try {
          const off = fn();
          if (typeof off === "function")
            unloads.push(off);
        } catch (e) {
          logger2.warn(`${what} couldn't be set up, the rest of the plugin still works`, e);
        }
      };
      optional("Server looks", () => startServerEngine());
      optional("Fake friends", () => startFriendEngine());
      optional("Fake DM", () => scheduleFakeDMRestore(() => {
        const id = myId();
        return !!(id && saved.accounts?.[id]?.fakeDMEnabled);
      }));
      optional("Clan tag", () => startTagEngine());
      optional("Profiles", () => startProfileEngine(() => {
        redrawChat();
      }, logger2));
      let sharedRedraw;
      const changedUsers = /* @__PURE__ */ new Set();
      const onSharedProfilesChanged = (userIds) => {
        for (const id of userIds)
          changedUsers.add(id);
        sharedRedraw ?? (sharedRedraw = setTimeout(() => {
          sharedRedraw = void 0;
          const ids = new Set(changedUsers);
          changedUsers.clear();
          emitStores(["UserStore", "UserProfileStore"]);
          const channelId = store("SelectedChannelStore")?.getChannelId?.();
          const last = channelId ? lastMessages(channelId, 60) : [];
          if (channelId && (!ids.size || last.some((m) => ids.has(m?.author?.id))))
            redrawChat();
        }, 250));
      };
      setSharedProfiles((userId) => getSharedProfile(userId));
      const share = () => optional("Shared profiles", () => {
        startSharing(onSharedProfilesChanged, { read: true, mine: currentSharable, offer: (id) => offerToShare(id), logger: logger2 }).catch((e) => logger2.warn("Shared profiles couldn't be loaded", e));
      });
      share();
      unloads.push(() => {
        setSharedProfiles(() => null);
        stopSharing();
        clearTimeout(sharedRedraw);
        sharedRedraw = void 0;
      });
      optional("Commands", () => {
        const off1 = commands.registerCommand({
          name: "customprofile",
          description: "Open the Custom Profile editor",
          options: [],
          execute(_args, ctx) {
            try {
              openEditor();
            } catch (e) {
              toastError(e);
            }
          }
        });
        if (off1)
          unloads.push(off1);
        const off2 = commands.registerCommand({
          name: "serverlarp",
          description: "Change how this server looks, only for you",
          options: [{
            name: "id",
            type: 3,
            // STRING
            description: "A server ID, to change one you haven't joined",
            required: false
          }],
          execute(args, ctx) {
            try {
              openEditor();
            } catch (e) {
              toastError(e);
            }
          }
        });
        if (off2)
          unloads.push(off2);
        const off3 = commands.registerCommand({
          name: "fakedm",
          description: "Add a fake message to this DM that only you see",
          options: [
            { name: "user", description: "Who it's from", type: 6, required: true },
            // USER
            { name: "message", description: "What it says", type: 3, required: true }
            // STRING
          ],
          execute(args, ctx) {
            const channelId = ctx?.channel?.id;
            const channel = channelId ? store("ChannelStore")?.getChannel?.(channelId) : void 0;
            if (channel?.guild_id) {
              showToast("This only works in DMs and group DMs.");
              return;
            }
            if (!channelId || channel?.type !== 1 && channel?.type !== 3) {
              showToast("This only works in DMs and group DMs.");
              return;
            }
            const userId = args[0]?.value;
            const content = String(args[1]?.value ?? "");
            const user = userId ? store("UserStore")?.getUser?.(userId) : void 0;
            if (!user) {
              showToast("Discord doesn't know that user");
              return;
            }
            Promise.resolve().then(() => (init_fakeDMEngine(), fakeDMEngine_exports)).then(({ injectMessage: injectMessage2 }) => {
              if (stopped)
                return;
              injectMessage2(channelId, user, content, /* @__PURE__ */ new Date());
            }).catch(toastError);
          }
        });
        if (off3)
          unloads.push(off3);
      });
    };
    let redrawQueued = false;
    function redrawChat() {
      if (redrawQueued)
        return;
      redrawQueued = true;
      setTimeout(() => {
        redrawQueued = false;
        const channelId = store("SelectedChannelStore")?.getChannelId?.();
        if (!channelId)
          return;
        for (const message of lastMessages(channelId, 60)) {
          try {
            dispatcher().dispatch({ type: "MESSAGE_UPDATE", message: { id: message.id, channel_id: channelId } });
          } catch {
          }
        }
      }, 100);
    }
    function lastMessages(channelId, count) {
      try {
        const messages = store("MessageStore")?.getMessages?.(channelId);
        const array = messages?.toArray?.() ?? messages?._array ?? [];
        return array.slice(-count);
      } catch {
        return [];
      }
    }
    function offerToShare(myId_) {
      ui.alerts.showConfirmationAlert({
        title: "Share your custom profile?",
        content: "Users of this plugin see each other's custom profiles. Yours is only on this phone so far: share it, and everyone using the plugin who's in the shared server sees it too, without your email, phone and account creation date.",
        confirmText: "Share it",
        cancelText: "Not now",
        onConfirm: () => {
          const mine = currentSharable();
          if (mine?.id === myId_ && mine.data) {
            publishProfile(myId_, mine.data).then((result) => {
              if (result === "published")
                showToast("Profile shared");
              else if (result === "not-member")
                showToast("Join the shared server to share your profile");
              else if (result === "failed")
                showToast("Couldn't share your profile. It's saved, and it's shared the next time you save.");
            }).catch((e) => logger2.warn("Couldn't share the profile", e));
          }
        }
      });
    }
    function SettingsPage() {
      const [, force] = useState(0);
      const [joined, setJoined] = useState(isInProfilesServer());
      useEffect(() => {
        const off = subscribe("GUILD_CREATE", () => setJoined(isInProfilesServer()));
        return off;
      }, []);
      const Editor = (init_Editor(), __toCommonJS(Editor_exports)).CustomProfileEditor;
      const diag = globalThis.__cpDiag;
      return h(
        RN.View,
        { style: { flex: 1 } },
        h(Editor, { onClose: () => force((n) => n + 1) }),
        diag && !diag.started && diag.error ? h(RN.TouchableOpacity, {
          onPress: () => {
            begin();
            force((n) => n + 1);
          },
          style: { margin: 12, padding: 12, borderRadius: 8, backgroundColor: "rgba(218,55,60,0.15)" }
        }, h(
          RN.Text,
          { style: { color: "#da373c", fontSize: 13 } },
          `Build ${CP_BUILD} couldn't finish starting: ${diag.error}. Tap to retry.`
        )) : null,
        !joined ? h(RN.TouchableOpacity, {
          onPress: () => openUrl(PROFILES_INVITE),
          style: { margin: 12, padding: 12, borderRadius: 8, backgroundColor: "rgba(88,101,242,0.15)" }
        }, h(
          RN.Text,
          { style: { color: "#d8dce6", fontSize: 13 } },
          "Join the shared server to see the profiles other users of the plugin made, and to share yours with them. Tap here to open the invite."
        )) : null
      );
    }
    function begin() {
      if (stopped || starting)
        return;
      globalThis.__cpDiag = { build: CP_BUILD, started: false, error: "" };
      starting = start().then(() => {
        if (!stopped)
          globalThis.__cpDiag.started = true;
      }).catch((e) => {
        const message = e instanceof Error ? e.message : String(e);
        logger2.error("CustomProfile couldn't start", e);
        showToast(`CustomProfile can't start: ${message}`);
        globalThis.__cpDiag = { build: CP_BUILD, started: false, error: message };
      }).finally(() => {
        starting = void 0;
      });
    }
    begin();
    return {
      settings: SettingsPage,
      onUnload() {
        stopped = true;
        try {
          stopFakeDMEngine();
        } catch (e) {
          logger2.warn("Fake DM engine stop failed", e);
        }
        for (const off of unloads.splice(0)) {
          try {
            off();
          } catch (e) {
            logger2.warn("An engine stop failed", e);
          }
        }
        unloads.length = 0;
      }
    };
  }
  return __toCommonJS(src_exports);
})();
; try { return ((typeof __cpPlugin === "function") ? __cpPlugin : ((__cpPlugin && __cpPlugin.default) || __cpPlugin))(vendetta); } catch (e) { try { vendetta?.ui?.toasts?.showToast?.("CustomProfile: " + (e && e.message || e)); } catch (_) { } try { console.error("[CustomProfile] start failed", e); } catch (_) { } return { settings: function () { return null; }, onUnload: function () { } }; } })(vendetta);