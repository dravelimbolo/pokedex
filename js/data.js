// Adresse du jeu de données (copie locale possible : 'data/', avec un serveur local).
const DATA_URL = 'https://mickaellambert-training.github.io/pokedex-data/';

// Libellés français des statistiques.
const STAT_LABELS = {
  hp: 'PV',
  attack: 'ATQ',
  defense: 'DÉF',
  'special-attack': 'ATQ SPÉ',
  'special-defense': 'DÉF SPÉ',
  speed: 'VIT',
};

// 7 -> "007"
function formatNumber(id) {
  return String(id).padStart(3, '0');
}

// Le nom français, ou "" s'il n'existe pas.
function getFrenchName(names) {
  const french = names.find((entry) => entry.language === 'fr');
  return french ? french.name : '';
}

// L'adresse de l'illustration officielle.
function getImage(sprites) {
  return sprites.other['official-artwork'].front_default;
}

// Décimètres -> "0,5 m"
function formatHeight(decimeters) {
  return `${(decimeters / 10).toFixed(1).replace('.', ',')} m`;
}

// Hectogrammes -> "9,0 kg"
function formatWeight(hectograms) {
  return `${(hectograms / 10).toFixed(1).replace('.', ',')} kg`;
}

// La dernière description française, sur une seule ligne.
function getDescription(descriptions) {
  const french = descriptions.filter((entry) => entry.language === 'fr');
  const latest = french[french.length - 1];
  if (!latest) return '';
  return latest.flavor_text.replace(/\s+/g, ' ').trim();
}

// Les types au format { key, label }, avec le libellé français.
function getTypes(rawTypes, typesList) {
  return rawTypes.map((rawType) => {
    const type = typesList.find((item) => item.name === rawType.type);
    return { key: rawType.type, label: type.names.fr };
  });
}

// Les noms français des capacités.
function getAbilities(rawAbilities, abilitiesList) {
  return rawAbilities.map((rawAbility) => {
    const ability = abilitiesList.find((item) => item.name === rawAbility.ability);
    return ability.names.fr;
  });
}

// Les statistiques au format { key, label, value }.
function getStats(rawStats) {
  return rawStats.map((rawStat) => ({
    key: rawStat.stat,
    label: STAT_LABELS[rawStat.stat],
    value: rawStat.base_stat,
  }));
}

// Assemble un Pokémon propre à partir d'un Pokémon brut.
function toPokemon(rawPokemon, typesList, abilitiesList) {
  return {
    id: rawPokemon.id,
    number: formatNumber(rawPokemon.id),
    name: getFrenchName(rawPokemon.names),
    types: getTypes(rawPokemon.types, typesList),
    height: formatHeight(rawPokemon.height),
    weight: formatWeight(rawPokemon.weight),
    abilities: getAbilities(rawPokemon.abilities, abilitiesList),
    description: getDescription(rawPokemon.flavor_text_entries),
    image: getImage(rawPokemon.sprites),
    stats: getStats(rawPokemon.stats),
  };
}

// Télécharge un fichier JSON, et lance une erreur si la réponse n'est pas bonne.
async function fetchJson(fileName) {
  const response = await fetch(DATA_URL + fileName);
  if (!response.ok) {
    throw new Error(`Impossible de charger ${fileName} (HTTP ${response.status})`);
  }
  return await response.json();
}

// Charge les trois fichiers et renvoie les 151 Pokémon propres.
async function loadPokedex() {
  const rawPokemons = await fetchJson('pokemons.json');
  const typesList = await fetchJson('types.json');
  const abilitiesList = await fetchJson('abilities.json');
  return rawPokemons.map((rawPokemon) => toPokemon(rawPokemon, typesList, abilitiesList));
}
