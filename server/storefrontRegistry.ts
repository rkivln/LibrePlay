import type {EnrichedGame, GameDetail, PcSpecTier, StoreLink} from '../src/types/game.ts';

interface RegistryEntry {
  storeLinks: StoreLink[];
  editorialScore?: number;
  pcTier?: PcSpecTier;
  ramGb?: number;
  featured?: boolean;
  editorialNote?: string;
}

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export const CURATED_STORE_LINKS: Record<string, RegistryEntry> = {
  'valorant': {
    featured: true,
    editorialScore: 4.7,
    pcTier: 'low',
    ramGb: 4,
    editorialNote: 'Precision 5v5 tactical shooter with 128-tick servers and lightweight PC scaling.',
    storeLinks: [
      {provider: 'direct', label: 'Direct Official Installer', url: 'https://playvalorant.com/en-us/download/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/valorant', verified: true},
    ],
  },
  'apex legends': {
    featured: true,
    editorialScore: 4.6,
    pcTier: 'mid',
    ramGb: 8,
    editorialNote: 'Fast-paced squad battle royale with fluid movement and cross-storefront progression.',
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1172470/Apex_Legends/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/apex-legends', verified: true},
      {provider: 'direct', label: 'Direct EA App', url: 'https://www.ea.com/games/apex-legends', verified: true},
    ],
  },
  'warframe': {
    featured: true,
    editorialScore: 4.8,
    pcTier: 'mid',
    ramGb: 8,
    editorialNote: 'Decade-spanning co-op sci-fi action RPG featuring one of the fairest free-to-play economies on PC.',
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/230410/Warframe/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/warframe', verified: true},
      {provider: 'direct', label: 'Direct Standalone Client', url: 'https://www.warframe.com/download', verified: true},
    ],
  },
  'genshin impact': {
    featured: true,
    editorialScore: 4.6,
    pcTier: 'mid',
    ramGb: 8,
    editorialNote: 'Open-world elemental action RPG with orchestral score and cross-platform saves.',
    storeLinks: [
      {provider: 'direct', label: 'Direct Official Launcher', url: 'https://genshin.hoyoverse.com/en/download', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/genshin-impact', verified: true},
    ],
  },
  'overwatch 2': {
    editorialScore: 4.2,
    pcTier: 'mid',
    ramGb: 6,
    editorialNote: 'Team-based hero shooter with seasonal modes and full Steam Deck compatibility.',
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2357570/Overwatch_2/', verified: true},
      {provider: 'direct', label: 'Direct Battle.net Client', url: 'https://overwatch.blizzard.com/en-us/', verified: true},
    ],
  },
  'destiny 2': {
    editorialScore: 4.4,
    pcTier: 'mid',
    ramGb: 8,
    editorialNote: 'Sci-fi shared-world FPS offering free strike playlists, PvP crucible, and seasonal events.',
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1085660/Destiny_2/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/destiny-2', verified: true},
    ],
  },
  'rocket league': {
    editorialScore: 4.7,
    pcTier: 'low',
    ramGb: 4,
    editorialNote: 'High-skill vehicular soccer arena with crisp physics and competitive ranked ladders.',
    storeLinks: [
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/rocket-league', verified: true},
      {provider: 'direct', label: 'Official Site Download', url: 'https://www.rocketleague.com/en/play-free', verified: true},
    ],
  },
  'fall guys': {
    editorialScore: 4.3,
    pcTier: 'low',
    ramGb: 4,
    editorialNote: 'Physics-driven party obstacle royale with creative level builder and cross-play.',
    storeLinks: [
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/fall-guys', verified: true},
      {provider: 'direct', label: 'Official Download Page', url: 'https://www.fallguys.com/en-US/download', verified: true},
    ],
  },
  'pubg battlegrounds': {
    editorialScore: 4.3,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/578080/PUBG_BATTLEGROUNDS/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/pubg-battlegrounds', verified: true},
    ],
  },
  'halo infinite': {
    editorialScore: 4.4,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1240440/Halo_Infinite/', verified: true},
      {provider: 'direct', label: 'Official Xbox PC Link', url: 'https://www.halowaypoint.com/halo-infinite', verified: true},
    ],
  },
  'the finals': {
    editorialScore: 4.5,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2073850/THE_FINALS/', verified: true},
    ],
  },
  'call of duty warzone': {
    editorialScore: 4.4,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1962663/Call_of_Duty_Warzone/', verified: true},
      {provider: 'direct', label: 'Direct Battle.net Client', url: 'https://www.callofduty.com/warzone', verified: true},
    ],
  },
  'honkai star rail': {
    editorialScore: 4.7,
    pcTier: 'mid',
    ramGb: 8,
    storeLinks: [
      {provider: 'direct', label: 'Direct HoYoPlay Installer', url: 'https://hsr.hoyoverse.com/en-us/home', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/honkai-star-rail', verified: true},
    ],
  },
  'wuthering waves': {
    editorialScore: 4.5,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'direct', label: 'Direct PC Client', url: 'https://wutheringwaves.kurogames.com/en/main', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/wuthering-waves', verified: true},
    ],
  },
  'war thunder': {
    editorialScore: 4.4,
    pcTier: 'mid',
    ramGb: 8,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/236390/War_Thunder/', verified: true},
      {provider: 'direct', label: 'Direct Official Installer', url: 'https://warthunder.com/en/play4free', verified: true},
    ],
  },
  'world of tanks': {
    editorialScore: 4.3,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'direct', label: 'Direct Wargaming Client', url: 'https://worldoftanks.com/en/game/download/', verified: true},
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1407200/World_of_Tanks/', verified: true},
    ],
  },
  'guild wars 2': {
    editorialScore: 4.7,
    pcTier: 'mid',
    ramGb: 8,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1284210/Guild_Wars_2/', verified: true},
      {provider: 'direct', label: 'Direct ArenaNet Client', url: 'https://account.arena.net/welcome', verified: true},
    ],
  },
  'lost ark': {
    editorialScore: 4.3,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1599340/Lost_Ark/', verified: true},
    ],
  },
  'star wars the old republic': {
    editorialScore: 4.5,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1286830/STAR_WARS_The_Old_Republic/', verified: true},
      {provider: 'direct', label: 'Direct Official Installer', url: 'https://www.swtor.com/play-free', verified: true},
    ],
  },
  'brawlhalla': {
    editorialScore: 4.5,
    pcTier: 'low',
    ramGb: 2,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/291550/Brawlhalla/', verified: true},
    ],
  },
  'trackmania': {
    editorialScore: 4.5,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/trackmania', verified: true},
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2225070/Trackmania/', verified: true},
    ],
  },
  'naraka bladepoint': {
    editorialScore: 4.3,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1203220/NARAKA_BLADEPOINT/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/naraka-bladepoint', verified: true},
    ],
  },
  'yu gi oh master duel': {
    editorialScore: 4.4,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1449850/YuGiOh_Master_Duel/', verified: true},
    ],
  },
  'magic the gathering arena': {
    editorialScore: 4.4,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2141910/Magic_The_Gathering_Arena/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/mtg-arena', verified: true},
      {provider: 'direct', label: 'Direct PC Installer', url: 'https://magic.wizards.com/en/mtgarena', verified: true},
    ],
  },
  'neverwinter': {
    editorialScore: 4.1,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/109600/Neverwinter/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/neverwinter', verified: true},
    ],
  },
  'smite': {
    editorialScore: 4.2,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/386360/SMITE/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/smite', verified: true},
    ],
  },
  'dauntless': {
    editorialScore: 4.1,
    pcTier: 'mid',
    ramGb: 8,
    storeLinks: [
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/dauntless', verified: true},
    ],
  },
  'albion online': {
    editorialScore: 4.5,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/761890/Albion_Online/', verified: true},
      {provider: 'direct', label: 'Direct Official Installer', url: 'https://albiononline.com/download', verified: true},
    ],
  },
  'paladins': {
    editorialScore: 4.2,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/444090/Paladins/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/paladins', verified: true},
    ],
  },
  'unturned': {
    editorialScore: 4.4,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/304930/Unturned/', verified: true},
    ],
  },
  'the first descendant': {
    editorialScore: 4.3,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2074920/The_First_Descendant/', verified: true},
    ],
  },
  'once human': {
    editorialScore: 4.4,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2139460/Once_Human/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/once-human-b5c576', verified: true},
    ],
  },
  'throne and liberty': {
    editorialScore: 4.4,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2429640/THRONE_AND_LIBERTY/', verified: true},
    ],
  },
};

