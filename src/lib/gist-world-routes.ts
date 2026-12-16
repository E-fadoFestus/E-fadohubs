import crypto from 'crypto';
import type { Express, Request, Response } from 'express';
import {
  authedDocCreate,
  authedDocGet,
  authedDocPatch,
  extractBearerToken,
  getServerDb,
  getServerTimestamp,
} from './server-firestore.js';
import {
  checkRateLimit,
  fromMinorUnits,
  toMinorUnits,
  verifyBearerUser,
} from './wallet-security.js';

export type GistContinent = 'Africa' | 'Asia' | 'Europe' | 'Americas' | 'Global';

const VALID_CONTINENTS = new Set<string>(['Africa', 'Asia', 'Europe', 'Americas', 'Global']);
const CONTINENT_LIST: Array<'Africa' | 'Asia' | 'Europe' | 'Americas'> = [
  'Africa',
  'Asia',
  'Europe',
  'Americas',
];
const VALID_REACTIONS = new Set<string>(['Like', 'Love', 'Care', 'Laugh', 'Wow', 'Sad']);

function normalizeContinent(raw?: any, fallbackLoc?: string): GistContinent {
  const val = String(raw || '').trim();
  if (VALID_CONTINENTS.has(val)) return val as GistContinent;
  const loc = `${val} ${String(fallbackLoc || '')}`.toLowerCase();
  if (/africa|nigeria|lagos|abuja|ghana|accra|kenya|nairobi|south africa|cairo|johannesburg|ethiopia/.test(loc)) {
    return 'Africa';
  }
  if (/asia|india|delhi|tokyo|japan|china|beijing|singapore|korea|seoul|dubai|uae|indonesia|malaysia/.test(loc)) {
    return 'Asia';
  }
  if (/europe|uk|london|france|paris|germany|berlin|italy|rome|spain|madrid|netherlands|european/.test(loc)) {
    return 'Europe';
  }
  if (/america|usa|new york|california|canada|toronto|brazil|mexico|texas|chicago|atlanta|us/.test(loc)) {
    return 'Americas';
  }
  return 'Global';
}

function safeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
}

function getTimestampSec(docData: any): number {
  if (!docData) return 0;
  if (typeof docData.createdAt?.seconds === 'number') return docData.createdAt.seconds;
  if (typeof docData.createdAtMs === 'number') return Math.floor(docData.createdAtMs / 1000);
  if (typeof docData.createdAtIso === 'string') {
    const ms = Date.parse(docData.createdAtIso);
    if (!Number.isNaN(ms)) return Math.floor(ms / 1000);
  }
  return 0;
}

function sortByNewest<T extends Record<string, any>>(items: T[]): T[] {
  return [...items].sort((a, b) => getTimestampSec(b) - getTimestampSec(a));
}

async function safeGetCollection(collectionName: string, maxItems = 80): Promise<any[]> {
  try {
    const db = getServerDb();
    const snap = await db.collection(collectionName).limit(maxItems).get();
    return snap.docs.map((d: any) => ({ id: d.id, ...(d.data() || {}) }));
  } catch (err: any) {
    console.warn(`[GistWorld] Read warning on ${collectionName}:`, err?.message || err);
    return [];
  }
}

async function requireAuthedCaller(req: Request, res: Response) {
  const caller = await verifyBearerUser(req);
  const idToken = extractBearerToken(req);
  if (!caller || !idToken) {
    res.status(401).json({ success: false, message: 'Please sign in first to continue.' });
    return null;
  }
  return { caller, idToken };
}

function sanitizeSafeIdParam(raw: any): string {
  const clean = String(raw || '').trim();
  if (!/^[a-zA-Z0-9_-]{2,120}$/.test(clean)) return '';
  return clean;
}

const DEFAULT_CONTINENT_BASE: Record<'Africa' | 'Asia' | 'Europe' | 'Americas', { label: string; baseCount: number; displayBase: string; trendingTag: string }> = {
  Africa: { label: 'Africa', baseCount: 2400000, displayBase: '2.4M gists', trendingTag: '#EFADOCreators' },
  Asia: { label: 'Asia', baseCount: 1800000, displayBase: '1.8M gists', trendingTag: '#GlobalTechAsia' },
  Europe: { label: 'Europe', baseCount: 1200000, displayBase: '1.2M gists', trendingTag: '#DiasporaVoices' },
  Americas: { label: 'Americas', baseCount: 1600000, displayBase: '1.6M gists', trendingTag: '#WorldConnect' },
};

function formatCompactGistCount(base: number, extraCount: number): string {
  if (extraCount <= 0) {
    const m = base / 1_000_000;
    return `${m.toFixed(1)}M gists`;
  }
  const total = base + extraCount * 1000;
  const m = total / 1_000_000;
  return `${m.toFixed(1)}M gists`;
}

