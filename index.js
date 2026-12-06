"use strict";
(() => {
  // src/index.ts
  var MAX_COUNT = 99999999;
  var SNOWFLAKE = /^\d{17,20}$/;
  var LARP_GUILD_HASH = "a_larpcord";
  var src_default = ({ vendetta, logger }) => {
    const { patcher, metro, ui, commands, storage, plugin } = vendetta;
    const { showToast } = ui.toasts;
    const { React, ReactNative: RN } = metro.common;
    const { createElement: h, useEffect, useState } = React;
    const onSave = { fn: () => {
    } };
    let looks = {};
    let larpVersion = 0;
    const load = async () => {
      var _a;
      await storage.awaitSyncWrapper(plugin.storage);
      looks = (_a = plugin.storage).larps ?? (_a.larps = {});
    };
    const persist = () => {
      plugin.storage.larps = looks;
    };
    const hasLarp = (larp) => !!(larp && (larp.partner || larp.verified || larp.boostLevel != null || larp.boostCount != null || larp.name || larp.iconUrl || larp.bannerUrl || larp.members != null || larp.online != null));
    const cleanLarp = (merged) => ({
      partner: merged.partner || void 0,
      verified: merged.verified || void 0,
      boostLevel: merged.boostLevel,
      boostCount: merged.boostCount,
      name: merged.name,
      iconUrl: merged.iconUrl,
      bannerUrl: merged.bannerUrl,
      members: merged.members,
      online: merged.online
    });
    const larpFor = (id) => typeof id === "string" ? looks[id] : void 0;
    const setLarp = (guildId, change) => {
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
      persist();
      onSave.fn();
      refresh();
      return servers;
    };
    const store = (name) => metro.findByStoreName(name);
    const guildStore = () => store("GuildStore");
    const countStore = () => store("GuildMemberCountStore");
    const profileStore = () => store("GuildProfileStore");
    const inviteStore = () => store("InviteStore");
    const memberListStore = () => store("ChannelMemberStore");
    const http = () => metro.findByProps("getAPIBaseURL", "get");
    const api = async (method, url, body) => {
      const mod = http();
      if (!mod?.[method])
        throw new Error("Discord's HTTP module wasn't found");
      const res = await mod[method]({ url, body, oldFormErrors: true });
      return res?.body ?? res;
    };
    const unwrap = (res) => res?.body ?? res;
    const guildCache = /* @__PURE__ */ new WeakMap();
    const recordCache = /* @__PURE__ */ new WeakMap();
    const listCache = /* @__PURE__ */ new WeakMap();
    const profileCache = /* @__PURE__ */ new WeakMap();
    const bareProfileCache = /* @__PURE__ */ new Map();
    const memberCountsCache = /* @__PURE__ */ new WeakMap();
    const inviteCache = /* @__PURE__ */ new WeakMap();
    const memberListCache = /* @__PURE__ */ new WeakMap();
    const keepValue = (cache, source, make) => {
      const hit = cache.get(source);
      if (hit?.version === larpVersion)
        return hit.value;
      const value = make();
      cache.set(source, { version: larpVersion, value });
      return value;
    };
    const featuresWith = (features, larp) => {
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
    const ORIGINAL = Symbol("larpOriginalGuild");
    const originalGuild = (guild) => guild?.[ORIGINAL] ?? guild;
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
    function displayMemberList(props) {
      try {
        const guildId = props?.guildId;
        const larp = larpFor(guildId);
        if (!larp || larp.members == null && larp.online == null)
          return props;
        const groups = props?.groups;
        if (!Array.isArray(groups))
          return props;
        return keepValue(memberListCache, props, () => {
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
            return props;
          const fix = (item) => item && typeof item === "object" && counts.has(item.id) && typeof item.count === "number" ? { ...item, count: counts.get(item.id) } : item;
          return {
            ...props,
            groups: groups.map(fix),
            rows: Array.isArray(props.rows) ? props.rows.map((row) => row?.type === "GROUP" ? fix(row) : row) : props.rows
          };
        });
      } catch {
        return props;
      }
    }
    const idOf = (arg) => {
      if (typeof arg === "string")
        return arg;
      return arg?.id ?? arg?.guildId ?? arg?.guild_id ?? arg?.guild?.id;
    };
    const iconUrlOf = (id) => typeof id === "string" ? larpFor(id)?.iconUrl : void 0;
    const bannerUrlOf = (id) => typeof id === "string" ? larpFor(id)?.bannerUrl : void 0;
    const remoteGuilds = /* @__PURE__ */ new Map();
    const remoteGuildFetches = /* @__PURE__ */ new Map();
    const acronymOf = (name) => {
      const letters = (name ?? "").split(/\s+/).map((word) => word[0]).filter(Boolean).join("");
      return (letters || name || "?").slice(0, 2);
    };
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
      const joined = guildStore()?.getGuild?.(guildId);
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
          const raw = unwrap(await api("get", `/guilds/${guildId}/preview`));
          const guild = toGuildLike(raw, guildId);
          remoteGuilds.set(guildId, guild);
          return guild;
        } catch {
        }
        try {
          const raw = unwrap(await api("get", `/guilds/${guildId}?with_counts=true`));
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
      setLarp(guildId, {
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
    const isRemoteGuild = (guildId) => remoteGuilds.has(guildId) && !guildStore()?.getGuild?.(guildId);
    function editableGuilds() {
      const joined = Object.values(guildStore()?.getGuilds?.() ?? {}).map(originalGuild);
      const ids = new Set(joined.map((guild) => guild.id));
      const remotes = [...remoteGuilds.values()].filter((guild) => !ids.has(guild.id));
      return [...joined, ...remotes];
    }
    const guildTarget = (url) => {
      if (typeof url !== "string" || url.length > 300)
        return void 0;
      return /\/guilds\/(\d{17,20})\/?(?:\?.*)?$/.exec(url)?.[1];
    };
    function guardGuildBody(body, guildId) {
      const larp = larpFor(guildId);
      if (!body || typeof body !== "object" || !larp)
        return body;
      const real = originalGuild(guildStore()?.getGuild?.(guildId) ?? {});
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
    const unpatches = [];
    const wrap = (store2, method, change) => {
      if (typeof store2?.[method] !== "function")
        return;
      try {
        const off = patcher.instead(method, store2, function(args, original) {
          const value = original.apply(this, args);
          try {
            return change(args, value);
          } catch {
            return value;
          }
        });
        if (off)
          unpatches.push(off);
      } catch (e) {
        logger.warn(`Server Larp: ${method} couldn't be patched`, e);
      }
    };
    const patchUrl = (holder, method, source, getUrl) => {
      if (typeof holder?.[method] !== "function")
        return;
      try {
        const off = patcher.instead(method, holder, function(args, original) {
          const url = getUrl(args[0]);
          if (!url)
            return original.apply(this, args);
          return source ? { uri: url } : url;
        });
        if (off)
          unpatches.push(off);
      } catch (e) {
        logger.warn(`Server Larp: ${method} couldn't be patched`, e);
      }
    };
    function refresh() {
      for (const get of [guildStore, countStore, profileStore, inviteStore, memberListStore]) {
        try {
          get()?.emitChange?.();
        } catch {
        }
      }
      onSave.fn();
    }
    function startEngine() {
      const guilds = guildStore();
      if (typeof guilds?.getGuild !== "function") {
        logger.warn("Server Larp: Discord's server store wasn't found; the plugin is off");
        return;
      }
      wrap(guilds, "getGuild", ([id], guild) => {
        if (guild)
          return displayGuild(originalGuild(guild));
        const remote = typeof id === "string" ? remoteGuilds.get(id) : void 0;
        return remote ? displayGuild(remote) : guild;
      });
      wrap(guilds, "getGuilds", (_args, all) => displayRecord(all));
      wrap(guilds, "getGuildsArray", (_args, all) => displayList(all));
      wrap(countStore(), "getMemberCount", ([id], count) => larpFor(id)?.members ?? count);
      wrap(countStore(), "getOnlineCount", ([id], count) => larpFor(id)?.online ?? count);
      wrap(countStore(), "getMemberCounts", (_args, all) => {
        if (!all || typeof all !== "object" || !Object.keys(looks).length)
          return all;
        const changed = Object.entries(looks).filter(([, larp]) => larp.members != null);
        if (!changed.length)
          return all;
        return keepValue(memberCountsCache, all, () => {
          const copy2 = { ...all };
          for (const [id, larp] of changed)
            copy2[id] = larp.members;
          return copy2;
        });
      });
      wrap(profileStore(), "getProfile", ([id], profile) => displayProfile(profile, id));
      wrap(inviteStore(), "getInvite", (_args, invite) => displayInvite(invite));
      wrap(inviteStore(), "getInvites", (_args, invites) => Array.isArray(invites) ? invites.map(displayInvite) : invites);
      wrap(memberListStore(), "getProps", (_args, props) => displayMemberList(props));
      const images = metro.findByProps("getGuildIconURL");
      for (const holder of /* @__PURE__ */ new Set([images, metro.findByProps("getGuildBannerURL")])) {
        if (!holder)
          continue;
        patchUrl(holder, "getGuildIconURL", false, (arg) => iconUrlOf(idOf(arg)));
        patchUrl(holder, "getGuildIconSource", true, (arg) => iconUrlOf(idOf(arg)));
        patchUrl(holder, "getGuildBannerURL", false, (arg) => bannerUrlOf(idOf(arg)));
        patchUrl(holder, "getGuildBannerSource", true, (arg) => bannerUrlOf(idOf(arg)));
      }
      const mod = http();
      for (const holder of new Set([mod, mod?.HTTP].filter((x) => x && typeof x === "object"))) {
        if (typeof holder.patch !== "function")
          continue;
        try {
          const off = patcher.instead("patch", holder, function(args, original) {
            const [request] = args;
            const id = typeof request === "object" ? guildTarget(request?.url) : void 0;
            if (!id || !larpFor(id) || !request?.body || typeof request.body !== "object")
              return original.apply(this, args);
            return original.apply(this, [{ ...request, body: guardGuildBody(request.body, id) }, ...args.slice(1)]);
          });
          if (off)
            unpatches.push(off);
        } catch (e) {
          logger.warn("Server Larp: Discord's server saves couldn't be watched", e);
        }
      }
      refresh();
    }
    const { Forms } = metro.findByProps("Form", "FormSection") ?? {};
    const LegacyAlert = metro.findByDisplayName("FluxContainer(Alert)");
    const { FormRow, FormSection, FormInput, FormSwitchRow } = Forms ?? {};
    const Text = (props) => h(RN.Text, { style: [{ color: "#fff" }, props.style] }, props.children);
    function inputAlert(title, initialValue, onConfirm) {
      ui.alerts.showInputAlert({
        title,
        initialValue,
        onConfirm
      });
    }
    function confirm(title, content, onConfirm) {
      ui.alerts.showConfirmationAlert({ title, content, onConfirm, confirmColor: "red" });
    }
    const toCount = (text) => {
      const digits = String(text ?? "").slice(0, 40).replace(/[^\d]/g, "");
      return digits ? Math.min(Number(digits), MAX_COUNT) : void 0;
    };
    const onOff = (on) => on ? "On" : "Off";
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
    const encodeLarps = () => {
      try {
        return btoa(unescape(encodeURIComponent(JSON.stringify(looks))));
      } catch {
        return "";
      }
    };
    const decodeLarps = (code) => {
      const json = decodeURIComponent(escape(atob(code.trim())));
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
        throw new Error("Not a server looks code");
      const out = {};
      for (const [id, larp] of Object.entries(parsed)) {
        if (SNOWFLAKE.test(id) && larp && typeof larp === "object")
          out[id] = cleanLarp(larp);
      }
      return out;
    };
    const copy = (text) => metro.common.clipboard.setString(text);
    function exportLooks() {
      const entries = Object.keys(looks);
      if (!entries.length)
        return showToast("No server looks to export yet.");
      const code = encodeLarps();
      copy(code);
      showToast(`Copied ${entries.length} server look${entries.length === 1 ? "" : "s"} to the clipboard.`);
    }
    function importLooks() {
      inputAlert("Import server looks", "", (value) => {
        if (!value.trim())
          throw new Error("Paste a code first");
        const imported = decodeLarps(value);
        const ids = Object.keys(imported);
        looks = { ...looks, ...imported };
        larpVersion++;
        persist();
        onSave.fn();
        refresh();
        showToast(`Imported ${ids.length} server look${ids.length === 1 ? "" : "s"}.`);
      });
    }
    function askCount(guildId, kind, current) {
      inputAlert(kind === "members" ? "Members" : "Online", current?.toString() ?? "", (value) => {
        setLarp(guildId, { [kind]: toCount(value) });
      });
    }
    function openLook(guild) {
      const { id } = guild;
      const look = looks[id] ?? {};
      const rows = [
        { label: "Verified", subLabel: onOff(look.verified), onPress: () => setLarp(id, { verified: !look.verified }) },
        { label: "Partnered", subLabel: onOff(look.partner), onPress: () => setLarp(id, { partner: !look.partner }) },
        {
          label: "Boost level",
          subLabel: look.boostLevel == null ? "The real level" : `${look.boostLevel}`,
          onPress: () => {
            const next = look.boostLevel == null ? 0 : look.boostLevel >= 3 ? void 0 : look.boostLevel + 1;
            setLarp(id, { boostLevel: next });
          }
        },
        {
          label: "Boost count",
          subLabel: look.boostCount != null ? look.boostCount.toLocaleString() : "The real count",
          onPress: () => inputAlert("Boost count", look.boostCount?.toString() ?? "", (value) => setLarp(id, { boostCount: toCount(value) }))
        },
        {
          label: "Members",
          subLabel: look.members != null ? look.members.toLocaleString() : "The real count",
          onPress: () => askCount(id, "members", look.members)
        },
        {
          label: "Online",
          subLabel: look.online != null ? look.online.toLocaleString() : "The real count",
          onPress: () => askCount(id, "online", look.online)
        },
        {
          label: "Server name",
          subLabel: look.name || "The real one",
          onPress: () => inputAlert("Server name", look.name ?? "", (value) => setLarp(id, { name: value.trim() || void 0 }))
        },
        {
          label: "Icon URL",
          subLabel: look.iconUrl || "Discord's own icon",
          onPress: () => inputAlert("Icon URL", look.iconUrl ?? "", (value) => setLarp(id, { iconUrl: value.trim() || void 0 }))
        },
        {
          label: "Banner URL",
          subLabel: look.bannerUrl || "Discord's own banner",
          onPress: () => inputAlert("Banner URL", look.bannerUrl ?? "", (value) => setLarp(id, { bannerUrl: value.trim() || void 0 }))
        }
      ];
      if (look && hasLarp(look)) {
        rows.push({
          label: "Show it as it is",
          subLabel: "",
          onPress: () => setLarp(id, {
            partner: void 0,
            verified: void 0,
            boostLevel: void 0,
            boostCount: void 0,
            name: void 0,
            iconUrl: void 0,
            bannerUrl: void 0,
            members: void 0,
            online: void 0
          })
        });
      }
      if (isRemoteGuild(id)) {
        rows.push({ label: "Stop showing this server", subLabel: "", onPress: () => forgetRemoteGuild(id) });
      }
      const title = look.name || guild.name || id;
      ui.alerts.showCustomAlert(function LookSheet() {
        return h(
          RN.ScrollView,
          { style: { maxHeight: 420 } },
          h(RN.Text, { style: { fontSize: 16, fontWeight: "600", padding: 16, color: "#fff" } }, title),
          rows.map((row, i) => h(
            RN.TouchableOpacity,
            {
              key: i,
              onPress: () => {
                ui.alerts.closeAlert?.();
                setTimeout(row.onPress, 300);
              },
              style: { paddingVertical: 12, paddingHorizontal: 16, borderTopWidth: RN.StyleSheet.hairlineWidth, borderTopColor: "rgba(255,255,255,0.15)" }
            },
            h(RN.Text, { style: { fontSize: 15, color: "#fff" } }, row.label),
            row.subLabel ? h(RN.Text, { style: { fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 2 } }, row.subLabel) : null
          ))
        );
      }, {});
    }
    function ServersPage() {
      const [, force] = useState(0);
      useEffect(() => {
        onSave.fn = () => force((n) => n + 1);
        return () => {
          onSave.fn = () => {
          };
        };
      }, []);
      const entries = Object.entries(looks).filter(([id]) => SNOWFLAKE.test(id));
      return h(
        RN.View,
        { style: { flex: 1 } },
        h(
          FormSection,
          { title: "Server looks", key: "section" },
          entries.length ? entries.map(([id, look]) => h(FormRow, {
            key: id,
            label: look.name || guildStore()?.getGuild?.(id)?.name || id,
            subLabel: describe(look),
            leading: h(RN.Text, null, "🌐"),
            onPress: () => {
              resolveGuild(id).then((guild) => guild && openLook(guild)).catch((e) => showToast(String(e?.message ?? e)));
            }
          })) : h(RN.Text, { style: { padding: 16, opacity: 0.6 } }, "Use /serverlarp in a server, or /serverlarp <id>. Only you see it.")
        ),
        h(
          RN.View,
          { style: { flexDirection: "row", gap: 8, padding: 12 } },
          h(RN.TouchableOpacity, {
            key: "export",
            onPress: exportLooks,
            style: { flex: 1, backgroundColor: "#5865f2", borderRadius: 8, padding: 12, alignItems: "center" }
          }, h(RN.Text, { style: { color: "#fff", fontWeight: "600" } }, "Export")),
          h(RN.TouchableOpacity, {
            key: "import",
            onPress: importLooks,
            style: { flex: 1, backgroundColor: "#4e5058", borderRadius: 8, padding: 12, alignItems: "center" }
          }, h(RN.Text, { style: { color: "#fff", fontWeight: "600" } }, "Import"))
        )
      );
    }
    const unregisters = [];
    const register = (command) => {
      try {
        const off = commands.registerCommand(command);
        if (off)
          unregisters.push(off);
      } catch (e) {
        logger.warn("Server Larp: a command couldn't be registered", e);
      }
    };
    register({
      name: "serverlarp",
      description: "Change how this server looks, only for you",
      options: [{
        name: "id",
        type: 3,
        // STRING
        description: "A server ID, to change one you haven't joined",
        required: false
      }],
      execute([idOpt], ctx) {
        const raw = idOpt?.value?.trim();
        if (raw) {
          if (!SNOWFLAKE.test(raw))
            return showToast("That doesn't look like a server ID.");
          resolveGuild(raw).then((guild) => {
            if (!guild)
              return showToast("Discord doesn't know a server with that ID.");
            openLook(guild);
          }).catch((e) => showToast(String(e?.message ?? e)));
          return;
        }
        const guildId = ctx.channel?.guild_id ?? ctx.guild?.id;
        if (!guildId || !SNOWFLAKE.test(guildId))
          return showToast("Use it in a server, or give an ID.");
        openLook(originalGuild(guildStore()?.getGuild?.(guildId) ?? { id: guildId }));
        showToast("Only you see these changes.");
      }
    });
    register({
      name: "serverlarps",
      description: "The servers changed here, and export/import codes",
      execute(_args, ctx) {
        ui.alerts.showCustomAlert(function ServerLarpsPage() {
          return h(ServersPage);
        }, {});
      }
    });
    void load().then(() => startEngine());
    return {
      settings: ServersPage,
      onUnload() {
        for (const off of unregisters.splice(0)) {
          try {
            off();
          } catch {
          }
        }
        for (const off of unpatches.splice(0)) {
          try {
            off();
          } catch {
          }
        }
        onSave.fn = () => {
        };
        setTimeout(() => refresh(), 0);
      }
    };
  };
})();