export const FLAGSHIP_CURATED_GAMES: GameDetail[] = [
  {
    id: 900001,
    title: 'Counter-Strike 2',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/capsule_616x353.jpg',
    short_description: 'The premier competitive tactical FPS rebuilt on Source 2 with sub-tick precision and volumetric smoke.',
    description: 'Counter-Strike 2 marks the largest technical leap in Counter-Strike history, introducing physically simulated smoke grenades, responsive sub-tick architecture, and rebuilt classic maps. Available completely free to play on PC via Steam.',
    game_url: 'https://store.steampowered.com/app/730/CounterStrike_2/',
    genre: 'Shooter',
    platform: 'PC (Windows)',
    publisher: 'Valve',
    developer: 'Valve',
    release_date: '2023-09-27',
    freetogame_profile_url: 'https://store.steampowered.com/app/730/CounterStrike_2/',
    status: 'Live',
    editorialScore: 4.8,
    pcTier: 'mid',
    ramGb: 8,
    featured: true,
    editorialNote: 'Gold-standard competitive tactical shooter with universal Steam availability.',
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/730/CounterStrike_2/', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10 64-bit',
      processor: '4 hardware CPU threads - Intel Core i5 750 or higher',
      memory: '8 GB RAM',
      graphics: 'Video card must be 1 GB or more and support DirectX 11 Shader Model 5.0',
      storage: '85 GB available space',
    },
    screenshots: [],
  },
  {
    id: 900002,
    title: 'Fortnite',
    thumbnail: 'https://www.freetogame.com/g/57/thumbnail.jpg',
    short_description: 'Zero Build, Battle Royale, LEGO survival, and creator-built islands on Unreal Engine 5.',
    description: 'Drop into Fortnite on PC for free through the Epic Games Store. Switch seamlessly between competitive Battle Royale, Zero Build tactical matches, Rhythm Festival, and community-crafted Unreal Editor experiences.',
    game_url: 'https://store.epicgames.com/en-US/p/fortnite',
    genre: 'Battle Royale',
    platform: 'PC (Windows)',
    publisher: 'Epic Games',
    developer: 'Epic Games',
    release_date: '2017-07-25',
    freetogame_profile_url: 'https://www.fortnite.com/',
    status: 'Live',
    editorialScore: 4.7,
    pcTier: 'mid',
    ramGb: 8,
    featured: true,
    editorialNote: 'Flagship Epic Games Store free-to-play ecosystem with Unreal Engine 5 visuals.',
    storeLinks: [
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/fortnite', verified: true},
      {provider: 'direct', label: 'Direct Epic Download', url: 'https://www.fortnite.com/download', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10 64-bit',
      processor: 'Intel Core i3-3225 3.3 GHz',
      memory: '8 GB RAM',
      graphics: 'Intel HD 4000 on PC; AMD Radeon Vega 8',
      storage: '45 GB available space',
    },
    screenshots: [],
  },
  {
    id: 900003,
    title: 'Path of Exile',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/238960/capsule_616x353.jpg',
    short_description: 'Deep dark-fantasy action RPG with unmatched passive skill depth and zero pay-to-win power.',
    description: 'Set in the dark continent of Wraeclast, Path of Exile delivers intricate character customization through linked skill gems and a sprawling passive tree, playable free via standalone PC installer, Steam, or Epic Games.',
    game_url: 'https://www.pathofexile.com/download',
    genre: 'Action RPG',
    platform: 'PC (Windows)',
    publisher: 'Grinding Gear Games',
    developer: 'Grinding Gear Games',
    release_date: '2013-10-23',
    freetogame_profile_url: 'https://www.pathofexile.com/',
    status: 'Live',
    editorialScore: 4.9,
    pcTier: 'mid',
    ramGb: 8,
    featured: true,
    editorialNote: 'Benchmark ethical free-to-play ARPG available on Direct Installer, Steam, and Epic.',
    storeLinks: [
      {provider: 'direct', label: 'Direct Standalone Client', url: 'https://www.pathofexile.com/download', verified: true},
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/238960/Path_of_Exile/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/path-of-exile', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10',
      processor: 'Quad core 2.6GHz x64-compatible',
      memory: '8 GB RAM',
      graphics: 'NVIDIA GeForce GTX 650 Ti or ATI Radeon HD 7850',
      storage: '40 GB available space',
    },
    screenshots: [],
  },
  {
    id: 900004,
    title: 'Dota 2',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/570/capsule_616x353.jpg',
    short_description: 'Every hero unlocked from day one in the deepest 5v5 competitive strategy arena on Steam.',
    description: 'Dota 2 is a 5v5 real-time strategy battle arena where every single hero is permanently free without grindwalls or stat boosts. Features full replay analysis, custom arcade modes, and native Steam integration.',
    game_url: 'https://store.steampowered.com/app/570/Dota_2/',
    genre: 'MOBA',
    platform: 'PC (Windows)',
    publisher: 'Valve',
    developer: 'Valve',
    release_date: '2013-07-09',
    freetogame_profile_url: 'https://www.dota2.com/',
    status: 'Live',
    editorialScore: 4.8,
    pcTier: 'low',
    ramGb: 4,
    editorialNote: '100% unlocked roster from launch—pure competitive strategy on Steam.',
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/570/Dota_2/', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10 or newer',
      processor: 'Dual core from Intel or AMD at 2.8 GHz',
      memory: '4 GB RAM',
      graphics: 'NVIDIA GeForce 8600/9600GT, ATI/AMD Radeon HD2600/3600',
      storage: '60 GB available space',
    },
    screenshots: [],
  },
  {
    id: 900005,
    title: 'League of Legends',
    thumbnail: 'https://www.freetogame.com/g/286/thumbnail.jpg',
    short_description: 'Iconic 5v5 team-based MOBA featuring over 160 champions, ARAM, and Teamfight Tactics.',
    description: 'Master tactical lanes, teamfights, and objective control in League of Legends. Download directly via the Riot PC client or launch through Epic Games Store.',
    game_url: 'https://www.leagueoflegends.com/en-us/download/',
    genre: 'MOBA',
    platform: 'PC (Windows)',
    publisher: 'Riot Games',
    developer: 'Riot Games',
    release_date: '2009-10-27',
    freetogame_profile_url: 'https://www.leagueoflegends.com/',
    status: 'Live',
    editorialScore: 4.6,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'direct', label: 'Direct Official Installer', url: 'https://www.leagueoflegends.com/en-us/download/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/league-of-legends', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10 64-bit',
      processor: 'Intel Core i3-530 or AMD A6-3650',
      memory: '4 GB RAM',
      graphics: 'NVIDIA GeForce 9600GT / AMD Radeon HD 6570 / Intel HD 4600',
      storage: '22 GB available space',
    },
    screenshots: [],
  },
  {
    id: 900006,
    title: 'Marvel Rivals',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2767030/capsule_616x353.jpg',
    short_description: 'Destructible 6v6 team-based super-hero PvP shooter with dynamic team-up abilities.',
    description: 'Assemble an ever-evolving squad of iconic Marvel heroes and villains across destructible battlefields. Free to play on Steam, Epic Games Store, and direct official PC launcher.',
    game_url: 'https://store.steampowered.com/app/2767030/Marvel_Rivals/',
    genre: 'Shooter',
    platform: 'PC (Windows)',
    publisher: 'NetEase Games',
    developer: 'NetEase Games',
    release_date: '2024-12-06',
    freetogame_profile_url: 'https://www.marvelrivals.com/',
    status: 'Live',
    editorialScore: 4.7,
    pcTier: 'high',
    ramGb: 16,
    featured: true,
    editorialNote: 'All heroes unlocked free across Steam, Epic Games, and standalone launcher.',
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2767030/Marvel_Rivals/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/marvel-rivals', verified: true},
      {provider: 'direct', label: 'Direct PC Launcher', url: 'https://www.marvelrivals.com/', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10 64-bit',
      processor: 'Intel Core i5-6600K or AMD Ryzen 5 1600X',
      memory: '16 GB RAM',
      graphics: 'NVIDIA GeForce GTX 1060 / AMD RX 580',
      storage: '70 GB available space',
    },
    screenshots: [],
  },
  {
    id: 900007,
    title: 'The Sims 4',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1222670/capsule_616x353.jpg',
    short_description: 'Limitless architectural building and life simulation base game now permanently free on PC.',
    description: 'Design homes, craft expressive households, and direct stories in The Sims 4 base game—free to download across Steam, Epic Games Store, and EA App.',
    game_url: 'https://store.steampowered.com/app/1222670/The_Sims_4/',
    genre: 'Simulation',
    platform: 'PC (Windows)',
    publisher: 'Electronic Arts',
    developer: 'Maxis',
    release_date: '2014-09-02',
    freetogame_profile_url: 'https://www.ea.com/games/the-sims/the-sims-4',
    status: 'Live',
    editorialScore: 4.5,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1222670/The_Sims_4/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/the-sims-4', verified: true},
      {provider: 'direct', label: 'Direct EA App', url: 'https://www.ea.com/games/the-sims/the-sims-4/download', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10 64-bit',
      processor: 'Intel Core i3-3220 3.3 GHz or AMD Ryzen 3 1200',
      memory: '4 GB RAM',
      graphics: 'NVIDIA GeForce 6600 or ATI Radeon X1300',
      storage: '26 GB available space',
    },
    screenshots: [],
  },
  {
    id: 900008,
    title: 'Team Fortress 2',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/440/capsule_616x353.jpg',
    short_description: 'Timeless nine-class arena shooter celebrated for expressive movement and community servers.',
    description: 'Nine distinct classes deliver unmatched tactical variety in capture the flag, payload, and control point modes—free on Steam with dedicated community server support.',
    game_url: 'https://store.steampowered.com/app/440/Team_Fortress_2/',
    genre: 'Shooter',
    platform: 'PC (Windows)',
    publisher: 'Valve',
    developer: 'Valve',
    release_date: '2007-10-10',
    freetogame_profile_url: 'https://www.teamfortress.com/',
    status: 'Live',
    editorialScore: 4.8,
    pcTier: 'low',
    ramGb: 2,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/440/Team_Fortress_2/', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 7 (32/64-bit) or newer',
      processor: '1.7 GHz Processor or better',
      memory: '512 MB RAM',
      graphics: 'DirectX 8.1 level Graphics Card',
      storage: '15 GB available space',
    },
    screenshots: [],
  },
  {
    id: 900009,
    title: 'Delta Force',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2507950/capsule_616x353.jpg',
    short_description: 'Next-gen large-scale tactical warfare and high-stakes extraction shooter powered by Unreal Engine.',
    description: 'Deploy into 32v32 combined-arms Havoc Warfare or tactical Hazard Operations extraction raids with deep weapon gunsmithing. Free on Steam and direct official PC launcher.',
    game_url: 'https://store.steampowered.com/app/2507950/Delta_Force/',
    genre: 'Shooter',
    platform: 'PC (Windows)',
    publisher: 'TiMi Studio Group',
    developer: 'Team Jade',
    release_date: '2024-12-04',
    freetogame_profile_url: 'https://www.playdeltaforce.com/',
    status: 'Live',
    editorialScore: 4.5,
    pcTier: 'high',
    ramGb: 16,
    featured: true,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2507950/Delta_Force/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/delta-force-29f2c8', verified: true},
      {provider: 'direct', label: 'Direct PC Launcher', url: 'https://www.playdeltaforce.com/', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10 64-bit',
      processor: 'Intel Core i5-6500 or AMD Ryzen 5 1500X',
      memory: '16 GB RAM',
      graphics: 'NVIDIA GeForce GTX 1060 5GB / AMD RX 5500 XT',
      storage: '60 GB SSD available space',
    },
    screenshots: [],
  },
  {
    id: 900010,
    title: 'Once Human',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2139460/capsule_616x353.jpg',
    short_description: 'Weird-fiction open-world multiplayer survival set in a mutated post-apocalyptic frontier.',
    description: 'Scavenge, construct mobile territories, and battle cosmic anomalies in Once Human—a high-fidelity open-world survival RPG free on Steam and Epic Games Store.',
    game_url: 'https://store.steampowered.com/app/2139460/Once_Human/',
    genre: 'MMORPG',
    platform: 'PC (Windows)',
    publisher: 'Starry Studio',
    developer: 'Starry Studio',
    release_date: '2024-07-09',
    freetogame_profile_url: 'https://www.oncehuman.game/',
    status: 'Live',
    editorialScore: 4.4,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2139460/Once_Human/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/once-human-b5c576', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10 64-bit',
      processor: 'Intel Core i5-4460',
      memory: '16 GB RAM',
      graphics: 'NVIDIA GTX 750 Ti 4G / AMD Radeon RX 550',
      storage: '55 GB SSD available space',
    },
    screenshots: [],
  },
  {
    id: 900011,
    title: 'The First Descendant',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2074920/capsule_616x353.jpg',
    short_description: 'Unreal Engine 5 third-person co-op looter shooter featuring grappling mobility and giant boss raids.',
    description: 'Built on Unreal Engine 5, The First Descendant pits four-player squads against colossal biomechanical bosses with distinct Descendant abilities and modular loadouts.',
    game_url: 'https://store.steampowered.com/app/2074920/The_First_Descendant/',
    genre: 'Shooter',
    platform: 'PC (Windows)',
    publisher: 'NEXON',
    developer: 'NEXON Games',
    release_date: '2024-07-02',
    freetogame_profile_url: 'https://tfd.nexon.com/',
    status: 'Live',
    editorialScore: 4.3,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2074920/The_First_Descendant/', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10 64-bit',
      processor: 'Intel i5-3570 / AMD FX-8350',
      memory: '16 GB RAM',
      graphics: 'GeForce GTX 1050Ti or AMD Radeon RX 570',
      storage: '50 GB SSD available space',
    },
    screenshots: [],
  },
  {
    id: 900012,
    title: 'THRONE AND LIBERTY',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2429640/capsule_616x353.jpg',
    short_description: 'Massive-scale guild siege MMORPG with seamless weather dynamics and shapeshifting traversal.',
    description: 'Experience massive castle sieges, dynamic world weather that alters combat, and classless dual-weapon builds across Solisium—free on Steam.',
    game_url: 'https://store.steampowered.com/app/2429640/THRONE_AND_LIBERTY/',
    genre: 'MMORPG',
    platform: 'PC (Windows)',
    publisher: 'Amazon Games',
    developer: 'NCSOFT',
    release_date: '2024-10-01',
    freetogame_profile_url: 'https://www.playthroneandliberty.com/',
    status: 'Live',
    editorialScore: 4.4,
    pcTier: 'high',
    ramGb: 16,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2429640/THRONE_AND_LIBERTY/', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10 64-bit',
      processor: 'Intel Core i5-6500',
      memory: '16 GB RAM',
      graphics: 'NVIDIA GeForce GTX 1660',
      storage: '63 GB SSD available space',
    },
    screenshots: [],
  },
  {
    id: 900013,
    title: 'Old School RuneScape',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1343370/capsule_616x353.jpg',
    short_description: 'Beloved classic sandbox MMORPG built to run smoothly on virtually any low-spec PC or laptop.',
    description: 'Explore Gielinor at your own pace with 23 skills, iconic quests, and a player-driven economy. Ultra-lightweight client runs effortlessly on low-end PCs via Steam or direct RuneLite/Jagex launcher.',
    game_url: 'https://store.steampowered.com/app/1343370/Old_School_RuneScape/',
    genre: 'MMORPG',
    platform: 'PC (Windows)',
    publisher: 'Jagex',
    developer: 'Jagex',
    release_date: '2013-02-22',
    freetogame_profile_url: 'https://oldschool.runescape.com/',
    status: 'Live',
    editorialScore: 4.8,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1343370/Old_School_RuneScape/', verified: true},
      {provider: 'direct', label: 'Direct Jagex Launcher', url: 'https://www.jagex.com/en-GB/launcher', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 7 SP1 or newer',
      processor: 'Intel i3 or equivalent dual-core',
      memory: '4 GB RAM',
      graphics: 'Integrated graphics (OpenGL 3.0+)',
      storage: '200 MB available space',
    },
    screenshots: [],
  },
  {
    id: 900014,
    title: 'Unturned',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/304930/capsule_616x353.jpg',
    short_description: 'Lightweight blocky zombie survival sandbox packed with co-op crafting, vehicles, and mod support.',
    description: 'Survive zombie-infested sandboxes solo or on community multiplayer servers with base building, farming, and vehicles—engineered for smooth frame rates on low-end PCs.',
    game_url: 'https://store.steampowered.com/app/304930/Unturned/',
    genre: 'Action RPG',
    platform: 'PC (Windows)',
    publisher: 'Smartly Dressed Games',
    developer: 'Smartly Dressed Games',
    release_date: '2017-07-07',
    freetogame_profile_url: 'https://store.steampowered.com/app/304930/Unturned/',
    status: 'Live',
    editorialScore: 4.5,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/304930/Unturned/', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 7 32-bit or newer',
      processor: '2 GHz Dual Core',
      memory: '4 GB RAM',
      graphics: 'Integrated / DirectX 9.0c compatible',
      storage: '4 GB available space',
    },
    screenshots: [],
  },
  {
    id: 900015,
    title: 'Realm of the Mad God Exalt',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/200210/capsule_616x353.jpg',
    short_description: 'Ultra-lightweight pixel-art co-op bullet-hell MMO that runs on almost any Windows PC.',
    description: 'Team up with dozens of players in real-time pixel bullet-hell dungeons, level 18 classes, and chase rare loot in a 500MB download designed for instant play on any hardware.',
    game_url: 'https://store.steampowered.com/app/200210/Realm_of_the_Mad_God_Exalt/',
    genre: 'MMORPG',
    platform: 'PC (Windows)',
    publisher: 'DECA Games',
    developer: 'DECA Games',
    release_date: '2012-02-20',
    freetogame_profile_url: 'https://www.realmofthemadgod.com/',
    status: 'Live',
    editorialScore: 4.3,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/200210/Realm_of_the_Mad_God_Exalt/', verified: true},
      {provider: 'direct', label: 'Direct Exalt Launcher', url: 'https://www.realmofthemadgod.com/', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 7 or newer',
      processor: 'Intel Core 2 Duo or equivalent',
      memory: '4 GB RAM',
      graphics: 'Integrated GPU (OpenGL 3.3)',
      storage: '500 MB available space',
    },
    screenshots: [],
  },
  {
    id: 900016,
    title: 'Palia',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2707930/capsule_616x353.jpg',
    short_description: 'Cozy multiplayer community sim focused on homesteading, foraging, cooking, and exploration.',
    description: 'Build a vibrant cottage, garden with friends, and uncover ancient mysteries in a relaxed, zero-combat multiplayer world free across Steam, Epic Games Store, and direct PC installer.',
    game_url: 'https://store.steampowered.com/app/2707930/Palia/',
    genre: 'Simulation',
    platform: 'PC (Windows)',
    publisher: 'Singularity 6',
    developer: 'Singularity 6',
    release_date: '2024-03-25',
    freetogame_profile_url: 'https://palia.com/',
    status: 'Live',
    editorialScore: 4.5,
    pcTier: 'mid',
    ramGb: 8,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/2707930/Palia/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/palia', verified: true},
      {provider: 'direct', label: 'Direct Official Installer', url: 'https://palia.com/download', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10 64-bit',
      processor: 'Intel Core i5-4670K / AMD FX-8350',
      memory: '8 GB RAM',
      graphics: 'NVIDIA GTX 660 / AMD Radeon R9 270',
      storage: '22 GB available space',
    },
    screenshots: [],
  },
  {
    id: 900017,
    title: 'Asphalt Legends Unite',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1815780/capsule_616x353.jpg',
    short_description: 'High-octane arcade hypercar racing with cross-platform multiplayer and dynamic weather tracks.',
    description: 'Pilot over 250 licensed hypercars through stunt-filled global circuits in solo career or 8-player online races. Scales gracefully from mid-range laptops to high-refresh desktops.',
    game_url: 'https://store.steampowered.com/app/1815780/Asphalt_Legends_Unite/',
    genre: 'Racing',
    platform: 'PC (Windows)',
    publisher: 'Gameloft',
    developer: 'Gameloft',
    release_date: '2024-07-17',
    freetogame_profile_url: 'https://asphaltlegendsunite.com/',
    status: 'Live',
    editorialScore: 4.3,
    pcTier: 'mid',
    ramGb: 8,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/1815780/Asphalt_Legends_Unite/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/asphalt-legends-unite-183457', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 10 64-bit',
      processor: 'Intel Core i3-3110M / AMD FX-4100',
      memory: '8 GB RAM',
      graphics: 'NVIDIA GeForce GTX 660 / Radeon HD 7850',
      storage: '10 GB available space',
    },
    screenshots: [],
  },
  {
    id: 900018,
    title: 'Paladins',
    thumbnail: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/444090/capsule_616x353.jpg',
    short_description: 'Fantasy-sci-fi team hero shooter with customizable card loadouts and low-end PC friendly specs.',
    description: 'Build unique champion playstyles using collectible talent cards and in-match item upgrades in fast 5v5 siege battles—optimized to run smoothly on 4GB RAM systems.',
    game_url: 'https://store.steampowered.com/app/444090/Paladins/',
    genre: 'Shooter',
    platform: 'PC (Windows)',
    publisher: 'Hi-Rez Studios',
    developer: 'Evil Mojo Games',
    release_date: '2018-05-08',
    freetogame_profile_url: 'https://www.paladins.com/',
    status: 'Live',
    editorialScore: 4.2,
    pcTier: 'low',
    ramGb: 4,
    storeLinks: [
      {provider: 'steam', label: 'Steam Store', url: 'https://store.steampowered.com/app/444090/Paladins/', verified: true},
      {provider: 'epic', label: 'Epic Games Store', url: 'https://store.epicgames.com/en-US/p/paladins', verified: true},
    ],
    minimum_system_requirements: {
      os: 'Windows 7 64-bit or newer',
      processor: 'Core 2 Duo 2.4 GHz or Athlon X2 2.7 GHz',
      memory: '4 GB RAM',
      graphics: 'Nvidia GeForce 8800 GT',
      storage: '30 GB available space',
    },
    screenshots: [],
  },
];

