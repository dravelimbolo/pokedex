// Les 151 Pokémon, remplis par main.js au démarrage.
let allPokemons = [];

// Les critères de l'utilisateur : recherche et tri.
const criteria = {
  query: '',
  sort: 'number',
};

// Le Pokémon affiché dans la fiche.
let currentPokemon = null;

// Les éléments de la page utilisés par la liste.
const listElement = document.querySelector('#pokemon-list');
const listStatus = document.querySelector('#list-status');
const searchInput = document.querySelector('#search');
const sortButton = document.querySelector('#sort');

// Fabrique la carte d'un Pokémon (un <li>), sans l'ajouter à la page.
function createCard(pokemon) {
  const number = document.createElement('span');
  number.className = 'card-number';
  number.textContent = `#${pokemon.number}`;

  const image = document.createElement('img');
  image.className = 'card-image';
  image.src = pokemon.image;
  image.alt = '';
  image.width = 72;
  image.height = 72;
  image.loading = 'lazy';

  const name = document.createElement('span');
  name.className = 'card-name';
  name.textContent = pokemon.name;

  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.dataset.id = pokemon.id;
  card.append(number, image, name);

  const item = document.createElement('li');
  item.append(card);
  return item;
}

// Affiche les cartes des Pokémon reçus, ou un message s'il n'y en a aucun.
function renderList(pokemons) {
  listElement.replaceChildren(...pokemons.map(createCard));
  listStatus.textContent = pokemons.length === 0
    ? 'Aucun Pokémon ne correspond à votre recherche.'
    : '';
  listElement.querySelectorAll('.card').forEach((card) => {
    card.classList.toggle('card-in-team', isInTeam(Number(card.dataset.id)));
  });
}

// Minuscules et sans accents, pour comparer les textes.
function normalize(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

// Les Pokémon à afficher : filtrés par la recherche (nom ou numéro), puis triés.
function getVisiblePokemons() {
  const query = normalize(criteria.query.trim());
  const numberQuery = query.replace('#', '');
  const isNumberQuery = /^#?\d+$/.test(query);

  const found = allPokemons.filter((pokemon) => {
    if (query === '') {
      return true;
    }
    if (isNumberQuery) {
      return pokemon.number.includes(numberQuery);
    }
    return normalize(pokemon.name).includes(query);
  });

  if (criteria.sort === 'name') {
    return found.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }
  return found.sort((a, b) => a.id - b.id);
}

// Réaffiche la liste selon les critères actuels.
function refreshList() {
  renderList(getVisiblePokemons());
}

// Branche la recherche, le tri, le clic sur une carte et les flèches de la fiche.
function setupList() {
  searchInput.addEventListener('input', () => {
    criteria.query = searchInput.value;
    refreshList();
  });

  sortButton.addEventListener('click', () => {
    const byName = criteria.sort === 'number';
    criteria.sort = byName ? 'name' : 'number';
    sortButton.textContent = byName ? 'A' : '#';
    sortButton.dataset.sort = criteria.sort;
    sortButton.setAttribute('aria-label', byName ? 'Trier par numéro' : 'Trier par nom');
    refreshList();
  });

  listElement.addEventListener('click', (event) => {
    const card = event.target.closest('.card');
    if (!card) {
      return;
    }
    showDetail(Number(card.dataset.id));
  });

  document.querySelector('#detail-prev').addEventListener('click', () => {
    if (currentPokemon) {
      showDetail(currentPokemon.id - 1);
    }
  });
  document.querySelector('#detail-next').addEventListener('click', () => {
    if (currentPokemon) {
      showDetail(currentPokemon.id + 1);
    }
  });
}

// La pastille d'un type.
function createTypePill(type) {
  const pill = document.createElement('li');
  pill.className = 'type-pill';
  pill.dataset.type = type.key;
  pill.textContent = type.label;
  return pill;
}

// La ligne d'une statistique, avec sa barre.
function createStatRow(stat) {
  const label = document.createElement('span');
  label.className = 'stat-label';
  label.textContent = stat.label;

  const value = document.createElement('span');
  value.className = 'stat-value';
  value.textContent = String(stat.value).padStart(3, '0');

  const fill = document.createElement('span');
  fill.className = 'stat-fill';
  fill.style.width = `${Math.round((stat.value / 255) * 100)}%`;
  const bar = document.createElement('span');
  bar.className = 'stat-bar';
  bar.append(fill);

  const row = document.createElement('li');
  row.className = 'stat';
  row.append(label, value, bar);
  return row;
}

// Remplit et affiche la fiche d'un Pokémon.
function showDetail(id) {
  const pokemon = allPokemons.find((item) => item.id === id);
  if (!pokemon) {
    return;
  }
  currentPokemon = pokemon;

  document.querySelector('#detail-name').textContent = pokemon.name;
  document.querySelector('#detail-number').textContent = `#${pokemon.number}`;

  const image = document.querySelector('#detail-image');
  image.src = pokemon.image;
  image.alt = pokemon.name;

  document.querySelector('#detail-weight').textContent = pokemon.weight;
  document.querySelector('#detail-height').textContent = pokemon.height;
  document.querySelector('#detail-description').textContent = pokemon.description;
  document.querySelector('#detail-abilities').textContent = pokemon.abilities.join('\n');

  document.querySelector('#view-detail').dataset.type = pokemon.types[0].key;

  document.querySelector('#detail-types').replaceChildren(...pokemon.types.map(createTypePill));
  document.querySelector('#detail-stats').replaceChildren(...pokemon.stats.map(createStatRow));

  const ids = allPokemons.map((item) => item.id);
  document.querySelector('#detail-prev').disabled = pokemon.id === Math.min(...ids);
  document.querySelector('#detail-next').disabled = pokemon.id === Math.max(...ids);

  updateTeamButton(pokemon);
  showView('detail');
}
