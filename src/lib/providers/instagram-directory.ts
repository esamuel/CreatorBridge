// Fallback directory of real influencers by niche for discovery
// since IGraph API hashtag media doesn't return owners.

export const INFLUENCER_DIRECTORY: Record<string, string[]> = {
    fashion: [
        "chiaraferragni", "weworewhat", "oliviapalermo", "aimeesong", "nena", "camilacoelho",
        "negin_mirsalehi", "leoniehanne", "kyliejenner", "kendalljenner", "bellahadid",
        "gigihadid", "haileybieber", "zendaya", "kimkardashian", "victoriabeckham",
        "alexachung", "somewherelately", "peaceloveshea", "blaireadiebee", "juliahengel"
    ],
    beauty: [
        "hudabeauty", "nikkietutorials", "jamescharles", "jeffreestar", "mannymua733",
        "desiperkins", "lustrelux", "katy", "patrickstarrr", "jackieaina", "kathleenlights",
        "tati", "michellphan", "nyane", "ponysmakeup", "risabae_art", "bretmmanrock"
    ],
    fitness: [
        "kayla_itsines", "sommerray", "michelle_lewin", "jenselter", "ulissesworld",
        "simeonpanda", "serhibro", "casssmartin", "krissycela", "tammyhembrow",
        "ashleykfit", "anllela_sagra", "jeff_seid", "stevecook", "gymshark", "alphalete"
    ],
    travel: [
        "muradosmann", "jayalvarrez", "doyoutravel", "gypsea_lust", "alexisren",
        "chrisburkard", "beautifuldestinations", "passionpassport", "earthpix",
        "natgeotravel", "thebucketlistfamily", "funforlouis", "expertvagabond"
    ],
    food: [
        "jamieoliver", "gordongram", "buzzfeedtasty", "food52", "thefeedfeed",
        "loveandlemons", "minimalistbaker", "halfbakedharvest", "smittenkitchen",
        "bonappetitmag", "nytmcooking", "foodgod", "saltbae"
    ],
    tech: [
        "mkbhd", "unboxtherapy", "austinnotduncan", "ijustine", "linustech",
        "tldtoday", "uravgconsumer", "dave2d", "mrwhosetheboss", "supersaf"
    ],
    lifestyle: [
        "zoesugg", "alfiedeyes", "tanyaburr", "niomismart", "jimchapman",
        "emmachamberlain", "lizzakoshy", "daviddobrik", "caseyneistat"
    ],
    gaming: [
        "ninja", "pewdiepie", "pokimanelol", "jacksepticeye", "markiplier",
        "videogamedunkey", "shroud", "myth", "tfue", "timthetatman", "drdisrespect"
    ]
};

export function getDirectoryUsernames(query: string): string[] {
    // Normalize query
    const term = query.toLowerCase().replace(/[^a-z0-9]/g, "");

    // Direct match
    if (INFLUENCER_DIRECTORY[term]) {
        return INFLUENCER_DIRECTORY[term];
    }

    // Partial match
    for (const [key, list] of Object.entries(INFLUENCER_DIRECTORY)) {
        if (term.includes(key) || key.includes(term)) {
            return list;
        }
    }

    // Return a mix if no match
    return [
        ...INFLUENCER_DIRECTORY.fashion.slice(0, 2),
        ...INFLUENCER_DIRECTORY.travel.slice(0, 2),
        ...INFLUENCER_DIRECTORY.tech.slice(0, 2)
    ];
}