function extractSteamBanner(storeLinks: StoreLink[]): string | undefined {
  const steamLink = storeLinks.find((l) => l.provider === 'steam');
  if (!steamLink) return undefined;
  const match = steamLink.url.match(/\/app\/(\d+)/);
  if (!match) return undefined;
  return `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${match[1]}/capsule_616x353.jpg`;
}

function inferPcTier(raw: {
  platform: string;
  genre: string;
  release_date: string;
}): {pcTier: PcSpecTier; ramGb: number} {
  if (raw.platform.toLowerCase().includes('browser')) {
    return {pcTier: 'low', ramGb: 2};
  }
  const genre = raw.genre.toLowerCase();
  const year = Number((raw.release_date || '').slice(0, 4)) || 2020;

  if (genre.includes('card') || genre.includes('social') || genre.includes('2d')) {
    return {pcTier: 'low', ramGb: 4};
  }
  if (year <= 2016) {
    return {pcTier: 'low', ramGb: 4};
  }
  if (
    year >= 2023 &&
    (genre.includes('shooter') ||
      genre.includes('battle royale') ||
      genre.includes('mmorpg') ||
      genre.includes('action rpg'))
  ) {
    return {pcTier: 'high', ramGb: 16};
  }
  return {pcTier: 'mid', ramGb: 8};
}

