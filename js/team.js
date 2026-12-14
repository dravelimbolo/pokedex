// Taille maximale de l'équipe.
const TEAM_MAX = 6;

// Les id des membres, dans l'ordre d'ajout.
let team = [];

// Ce Pokémon est-il dans l'équipe ?
function isInTeam(id) {
  return team.includes(id);
}

// Retire un Pokémon de l'équipe.
function removeFromTeam(id) {
  team = team.filter((memberId) => memberId !== id);
}

// Ajoute un Pokémon si c'est permis, et renvoie { ok, message }.
function addToTeam(id) {
  const pokemon = allPokemons.find((item) => item.id === id);
  const name = pokemon ? pokemon.name : 'Ce Pokémon';

  if (isInTeam(id)) {
    return { ok: false, message: `${name} est déjà dans votre équipe.` };
  }
  if (team.length >= TEAM_MAX) {
    return { ok: false, message: `Équipe complète (${TEAM_MAX}/${TEAM_MAX}) : retirez un Pokémon depuis Mon équipe.` };
  }
  team.push(id);
  return { ok: true, message: `${name} rejoint votre équipe !` };
}

// Affiche un message sous le bouton de la fiche (caché s'il est vide).
function showDetailMessage(text) {
  const message = document.querySelector('#detail-message');
  message.textContent = text;
  message.hidden = text === '';
}

// Met le bouton de la fiche dans le bon état : ajouter, retirer ou équipe pleine.
function updateTeamButton(pokemon) {
  const button = document.querySelector('#team-toggle');

  button.classList.remove('button-outline');
  button.disabled = false;
  button.textContent = "Ajouter à l'équipe";
  showDetailMessage('');

  if (isInTeam(pokemon.id)) {
    button.textContent = "Dans l'équipe · Retirer";
    button.classList.add('button-outline');
  } else if (team.length >= TEAM_MAX) {
    button.disabled = true;
    showDetailMessage(`Équipe complète (${TEAM_MAX}/${TEAM_MAX}) : retirez un Pokémon depuis Mon équipe.`);
  }
}

// Redessine tout ce qui dépend de l'équipe : compteurs, cartes, emplacements, résumé.
function renderTeam() {
  document.querySelector('#team-count').textContent = team.length;
  document.querySelector('#team-count-badge').textContent = team.length;

  document.querySelectorAll('.card').forEach((card) => {
    card.classList.toggle('card-in-team', isInTeam(Number(card.dataset.id)));
  });

  document.querySelector('#team-form button').disabled = team.length === 0;

  const members = team
    .map((id) => allPokemons.find((pokemon) => pokemon.id === id))
    .filter((pokemon) => pokemon !== undefined);
  const slots = members.map(createSlot);
  while (slots.length < TEAM_MAX) {
    slots.push(createEmptySlot());
  }
  document.querySelector('#team-slots').replaceChildren(...slots);

  renderSummary(members);
}

// Branche le bouton de la fiche et les boutons × de « Mon équipe ».
function setupTeam() {
  document.querySelector('#team-toggle').addEventListener('click', () => {
    if (!currentPokemon) {
      return;
    }
    if (isInTeam(currentPokemon.id)) {
      removeFromTeam(currentPokemon.id);
      renderTeam();
      updateTeamButton(currentPokemon);
      return;
    }
    const result = addToTeam(currentPokemon.id);
    renderTeam();
    updateTeamButton(currentPokemon);
    showDetailMessage(result.message);
  });

  document.querySelector('#team-slots').addEventListener('click', (event) => {
    const remove = event.target.closest('.slot-remove');
    if (!remove) {
      return;
    }
    removeFromTeam(Number(remove.dataset.id));
    renderTeam();
  });

  document.querySelector('#team-form').addEventListener('submit', (event) => {
    event.preventDefault();
  });

  renderTeam();
}

// L'emplacement d'un membre de l'équipe.
function createSlot(pokemon) {
  const image = document.createElement('img');
  image.className = 'slot-image';
  image.src = pokemon.image;
  image.alt = '';
  image.width = 40;
  image.height = 40;

  const number = document.createElement('span');
  number.className = 'slot-number';
  number.textContent = `#${pokemon.number}`;

  const name = document.createElement('span');
  name.className = 'slot-name';
  name.textContent = pokemon.name;

  const type = document.createElement('span');
  type.className = 'slot-type type-pill';
  type.textContent = pokemon.types[0].label;
  type.dataset.type = pokemon.types[0].key;

  const text = document.createElement('span');
  text.className = 'slot-text';
  text.append(number, name, type);

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'slot-remove';
  remove.textContent = '×';
  remove.dataset.id = pokemon.id;
  remove.setAttribute('aria-label', `Retirer ${pokemon.name} de l'équipe`);

  const slot = document.createElement('li');
  slot.className = 'slot';
  slot.append(image, text, remove);
  return slot;
}

// Un emplacement libre.
function createEmptySlot() {
  const slot = document.createElement('li');
  slot.className = 'slot slot-empty';
  slot.textContent = 'Emplacement libre';
  return slot;
}

// Le résumé de l'équipe : types couverts et moyenne des statistiques.
function renderSummary(members) {
  const summary = document.querySelector('#team-summary');

  if (members.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'summary-empty';
    empty.textContent = 'Ajoutez des Pokémon depuis leur fiche : le résumé apparaîtra ici.';
    summary.replaceChildren(empty);
    return;
  }

  const seen = [];
  const types = members
    .flatMap((pokemon) => pokemon.types)
    .filter((type) => {
      if (seen.includes(type.key)) {
        return false;
      }
      seen.push(type.key);
      return true;
    });
  const typesList = document.createElement('ul');
  typesList.className = 'summary-types';
  typesList.append(...types.map(createTypePill));

  const totals = members.map((pokemon) => pokemon.stats.reduce((sum, stat) => sum + stat.value, 0));
  const average = Math.round(totals.reduce((sum, total) => sum + total, 0) / members.length);
  const strong = document.createElement('strong');
  strong.textContent = average;
  const text = document.createElement('p');
  text.className = 'summary-empty';
  text.append('Moyenne du total des statistiques : ', strong);

  summary.replaceChildren(typesList, text);
}
