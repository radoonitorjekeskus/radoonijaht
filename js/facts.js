export const levelFacts = {
  house_slab: { briefing: 'K15', statement: 'rules_slab', correct: false, explanation: 'K4' },
  house_crawl: { briefing: 'K6', statement: 'rules_crawl', correct: false, explanation: 'K7' },
  house_basement: { briefing: 'K8', statement: 'rules_basement', correct: true, explanation: 'K9' },
  workplace_basement: {
    briefing: 'K10', statement: 'rules_workplace', correct: true, explanation: 'K10', result: 'K12',
  },
};

export const hazardFacts = {
  s1_slab_crack: ['K4', 'K5'],
  s1_expansion_joint: ['K4'],
  s2_blocked_vents: ['K6'],
  s2c_one_side_vents: ['K6'],
  s2_drilled_well: ['K14'],
};

export const passiveFixes = new Set(['s2_blocked_vents', 's2_wall_crack', 's2_sump_pit', 's2b_stair_door']);

export const factSources = {
  K1: ['indoor', 'workplace', 'euratom'],
  K4: ['evs'],
  K5: ['evs'],
  K6: ['evs'],
  K7: ['evs'],
  K8: ['evs'],
  K9: ['evs'],
  K10: ['workplace', 'workplaceAnnex'],
  K12: ['workplace'],
  K13: ['workplace', 'ram'],
  K14: ['water', 'euratomWater'],
  K15: ['atlas'],
  K16: ['evs'],
  K17: ['radiationAct'],
  K18: ['plan', 'euratom'],
  K19: ['plan', 'atlas'],
  soilClasses: ['atlas'],
  who: ['who'],
};

export const sources = {
  indoor: 'https://www.riigiteataja.ee/akt/105032019026.pdf',
  workplace: 'https://www.riigiteataja.ee/akt/126072024005.pdf',
  workplaceAnnex: 'https://www.riigiteataja.ee/aktilisa/1260/7202/4005/KKM_m28_lisa.pdf',
  water: 'https://www.riigiteataja.ee/akt/126092019002?leiaKehtiv',
  radiationAct: 'https://www.riigiteataja.ee/et/akt/KiS',
  euratom: 'https://eur-lex.europa.eu/eli/dir/2013/59/oj',
  euratomWater: 'https://eur-lex.europa.eu/eli/dir/2013/51/oj',
  evs: 'https://www.evs.ee/en/evs-840-2023',
  environment: 'https://keskkonnaamet.ee/keskkonnakasutus-kiirgus/kiirgus/radoon',
  plan: 'https://kliimaministeerium.ee/media/1330/download',
  ram: 'https://keskkonnaamet.ee/sites/default/files/documents/2021-07/Radooni%20aktiivsuskontsentratsiooni%20m%C3%B5%C3%B5tmine%20(RAM%202016)_0.pdf',
  atlas: 'https://kliimaministeerium.ee/sites/default/files/documents/2021-07/Eesti%20pinnase%20radooniriski%20ja%20looduskiirguse%20atlas.pdf',
  dwellings: 'https://www.stralsakerhetsmyndigheten.se/contentassets/046811b6d3be4266b2c0e3f681b172bc/200316--radon-in-estonian-dwellings.-results-from-a-national-radon-survey',
  map: 'https://www.stralsakerhetsmyndigheten.se/publikationer/rapporter/stralskydd/2005/200516/',
  geology: 'https://www.egt.ee/uuringud-ja-projektid/keskkonnageoloogia/radooniuuringud-vaheuuritud-omavalitsustes',
  university: 'https://radooniuuring.ut.ee/wp-content/uploads/sites/549/Rn_l6pparuanne_2024_2025_final.pdf',
  uk: 'https://www.gov.uk/guidance/reducing-radon-levels-in-your-home',
  who: 'https://www.who.int/publications/i/item/9789241547673',
};

export const sourceGroups = {
  regulations: ['indoor', 'workplace', 'workplaceAnnex', 'water', 'radiationAct', 'euratom', 'euratomWater'],
  guidance: ['evs', 'environment', 'plan', 'ram', 'atlas', 'dwellings', 'map', 'geology', 'university', 'uk', 'who'],
};

export const sourcePageFacts = ['K1', 'K13', 'K17', 'K18', 'K19', 'soilClasses', 'who'];