export function enrichGameRecord(raw: {
  id: number;
  title: string;
  thumbnail: string;
  short_description: string;
  game_url: string;
  genre: string;
  platform: string;
  publisher: string;
  developer: string;
  release_date: string;
  freetogame_profile_url: string;
}): EnrichedGame {
  const key = normalizeTitle(raw.title);
  const curated = CURATED_STORE_LINKS[key];

  const isBrowser = raw.platform.toLowerCase().includes('browser');
  const defaultLink: StoreLink = isBrowser
    ? {provider: 'browser', label: 'Play in Browser', url: raw.game_url, verified: true}
    : {provider: 'direct', label: 'Direct Official Link', url: raw.game_url, verified: true};

  const storeLinks: StoreLink[] = curated ? [...curated.storeLinks] : [defaultLink];

  if (curated && raw.game_url) {
    const hasExactOrSameDomain = storeLinks.some(
      (link) => link.url === raw.game_url || (isBrowser && link.provider === 'browser')
    );
    if (!hasExactOrSameDomain && isBrowser) {
      storeLinks.push({provider: 'browser', label: 'Play in Browser', url: raw.game_url, verified: true});
    } else if (!hasExactOrSameDomain && !storeLinks.some((l) => l.provider === 'direct')) {
      storeLinks.push({provider: 'direct', label: 'Direct Official Link', url: raw.game_url, verified: true});
    }
  }

  const steamBanner = extractSteamBanner(storeLinks);
  const inferred = inferPcTier(raw);

  return {
    ...raw,
    thumbnail: steamBanner ?? raw.thumbnail,
    fallbackThumbnail: steamBanner ? raw.thumbnail : undefined,
    genre: raw.genre.trim(),
    storeLinks,
    editorialScore: curated?.editorialScore ?? 4.0,
    pcTier: curated?.pcTier ?? inferred.pcTier,
    ramGb: curated?.ramGb ?? inferred.ramGb,
    featured: curated?.featured ?? false,
    editorialNote: curated?.editorialNote,
  };
}