function computeTrendingTopics(posts: any[]) {
  const tagMap = new Map<string, { tag: string; count: number; continent: GistContinent }>();
  const seedTags: Array<{ tag: string; count: number; continent: GistContinent }> = [
    { tag: '#LagosCreators', count: 1420, continent: 'Africa' },
    { tag: '#EFADOGistWorld', count: 1180, continent: 'Global' },
    { tag: '#AfroTech2026', count: 960, continent: 'Africa' },
    { tag: '#AsianStartups', count: 840, continent: 'Asia' },
    { tag: '#LondonDiaspora', count: 710, continent: 'Europe' },
    { tag: '#AmericasLive', count: 690, continent: 'Americas' },
  ];
  for (const s of seedTags) tagMap.set(s.tag.toLowerCase(), { ...s });

  for (const p of posts) {
    const content = String(p.content || '');
    const continent = normalizeContinent(p.continent, p.location);
    const matches = content.match(/#[a-zA-Z0-9_]{2,32}/g) || [];
    for (const rawTag of matches) {
      const k = rawTag.toLowerCase();
      const prev = tagMap.get(k);
      tagMap.set(k, {
        tag: prev?.tag || rawTag,
        count: (prev?.count || 0) + 12,
        continent: prev?.continent || continent,
      });
    }
  }

  return Array.from(tagMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);
}

export function registerGistWorldRoutes(app: Express) {
  // --------------------------------------------------------------------------
  // 1. OVERVIEW (Global Hub home counts, continent stories summary, latest post)
  // --------------------------------------------------------------------------
  app.get('/api/gist-world/overview', async (_req: Request, res: Response) => {
    try {
      const [postsRaw, storiesRaw, groupsRaw, channelsRaw, livesRaw, creatorsRaw] = await Promise.all([
        safeGetCollection('social_posts', 60),
        safeGetCollection('nexus_stories', 60),
        safeGetCollection('gist_groups', 60),
        safeGetCollection('channels', 40),
        safeGetCollection('lives', 40),
        safeGetCollection('creator_stats', 50),
      ]);

      const posts = sortByNewest(postsRaw);
      const stories = sortByNewest(storiesRaw);
      const lives = sortByNewest(livesRaw);

      const continentStats = CONTINENT_LIST.map((continent) => {
        const contPosts = posts.filter((p) => normalizeContinent(p.continent, p.location) === continent);
        const contStories = stories.filter((s) => normalizeContinent(s.continent, s.location) === continent);
        const base = DEFAULT_CONTINENT_BASE[continent];
        return {
          continent,
          storyCount: contStories.length,
          postCount: contPosts.length,
          gistsLabel: formatCompactGistCount(base.baseCount, contPosts.length + contStories.length),
          trendingTag: base.trendingTag,
        };
      });

      const liveNow = lives.filter((l) => String(l.status || '').toUpperCase() === 'LIVE');
      const eventsCount = posts.filter((p) => Boolean(p.event)).length;
      const pollsCount = posts.filter((p) => Boolean(p.poll)).length;

      return res.json({
        success: true,
        continentStats,
        counts: {
          posts: posts.length,
          stories: stories.length,
          groups: groupsRaw.length,
          channels: channelsRaw.length,
          liveNow: liveNow.length,
          totalLives: lives.length,
          events: eventsCount,
          polls: pollsCount,
          creators: Math.max(creatorsRaw.length, new Set(posts.map((p) => p.authorId || p.userId).filter(Boolean)).size),
        },
        latestPost: posts[0] || null,
        activeStreams: liveNow.slice(0, 6),
        trendingTopics: computeTrendingTopics(posts).slice(0, 6),
      });
    } catch (err: any) {
      console.error('[GistWorld overview]', err?.message || err);
      return res.status(500).json({ success: false, message: 'Could not load Gist World overview.' });
    }
  });

  // --------------------------------------------------------------------------
  // 2. GLOBAL FEED + POST INTERACTIONS (Create, React, Comment, Share)
  // --------------------------------------------------------------------------
  app.get('/api/gist-world/feed', async (req: Request, res: Response) => {
    try {
      const continentFilter = String(req.query.continent || '').trim();
      const categoryFilter = String(req.query.category || '').trim().toUpperCase();
      const kindFilter = String(req.query.kind || 'all').trim().toLowerCase();
      const search = String(req.query.search || '').trim().toLowerCase();
      const maxLimit = Math.min(80, Math.max(5, Number(req.query.limit || 40)));

      let posts = sortByNewest(await safeGetCollection('social_posts', 100));

      if (continentFilter && continentFilter !== 'All' && VALID_CONTINENTS.has(continentFilter)) {
        posts = posts.filter((p) => normalizeContinent(p.continent, p.location) === continentFilter);
      }
      if (categoryFilter && categoryFilter !== 'ALL') {
        posts = posts.filter((p) => String(p.category || 'GENERAL').toUpperCase() === categoryFilter);
      }
      if (kindFilter === 'poll') {
        posts = posts.filter((p) => Boolean(p.poll));
      } else if (kindFilter === 'event') {
        posts = posts.filter((p) => Boolean(p.event));
      } else if (kindFilter === 'market') {
        posts = posts.filter((p) => Boolean(p.marketplaceItem) || String(p.category || '').toUpperCase() === 'MARKETPLACE');
      } else if (kindFilter === 'watch') {
        posts = posts.filter(
          (p) =>
            (Array.isArray(p.media) && p.media.some((m: any) => m.type === 'video' || m.type === 'audio')) ||
            String(p.category || '').toUpperCase() === 'LIVE_REPLAY'
        );
      }
      if (search) {
        posts = posts.filter(
          (p) =>
            String(p.content || '').toLowerCase().includes(search) ||
            String(p.authorName || p.ownerName || '').toLowerCase().includes(search) ||
            String(p.location || '').toLowerCase().includes(search) ||
            String(p.category || '').toLowerCase().includes(search)
        );
      }

      return res.json({
        success: true,
        items: posts.slice(0, maxLimit),
        total: posts.length,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Could not load Global Feed.' });
    }
  });

  app.post('/api/gist-world/feed/post', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;

      const rl = checkRateLimit(`gw:post:${caller.uid}`, 20, 60_000);
      if (!rl.allowed) {
        return res.status(429).json({ success: false, message: `Too many posts. Try again in ${rl.retryAfterSec}s.` });
      }

      const body = req.body || {};
      const content = String(body.content || '').trim();
      const media = Array.isArray(body.media) ? body.media.slice(0, 6) : [];
      const poll = body.poll && typeof body.poll === 'object' ? body.poll : undefined;
      const event = body.event && typeof body.event === 'object' ? body.event : undefined;
      const marketplaceItem = body.marketplaceItem && typeof body.marketplaceItem === 'object' ? body.marketplaceItem : undefined;

      if (content.length < 2 && media.length === 0 && !poll && !event && !marketplaceItem) {
        return res.status(400).json({ success: false, message: 'Please write a gist, add media, or attach a poll/event.' });
      }
      if (content.length > 5000) {
        return res.status(400).json({ success: false, message: 'Post text cannot exceed 5,000 characters.' });
      }

      const location = String(body.location || '').trim().slice(0, 120);
      const continent = normalizeContinent(body.continent, location);
      const authorName = String(body.authorName || caller.name || caller.email.split('@')[0] || 'EFADO Member').slice(0, 80);
      const handle = `@${authorName.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 20) || 'efadomember'}`;
      const postId = safeId('post');
      const nowIso = new Date().toISOString();

      const docData: Record<string, any> = {
        id: postId,
        userId: caller.uid,
        authorId: caller.uid,
        ownerName: authorName,
        authorName,
        authorHandle: handle,
        authorPhoto: String(body.authorPhoto || '').slice(0, 500),
        verified: true,
        hub: 'NEXUS',
        continent,
        category: String(body.category || (marketplaceItem ? 'MARKETPLACE' : 'GENERAL')).slice(0, 40),
        feeling: String(body.feeling || '').slice(0, 60),
        location,
        taggedFriends: Array.isArray(body.taggedFriends) ? body.taggedFriends.slice(0, 15).map((x: any) => String(x).slice(0, 60)) : [],
        content: content || (event ? `Event: ${String(event.title || '').slice(0, 120)}` : poll ? String(poll.question || 'Poll') : 'Shared update'),
        media,
        likes: [],
        reactions: {},
        savedBy: [],
        shares: 0,
        comments: [],
        status: 'active',
        createdAtMs: Date.now(),
        createdAtIso: nowIso,
        createdAt: getServerTimestamp(),
      };
      if (body.groupId) docData.groupId = String(body.groupId).slice(0, 100);
      if (poll) docData.poll = poll;
      if (event) docData.event = event;
      if (marketplaceItem) docData.marketplaceItem = marketplaceItem;

      await authedDocCreate(`social_posts/${postId}`, docData, idToken);

      // Update creator_stats non-blocking
      try {
        const statSnap = await authedDocGet(`creator_stats/${caller.uid}`, idToken);
        const prev = statSnap.exists ? statSnap.data() : {};
        await authedDocPatch(
          `creator_stats/${caller.uid}`,
          {
            userId: caller.uid,
            name: authorName,
            handle,
            continent,
            postsCount: Number(prev.postsCount || 0) + 1,
            points: Number(prev.points || 0) + 15,
            updatedAtIso: nowIso,
          },
          idToken
        );
      } catch {
        // Non-fatal creator telemetry update
      }

      return res.json({ success: true, id: postId, post: docData });
    } catch (err: any) {
      console.error('[GistWorld create post]', err?.message || err);
      return res.status(500).json({ success: false, message: err?.message || 'Could not publish post.' });
    }
  });

  app.post('/api/gist-world/feed/:postId/react', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;
      const postId = sanitizeSafeIdParam(req.params.postId);
      if (!postId) return res.status(400).json({ success: false, message: 'Invalid post ID.' });

      const reaction = String(req.body?.reaction || 'Like').trim();
      if (!VALID_REACTIONS.has(reaction)) {
        return res.status(400).json({ success: false, message: 'Unsupported reaction.' });
      }

      const snap = await authedDocGet(`social_posts/${postId}`, idToken);
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Post not found.' });

      const currentReactions = (snap.data().reactions || {}) as Record<string, string[]>;
      const next: Record<string, string[]> = {};
      for (const [k, uids] of Object.entries(currentReactions)) {
        next[k] = (Array.isArray(uids) ? uids : []).filter((u) => u !== caller.uid);
      }
      const alreadySame = Array.isArray(currentReactions[reaction]) && currentReactions[reaction].includes(caller.uid);
      if (!alreadySame) {
        next[reaction] = [...(next[reaction] || []), caller.uid];
      }

      await authedDocPatch(`social_posts/${postId}`, { reactions: next }, idToken, snap.updateTime);
      return res.json({ success: true, reactions: next, reacted: !alreadySame });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Reaction failed.' });
    }
  });

  app.post('/api/gist-world/feed/:postId/comment', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;
      const postId = sanitizeSafeIdParam(req.params.postId);
      if (!postId) return res.status(400).json({ success: false, message: 'Invalid post ID.' });

      const text = String(req.body?.text || '').trim();
      if (text.length < 1 || text.length > 1000) {
        return res.status(400).json({ success: false, message: 'Comment must be 1 to 1,000 characters.' });
      }

      const snap = await authedDocGet(`social_posts/${postId}`, idToken);
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Post not found.' });

      const postData = snap.data();
      const comments = Array.isArray(postData.comments) ? [...postData.comments] : [];
      const commentObj = {
        id: safeId('c'),
        parentCommentId: req.body?.parentCommentId ? String(req.body.parentCommentId).slice(0, 80) : null,
        userId: caller.uid,
        authorId: caller.uid,
        authorName: String(req.body?.authorName || caller.name || caller.email.split('@')[0] || 'EFADO Member').slice(0, 80),
        text,
        createdAtIso: new Date().toISOString(),
      };
      comments.push(commentObj);

      await authedDocPatch(`social_posts/${postId}`, { comments }, idToken);

      const postOwnerId = String(postData.authorId || postData.userId || '');
      if (postOwnerId && postOwnerId !== caller.uid) {
        const notifId = safeId('notif');
        await authedDocCreate(
          `efado_notifications/${notifId}`,
          {
            id: notifId,
            userId: postOwnerId,
            fromUid: caller.uid,
            fromName: commentObj.authorName,
            type: 'COMMENT',
            postId,
            title: 'New Comment on Your Gist',
            body: `${commentObj.authorName} commented: "${text.slice(0, 80)}"`,
            isRead: false,
            createdAtIso: commentObj.createdAtIso,
          },
          idToken
        ).catch(() => {});
      }

      return res.json({ success: true, comment: commentObj, totalComments: comments.length });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Comment failed.' });
    }
  });

  app.post('/api/gist-world/feed/:postId/share', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { idToken } = authCtx;
      const postId = sanitizeSafeIdParam(req.params.postId);
      if (!postId) return res.status(400).json({ success: false, message: 'Invalid post ID.' });

      const snap = await authedDocGet(`social_posts/${postId}`, idToken);
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Post not found.' });

      const nextShares = Number(snap.data().shares || 0) + 1;
      await authedDocPatch(`social_posts/${postId}`, { shares: nextShares }, idToken);
      return res.json({ success: true, shares: nextShares });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Share failed.' });
    }
  });

  // --------------------------------------------------------------------------
  // 3. GLOBAL STORIES (Africa, Asia, Europe, Americas)
  // --------------------------------------------------------------------------
  app.get('/api/gist-world/stories', async (req: Request, res: Response) => {
    try {
      const continentFilter = String(req.query.continent || '').trim();
      const storiesRaw = sortByNewest(await safeGetCollection('nexus_stories', 100));
      const now = Date.now();
      const active = storiesRaw.filter((s) => !s.expiresAtMs || Number(s.expiresAtMs) > now - 7 * 24 * 3600 * 1000);

      const items =
        continentFilter && continentFilter !== 'All' && VALID_CONTINENTS.has(continentFilter)
          ? active.filter((s) => normalizeContinent(s.continent, s.location) === continentFilter)
          : active;

      const byContinent: Record<string, any[]> = {
        Africa: [],
        Asia: [],
        Europe: [],
        Americas: [],
        Global: [],
      };
      for (const s of active) {
        const cont = normalizeContinent(s.continent, s.location);
        byContinent[cont].push(s);
      }

      return res.json({ success: true, items, byContinent, total: items.length });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Could not load global stories.' });
    }
  });

  app.post('/api/gist-world/stories', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;

      const rl = checkRateLimit(`gw:story:${caller.uid}`, 15, 60_000);
      if (!rl.allowed) {
        return res.status(429).json({ success: false, message: `Slow down. Try again in ${rl.retryAfterSec}s.` });
      }

      const caption = String(req.body?.caption || '').trim();
      const mediaUrl = String(req.body?.mediaUrl || '').trim();
      if (!caption && !mediaUrl) {
        return res.status(400).json({ success: false, message: 'Please add a story caption or photo.' });
      }

      const location = String(req.body?.location || '').trim().slice(0, 100);
      const continent = normalizeContinent(req.body?.continent, location);
      const storyId = safeId('story');
      const ownerName = String(req.body?.ownerName || caller.name || caller.email.split('@')[0] || 'EFADO Member').slice(0, 80);
      const nowIso = new Date().toISOString();

      const payload = {
        id: storyId,
        userId: caller.uid,
        authorId: caller.uid,
        ownerName,
        authorName: ownerName,
        authorPhoto: String(req.body?.authorPhoto || '').slice(0, 500),
        caption: caption.slice(0, 500),
        mediaUrl,
        continent,
        location,
        kind: req.body?.kind === 'highlight' ? 'highlight' : 'story',
        bgTone: String(req.body?.bgTone || 'bg-purple-100').slice(0, 40),
        views: 1,
        viewers: [caller.uid],
        status: 'active',
        createdAtMs: Date.now(),
        expiresAtMs: Date.now() + 24 * 60 * 60 * 1000,
        createdAtIso: nowIso,
        createdAt: getServerTimestamp(),
      };

      await authedDocCreate(`nexus_stories/${storyId}`, payload, idToken);
      return res.json({ success: true, id: storyId, story: payload });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not publish story.' });
    }
  });

  app.post('/api/gist-world/stories/:storyId/view', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;
      const storyId = sanitizeSafeIdParam(req.params.storyId);
      if (!storyId) return res.status(400).json({ success: false, message: 'Invalid story ID.' });

      const snap = await authedDocGet(`nexus_stories/${storyId}`, idToken);
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Story not found.' });

      const data = snap.data();
      const viewers = Array.isArray(data.viewers) ? [...data.viewers] : [];
      let views = Number(data.views || viewers.length || 0);
      if (!viewers.includes(caller.uid)) {
        viewers.push(caller.uid);
        views += 1;
        await authedDocPatch(`nexus_stories/${storyId}`, { viewers, views }, idToken);
      }

      return res.json({ success: true, views, viewersCount: viewers.length });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not mark story viewed.' });
    }
  });

  // --------------------------------------------------------------------------
  // 4. GROUPS & CHANNELS & PAGES
  // --------------------------------------------------------------------------
  app.get('/api/gist-world/groups', async (req: Request, res: Response) => {
    try {
      const continentFilter = String(req.query.continent || '').trim();
      const search = String(req.query.search || '').trim().toLowerCase();

      const [groupsRaw, channelsRaw, pagesRaw] = await Promise.all([
        safeGetCollection('gist_groups', 100),
        safeGetCollection('channels', 80),
        safeGetCollection('nexus_pages', 80),
      ]);

      const filterList = (list: any[]) =>
        list.filter((item) => {
          if (continentFilter && continentFilter !== 'All' && VALID_CONTINENTS.has(continentFilter)) {
            if (normalizeContinent(item.continent, item.location || item.description) !== continentFilter) return false;
          }
          if (search) {
            const hay = `${item.name || ''} ${item.title || ''} ${item.description || ''} ${item.bio || ''} ${item.category || ''}`.toLowerCase();
            if (!hay.includes(search)) return false;
          }
          return true;
        });

      return res.json({
        success: true,
        groups: sortByNewest(filterList(groupsRaw)),
        channels: sortByNewest(filterList(channelsRaw)),
        pages: sortByNewest(filterList(pagesRaw)),
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Could not load groups & channels.' });
    }
  });

  app.post('/api/gist-world/groups', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;

      const kind = String(req.body?.kind || 'GROUP').toUpperCase();
      const name = String(req.body?.name || '').trim();
      if (name.length < 3 || name.length > 100) {
        return res.status(400).json({ success: false, message: 'Name must be between 3 and 100 characters.' });
      }
      const description = String(req.body?.description || '').trim().slice(0, 400);
      const continent = normalizeContinent(req.body?.continent, description);
      const ownerName = String(req.body?.ownerName || caller.name || caller.email.split('@')[0] || 'EFADO Member').slice(0, 80);
      const nowIso = new Date().toISOString();

      if (kind === 'CHANNEL') {
        const channelId = safeId('chan');
        const payload = {
          id: channelId,
          ownerId: caller.uid,
          ownerName,
          name,
          description: description || 'EFADO Global Broadcast Channel',
          continent,
          category: String(req.body?.category || 'Global Updates').slice(0, 50),
          followers: [caller.uid],
          followerCount: 1,
          status: 'active',
          createdAtIso: nowIso,
          createdAt: getServerTimestamp(),
        };
        await authedDocCreate(`channels/${channelId}`, payload, idToken);
        return res.json({ success: true, id: channelId, kind: 'CHANNEL', item: payload });
      }

      const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}-${Date.now().toString(36).slice(-4)}`;
      const payload = {
        id: slug,
        userId: caller.uid,
        authorId: caller.uid,
        ownerId: caller.uid,
        ownerName,
        name,
        description: description || 'Community group on EFADO Gist World',
        category: String(req.body?.category || 'Community').slice(0, 50),
        continent,
        privacy: req.body?.privacy === 'PRIVATE' ? 'PRIVATE' : 'PUBLIC',
        rules: String(req.body?.rules || 'Be respectful. No spam or scams.').slice(0, 300),
        onlyAdminsCanPost: Boolean(req.body?.onlyAdminsCanPost),
        admins: [caller.uid],
        members: [caller.uid],
        memberCount: 1,
        maxMembers: 100000,
        status: 'active',
        type: 'GROUP',
        createdAtIso: nowIso,
        createdAt: getServerTimestamp(),
      };
      await authedDocCreate(`gist_groups/${slug}`, payload, idToken);
      return res.json({ success: true, id: slug, kind: 'GROUP', item: payload });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not create group or channel.' });
    }
  });

  app.post('/api/gist-world/groups/:groupId/join', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;
      const groupId = sanitizeSafeIdParam(req.params.groupId);
      if (!groupId) return res.status(400).json({ success: false, message: 'Invalid group ID.' });

      const targetType = String(req.body?.kind || 'GROUP').toUpperCase();
      if (targetType === 'CHANNEL') {
        const snap = await authedDocGet(`channels/${groupId}`, idToken);
        if (!snap.exists) return res.status(404).json({ success: false, message: 'Channel not found.' });
        const followers: string[] = Array.isArray(snap.data().followers) ? [...snap.data().followers] : [];
        const isFollowing = followers.includes(caller.uid);
        const nextFollowers = isFollowing ? followers.filter((u) => u !== caller.uid) : [...followers, caller.uid];
        await authedDocPatch(
          `channels/${groupId}`,
          { followers: nextFollowers, followerCount: nextFollowers.length },
          idToken
        );
        return res.json({ success: true, joined: !isFollowing, count: nextFollowers.length });
      }

      const snap = await authedDocGet(`gist_groups/${groupId}`, idToken);
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Group not found.' });
      const members: string[] = Array.isArray(snap.data().members) ? [...snap.data().members] : [];
      const isMember = members.includes(caller.uid);
      const nextMembers = isMember ? members.filter((u) => u !== caller.uid) : [...members, caller.uid];
      await authedDocPatch(
        `gist_groups/${groupId}`,
        { members: nextMembers, memberCount: nextMembers.length },
        idToken
      );
      return res.json({ success: true, joined: !isMember, count: nextMembers.length });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not update membership.' });
    }
  });

  // --------------------------------------------------------------------------
  // 5. LIVE & EVENTS STREAMING (Video + Audio + Live Chat + Post-Live Replay)
  // --------------------------------------------------------------------------
  app.get('/api/gist-world/live-events', async (req: Request, res: Response) => {
    try {
      const continentFilter = String(req.query.continent || '').trim();
      const [livesRaw, postsRaw] = await Promise.all([
        safeGetCollection('lives', 60),
        safeGetCollection('social_posts', 80),
      ]);

      let lives = sortByNewest(livesRaw);
      let events = sortByNewest(postsRaw.filter((p) => Boolean(p.event)));

      if (continentFilter && continentFilter !== 'All' && VALID_CONTINENTS.has(continentFilter)) {
        lives = lives.filter((l) => normalizeContinent(l.continent, l.location) === continentFilter);
        events = events.filter((e) => normalizeContinent(e.continent, e.location || e.event?.location) === continentFilter);
      }

      const activeLives = lives.filter((l) => String(l.status || '').toUpperCase() === 'LIVE');
      const replays = lives.filter((l) => String(l.status || '').toUpperCase() !== 'LIVE');

      return res.json({
        success: true,
        lives,
        activeLives,
        replays,
        events,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Could not load Live & Events.' });
    }
  });

  app.post('/api/gist-world/live-events/start', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;

      const title = String(req.body?.title || '').trim().slice(0, 140) || `${caller.name || 'EFADO Creator'} Live Stream`;
      const mode = req.body?.mode === 'AUDIO_PODCAST' ? 'AUDIO_PODCAST' : 'VIDEO';
      const continent = normalizeContinent(req.body?.continent, req.body?.location);
      const liveId = safeId('live');
      const hostName = String(req.body?.hostName || caller.name || caller.email.split('@')[0] || 'EFADO Creator').slice(0, 80);
      const nowIso = new Date().toISOString();

      const payload = {
        liveId,
        hostId: caller.uid,
        hostName,
        hostPhoto: String(req.body?.hostPhoto || '').slice(0, 500),
        hub: 'gist-world',
        mode,
        continent,
        title,
        status: 'LIVE',
        viewerCount: 1,
        likesCount: 0,
        likedBy: [],
        giftsTotal: 0,
        pkScoreHost: 0,
        pkScoreGuest: 0,
        handRaisedUsers: [],
        mutedViewers: [],
        removedViewers: [],
        replaySaved: false,
        replayUrl: '',
        replayType: mode === 'AUDIO_PODCAST' ? 'audio' : 'video',
        createdAtMs: Date.now(),
        createdAtIso: nowIso,
        createdAt: getServerTimestamp(),
      };

      await authedDocCreate(`lives/${liveId}`, payload, idToken);
      return res.json({ success: true, liveId, live: payload });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not start live room.' });
    }
  });

  app.post('/api/gist-world/live-events/:liveId/end', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;
      const liveId = sanitizeSafeIdParam(req.params.liveId);
      if (!liveId) return res.status(400).json({ success: false, message: 'Invalid live ID.' });

      const snap = await authedDocGet(`lives/${liveId}`, idToken);
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Live session not found.' });
      if (snap.data().hostId !== caller.uid) {
        return res.status(403).json({ success: false, message: 'Only the broadcast host can end this stream.' });
      }

      const endedAtIso = new Date().toISOString();
      const durationSec = Math.max(1, Number(req.body?.durationSec || 0));
      await authedDocPatch(
        `lives/${liveId}`,
        { status: 'ENDED', endedAtIso, durationSec },
        idToken
      );
      return res.json({ success: true, liveId, status: 'ENDED', endedAtIso });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not end stream.' });
    }
  });

  app.post('/api/gist-world/live-events/:liveId/comment', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;
      const liveId = sanitizeSafeIdParam(req.params.liveId);
      if (!liveId) return res.status(400).json({ success: false, message: 'Invalid live ID.' });

      const text = String(req.body?.text || '').trim().slice(0, 380);
      if (!text) return res.status(400).json({ success: false, message: 'Write a live comment first.' });

      const commentId = safeId('lc');
      const nowIso = new Date().toISOString();
      const payload = {
        id: commentId,
        liveId,
        userId: caller.uid,
        userName: String(req.body?.userName || caller.name || caller.email.split('@')[0] || 'Viewer').slice(0, 80),
        text,
        giftAmount: Math.max(0, Number(req.body?.giftAmount || 0)),
        createdAtIso: nowIso,
        createdAt: getServerTimestamp(),
      };
      await authedDocCreate(`live_comments/${commentId}`, payload, idToken);
      return res.json({ success: true, comment: payload });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not send live comment.' });
    }
  });

  app.post('/api/gist-world/live-events/:liveId/replay', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;
      const liveId = sanitizeSafeIdParam(req.params.liveId);
      if (!liveId) return res.status(400).json({ success: false, message: 'Invalid live ID.' });

      const snap = await authedDocGet(`lives/${liveId}`, idToken);
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Live session not found.' });
      if (snap.data().hostId !== caller.uid) {
        return res.status(403).json({ success: false, message: 'Only the host can publish the replay.' });
      }

      const replayUrl = String(req.body?.replayUrl || '').trim().slice(0, 2000);
      const replayType = req.body?.replayType === 'audio' ? 'audio' : 'video';
      const title = String(req.body?.title || snap.data().title || 'EFADO Live Replay').slice(0, 140);
      const continent = normalizeContinent(req.body?.continent || snap.data().continent);
      const hostName = String(snap.data().hostName || caller.name || 'EFADO Creator').slice(0, 80);

      let replayPostId = '';
      if (req.body?.publishToFeed !== false) {
        replayPostId = safeId('post');
        const nowIso = new Date().toISOString();
        await authedDocCreate(
          `social_posts/${replayPostId}`,
          {
            id: replayPostId,
            userId: caller.uid,
            authorId: caller.uid,
            ownerName: hostName,
            authorName: hostName,
            authorHandle: `@${hostName.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 20) || 'creator'}`,
            verified: true,
            hub: 'NEXUS',
            continent,
            category: 'LIVE_REPLAY',
            content: `${title} (Live Replay)`,
            media: replayUrl ? [{ type: replayType, url: replayUrl, name: `${title}.${replayType === 'audio' ? 'webm' : 'webm'}` }] : [],
            likes: [],
            reactions: {},
            savedBy: [],
            shares: 0,
            comments: [],
            status: 'active',
            createdAtMs: Date.now(),
            createdAtIso: nowIso,
            createdAt: getServerTimestamp(),
          },
          idToken
        );
      }

      await authedDocPatch(
        `lives/${liveId}`,
        {
          replaySaved: true,
          replayUrl,
          replayType,
          replayPostId,
        },
        idToken
      );

      return res.json({ success: true, liveId, replayUrl, replayPostId });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not save live replay.' });
    }
  });

  // --------------------------------------------------------------------------
  // 6. POLLS & TRENDS
  // --------------------------------------------------------------------------
  app.get('/api/gist-world/polls-trends', async (req: Request, res: Response) => {
    try {
      const continentFilter = String(req.query.continent || '').trim();
      const posts = sortByNewest(await safeGetCollection('social_posts', 100));

      let polls = posts.filter((p) => Boolean(p.poll && Array.isArray(p.poll.options)));
      if (continentFilter && continentFilter !== 'All' && VALID_CONTINENTS.has(continentFilter)) {
        polls = polls.filter((p) => normalizeContinent(p.continent, p.location) === continentFilter);
      }

      const trendingTopics = computeTrendingTopics(posts);
      const topEngagedPosts = [...posts]
        .sort((a, b) => {
          const scoreA =
            (Array.isArray(a.comments) ? a.comments.length * 2 : 0) +
            Number(a.shares || 0) * 3 +
            Object.values(a.reactions || {}).reduce<number>(
              (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
              0
            );
          const scoreB =
            (Array.isArray(b.comments) ? b.comments.length * 2 : 0) +
            Number(b.shares || 0) * 3 +
            Object.values(b.reactions || {}).reduce<number>(
              (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
              0
            );
          return scoreB - scoreA;
        })
        .slice(0, 10);

      return res.json({
        success: true,
        polls,
        trendingTopics,
        topEngagedPosts,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Could not load Polls & Trends.' });
    }
  });

  app.post('/api/gist-world/polls', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;

      const question = String(req.body?.question || '').trim();
      const rawOptions = Array.isArray(req.body?.options) ? req.body.options : [];
      const cleanOptions = rawOptions
        .map((o: any) => String(typeof o === 'string' ? o : o?.label || '').trim().slice(0, 100))
        .filter(Boolean)
        .slice(0, 4);

      if (question.length < 3 || cleanOptions.length < 2) {
        return res.status(400).json({ success: false, message: 'Provide a poll question and at least 2 options.' });
      }

      const continent = normalizeContinent(req.body?.continent, req.body?.location);
      const postId = safeId('poll');
      const authorName = String(req.body?.authorName || caller.name || caller.email.split('@')[0] || 'EFADO Member').slice(0, 80);
      const nowIso = new Date().toISOString();

      const docData = {
        id: postId,
        userId: caller.uid,
        authorId: caller.uid,
        ownerName: authorName,
        authorName,
        authorHandle: `@${authorName.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 20) || 'member'}`,
        verified: true,
        hub: 'NEXUS',
        continent,
        category: 'POLL',
        content: question,
        media: [],
        poll: {
          question,
          options: cleanOptions.map((label: string) => ({ label, votes: [] })),
        },
        likes: [],
        reactions: {},
        savedBy: [],
        shares: 0,
        comments: [],
        status: 'active',
        createdAtMs: Date.now(),
        createdAtIso: nowIso,
        createdAt: getServerTimestamp(),
      };

      await authedDocCreate(`social_posts/${postId}`, docData, idToken);
      return res.json({ success: true, id: postId, pollPost: docData });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not create poll.' });
    }
  });

  app.post('/api/gist-world/polls/:postId/vote', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;
      const postId = sanitizeSafeIdParam(req.params.postId);
      if (!postId) return res.status(400).json({ success: false, message: 'Invalid poll ID.' });

      const optionIndex = Number(req.body?.optionIndex);
      const snap = await authedDocGet(`social_posts/${postId}`, idToken);
      if (!snap.exists) return res.status(404).json({ success: false, message: 'Poll not found.' });

      const poll = snap.data().poll;
      if (!poll || !Array.isArray(poll.options) || !Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= poll.options.length) {
        return res.status(400).json({ success: false, message: 'Invalid poll option.' });
      }

      const updatedOptions = poll.options.map((opt: any, idx: number) => {
        const votes = (Array.isArray(opt.votes) ? opt.votes : []).filter((u: string) => u !== caller.uid);
        if (idx === optionIndex) votes.push(caller.uid);
        return { ...opt, votes };
      });

      const nextPoll = { ...poll, options: updatedOptions };
      await authedDocPatch(`social_posts/${postId}`, { poll: nextPoll }, idToken);
      return res.json({ success: true, poll: nextPoll });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Could not record vote.' });
    }
  });

  // --------------------------------------------------------------------------
  // 7. CREATORS & REWARDS
  // --------------------------------------------------------------------------
  app.get('/api/gist-world/creators', async (req: Request, res: Response) => {
    try {
      const caller = await verifyBearerUser(req).catch(() => null);
      const [statsRaw, postsRaw] = await Promise.all([
        safeGetCollection('creator_stats', 60),
        safeGetCollection('social_posts', 80),
      ]);

      const creatorMap = new Map<string, any>();
      for (const s of statsRaw) {
        const uid = String(s.userId || s.id || '');
        if (!uid) continue;
        creatorMap.set(uid, {
          uid,
          name: s.name || s.authorName || 'EFADO Creator',
          handle: s.handle || `@${String(s.name || 'creator').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16)}`,
          continent: normalizeContinent(s.continent),
          points: Number(s.points || 0),
          postsCount: Number(s.postsCount || 0),
          coinsEarned: Number(s.coinsEarned || 0),
          claimedMilestones: Array.isArray(s.claimedMilestones) ? s.claimedMilestones : [],
        });
      }

      for (const p of postsRaw) {
        const uid = String(p.authorId || p.userId || '');
        if (!uid) continue;
        const existing = creatorMap.get(uid) || {
          uid,
          name: p.authorName || p.ownerName || 'EFADO Creator',
          handle: p.authorHandle || `@${String(p.authorName || 'creator').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16)}`,
          continent: normalizeContinent(p.continent, p.location),
          points: 0,
          postsCount: 0,
          coinsEarned: 0,
          claimedMilestones: [],
        };
        const engagement =
          (Array.isArray(p.comments) ? p.comments.length * 3 : 0) +
          Number(p.shares || 0) * 5 +
          Object.values(p.reactions || {}).reduce<number>(
            (acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0),
            0
          ) * 2;
        existing.postsCount = Math.max(existing.postsCount, 1);
        existing.points = Math.max(existing.points, 20 + engagement);
        creatorMap.set(uid, existing);
      }

      const leaderboard = Array.from(creatorMap.values())
        .sort((a, b) => b.points - a.points)
        .slice(0, 25);

      const todayKey = new Date().toISOString().slice(0, 10);
      const myStat = caller ? creatorMap.get(caller.uid) || { uid: caller.uid, points: 0, postsCount: 0, coinsEarned: 0, claimedMilestones: [] } : null;

      const rewardTasks = [
        {
          rewardId: `DAILY_VOICE_${todayKey}`,
          title: 'Daily Global Voice Bonus',
          description: 'Check in daily on EFADO Gist World to earn EFADO Coins.',
          coins: 15,
          points: 25,
        },
        {
          rewardId: 'FIRST_GLOBAL_GIST',
          title: 'First Global Gist Creator',
          description: 'Publish your first story, poll, or post on Gist World.',
          coins: 50,
          points: 100,
        },
        {
          rewardId: 'COMMUNITY_ENGAGER',
          title: 'Community Engagement Milestone',
          description: 'Join communities, vote on polls, or go live with followers.',
          coins: 35,
          points: 60,
        },
      ];

      return res.json({
        success: true,
        leaderboard,
        myStats: myStat,
        rewardTasks,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Could not load Creators & Rewards.' });
    }
  });

  app.post('/api/gist-world/creators/claim-reward', async (req: Request, res: Response) => {
    try {
      const authCtx = await requireAuthedCaller(req, res);
      if (!authCtx) return;
      const { caller, idToken } = authCtx;

      const rl = checkRateLimit(`gw:reward:${caller.uid}`, 10, 60_000);
      if (!rl.allowed) {
        return res.status(429).json({ success: false, message: `Too many reward claims. Retry in ${rl.retryAfterSec}s.` });
      }

      const rewardId = String(req.body?.rewardId || '').trim();
      const todayKey = new Date().toISOString().slice(0, 10);
      const rewardCatalog: Record<string, { coins: number; points: number; label: string }> = {
        [`DAILY_VOICE_${todayKey}`]: { coins: 15, points: 25, label: 'Daily Global Voice Bonus' },
        FIRST_GLOBAL_GIST: { coins: 50, points: 100, label: 'First Global Gist Creator' },
        COMMUNITY_ENGAGER: { coins: 35, points: 60, label: 'Community Engagement Milestone' },
      };

      const reward = rewardCatalog[rewardId];
      if (!reward) {
        return res.status(400).json({ success: false, message: 'Invalid or expired reward milestone.' });
      }

      const statSnap = await authedDocGet(`creator_stats/${caller.uid}`, idToken);
      const statData = statSnap.exists ? statSnap.data() : {};
      const claimed: string[] = Array.isArray(statData.claimedMilestones) ? [...statData.claimedMilestones] : [];

      if (claimed.includes(rewardId)) {
        return res.status(409).json({ success: false, message: 'This reward has already been claimed.' });
      }

      const nextPoints = Number(statData.points || 0) + reward.points;
      const nextCoinsEarned = fromMinorUnits(toMinorUnits(Number(statData.coinsEarned || 0)) + toMinorUnits(reward.coins));
      const nowIso = new Date().toISOString();

      await authedDocPatch(
        `creator_stats/${caller.uid}`,
        {
          userId: caller.uid,
          name: caller.name || caller.email.split('@')[0] || 'EFADO Creator',
          points: nextPoints,
          coinsEarned: nextCoinsEarned,
          claimedMilestones: [...claimed, rewardId],
          updatedAtIso: nowIso,
        },
        idToken
      );

      // Credit user's miningWallet (EFADO Coin wallet) safely using minor units
      let nextWalletCoins = reward.coins;
      try {
        const userSnap = await authedDocGet(`users/${caller.uid}`, idToken);
        const curCoins = userSnap.exists ? Number(userSnap.data().miningWallet ?? userSnap.data().efadoCoinBalance ?? 0) || 0 : 0;
        nextWalletCoins = fromMinorUnits(toMinorUnits(curCoins) + toMinorUnits(reward.coins));
        await authedDocPatch(`users/${caller.uid}`, { miningWallet: nextWalletCoins, updatedAtIso: nowIso }, idToken);
      } catch {
        // Ignore if user doc update masked by rule
      }

      const txRef = safeId('GWRWD');
      await authedDocCreate(
        `transactions/${txRef}`,
        {
          id: txRef,
          userId: caller.uid,
          type: 'payout',
          status: 'completed',
          amount: reward.coins,
          currency: 'COIN',
          reference: txRef,
          hub: 'GIST_WORLD',
          purpose: `EFADO Gist World Creator Reward: ${reward.label}`,
          createdAtIso: nowIso,
        },
        idToken
      ).catch(() => {});

      return res.json({
        success: true,
        rewardId,
        coinsAwarded: reward.coins,
        pointsAwarded: reward.points,
        totalPoints: nextPoints,
        totalCoinsEarned: nextCoinsEarned,
        walletCoins: nextWalletCoins,
        message: `Claimed +${reward.coins} EFADO Coins and +${reward.points} Creator Points!`,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Reward claim failed.' });
    }
  });

  // --------------------------------------------------------------------------
  // 8. EXPLORE BY CONTINENT & GLOBAL SEARCH
  // --------------------------------------------------------------------------
  app.get('/api/gist-world/explore', async (req: Request, res: Response) => {
    try {
      const continent = normalizeContinent(req.query.continent || 'Africa');
      const target = continent === 'Global' ? 'Africa' : continent;

      const [postsRaw, storiesRaw, groupsRaw, channelsRaw, livesRaw, adsRaw] = await Promise.all([
        safeGetCollection('social_posts', 90),
        safeGetCollection('nexus_stories', 60),
        safeGetCollection('gist_groups', 60),
        safeGetCollection('channels', 40),
        safeGetCollection('lives', 40),
        safeGetCollection('ad_listings', 30),
      ]);

      const matchCont = (item: any) =>
        normalizeContinent(item.continent, item.location || item.city || item.state || item.description) === target;

      const posts = sortByNewest(postsRaw.filter(matchCont));
      const stories = sortByNewest(storiesRaw.filter(matchCont));
      const groups = sortByNewest(groupsRaw.filter(matchCont));
      const channels = sortByNewest(channelsRaw.filter(matchCont));
      const lives = sortByNewest(livesRaw.filter(matchCont));
      const listings = adsRaw.filter((a) => String(a.status || 'active') === 'active').slice(0, 12);

      return res.json({
        success: true,
        continent: target,
        stats: DEFAULT_CONTINENT_BASE[target as 'Africa' | 'Asia' | 'Europe' | 'Americas'],
        posts,
        stories,
        groups,
        channels,
        lives,
        listings,
        trendingTopics: computeTrendingTopics(posts.length > 0 ? posts : postsRaw).slice(0, 8),
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Could not explore continent data.' });
    }
  });

  app.get('/api/gist-world/search', async (req: Request, res: Response) => {
    try {
      const q = String(req.query.q || '').trim().toLowerCase();
      const continentFilter = String(req.query.continent || '').trim();
      if (!q) {
        return res.json({ success: true, query: '', posts: [], stories: [], groups: [], channels: [], pages: [], lives: [], people: [] });
      }

      const [postsRaw, storiesRaw, groupsRaw, channelsRaw, pagesRaw, livesRaw, usersRaw] = await Promise.all([
        safeGetCollection('social_posts', 80),
        safeGetCollection('nexus_stories', 60),
        safeGetCollection('gist_groups', 60),
        safeGetCollection('channels', 40),
        safeGetCollection('nexus_pages', 50),
        safeGetCollection('lives', 40),
        safeGetCollection('users', 60),
      ]);

      const matches = (fields: any[], item?: any) => {
        if (continentFilter && continentFilter !== 'All' && VALID_CONTINENTS.has(continentFilter) && item) {
          if (normalizeContinent(item.continent, item.location) !== continentFilter) return false;
        }
        return fields.some((f) => String(f || '').toLowerCase().includes(q));
      };

      return res.json({
        success: true,
        query: q,
        posts: postsRaw.filter((p) => matches([p.content, p.authorName, p.ownerName, p.location, p.category], p)).slice(0, 20),
        stories: storiesRaw.filter((s) => matches([s.caption, s.ownerName, s.location], s)).slice(0, 20),
        groups: groupsRaw.filter((g) => matches([g.name, g.description, g.category], g)).slice(0, 20),
        channels: channelsRaw.filter((c) => matches([c.name, c.description, c.category], c)).slice(0, 20),
        pages: pagesRaw.filter((pg) => matches([pg.title, pg.bio, pg.category], pg)).slice(0, 20),
        lives: livesRaw.filter((l) => matches([l.title, l.hostName, l.continent], l)).slice(0, 20),
        people: usersRaw
          .filter((u) => matches([u.displayName, u.fullName]))
          .slice(0, 20)
          .map((u) => ({
            uid: u.id || u.uid,
            name: u.displayName || u.fullName || 'EFADO Member',
            photo: u.photoURL || '',
          })),
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Search failed.' });
    }
  });
}
