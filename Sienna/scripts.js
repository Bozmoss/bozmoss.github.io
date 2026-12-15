const STORAGE_KEY = 'sienna-plant-corner-plants';
const plantGrid = document.querySelector('#plant-grid');
const plantCount = document.querySelector('#plant-count');
const plantForm = document.querySelector('#plant-form');
const lastWateredInput = plantForm.elements.lastWatered;

const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);
lastWateredInput.value = localToday;
lastWateredInput.max = localToday;

let plants = loadPlants();

function loadPlants() {
  try {
    const savedPlants = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(savedPlants) ? savedPlants : [];
  } catch (error) {
    console.error('Could not load saved plants.', error);
    return [];
  }
}

function savePlants() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plants));
  } catch (error) {
    console.error('Could not save plants.', error);
  }
}

function daysSince(dateString) {
  const now = new Date();
  const [year, month, day] = dateString.split('-').map(Number);
  const wateredAt = Date.UTC(year, month - 1, day);
  const todayAt = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.floor((todayAt - wateredAt) / 86400000));
}

function formatWaterStatus(plant) {
  const days = daysSince(plant.lastWatered);
  const remaining = Number(plant.interval) - days;

  if (remaining <= 0) {
    return { text: 'Ready for a drink', due: true };
  }

  if (days === 0) {
    return { text: 'Watered today', due: false };
  }

  return {
    text: `Water in ${remaining} ${remaining === 1 ? 'day' : 'days'}`,
    due: false,
  };
}

function renderPlants() {
  plantCount.textContent = plants.length;

  if (plants.length === 0) {
    plantGrid.innerHTML = '<p class="empty-state">Your garden is waiting for its first leafy friend. Add a plant below to get started.</p>';
    return;
  }

  plantGrid.replaceChildren(
    ...plants.map((plant) => {
      const card = document.createElement('article');
      card.className = 'plant-card';

      const top = document.createElement('div');
      top.className = 'plant-card-top';
      const icon = document.createElement('span');
      icon.className = 'plant-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '🌿';
      const removeButton = document.createElement('button');
      removeButton.className = 'delete-button';
      removeButton.type = 'button';
      removeButton.dataset.remove = plant.id;
      removeButton.setAttribute('aria-label', `Remove ${plant.name}`);
      removeButton.textContent = '×';
      top.append(icon, removeButton);

      const name = document.createElement('h3');
      name.textContent = plant.name;
      const meta = document.createElement('p');
      meta.className = 'plant-meta';
      meta.textContent = `Water every ${plant.interval} ${plant.interval === 1 ? 'day' : 'days'}`;

      const bottom = document.createElement('div');
      bottom.className = 'plant-card-bottom';
      const status = document.createElement('span');
      const watering = formatWaterStatus(plant);
      status.className = `water-status${watering.due ? ' due' : ''}`;
      status.textContent = watering.text;
      const waterButton = document.createElement('button');
      waterButton.className = 'water-button';
      waterButton.type = 'button';
      waterButton.dataset.water = plant.id;
      waterButton.textContent = 'Watered today';
      bottom.append(status, waterButton);

      card.append(top, name, meta, bottom);
      return card;
    }),
  );
}

plantForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(plantForm);

  plants.push({
    id: crypto.randomUUID(),
    name: formData.get('name').trim(),
    interval: Number(formData.get('interval')),
    lastWatered: formData.get('lastWatered'),
  });

  savePlants();
  renderPlants();
  plantForm.reset();
  plantForm.elements.interval.value = '7';
  lastWateredInput.value = localToday;
});

plantGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  if (button.dataset.water) {
    plants = plants.map((plant) => (
      plant.id === button.dataset.water
        ? { ...plant, lastWatered: localToday }
        : plant
    ));
  } else if (button.dataset.remove) {
    plants = plants.filter((plant) => plant.id !== button.dataset.remove);
  } else {
    return;
  }

  savePlants();
  renderPlants();
});

renderPlants();
