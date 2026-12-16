const STORAGE_KEY = "sienna-plants-list";
const plants = loadPlants();

function loadPlants() {
    try {
        const savedPlants = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        if (!Array.isArray(savedPlants) || !savedPlants.every((plant) => (
            plant && typeof plant.name === "string" && typeof plant.condition === "string"
        ))) {
            throw new Error("Saved plant data has an unexpected format.");
        }
        return savedPlants;
    } catch (error) {
        console.error("Could not load saved plants.", error);
        return [];
    }
}

function savePlants() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(plants));
    } catch (error) {
        console.error("Could not save plants.", error);
    }
}

function add() {
    const plantList = document.querySelector("#plant-list");
    plantList.replaceChildren();
    plantList.hidden = true;

    const inputSpace = document.querySelector(".inputSpace");
    const existingForm = inputSpace.querySelector(".plant-form");

    if (existingForm) {
        existingForm.querySelector('input[name="plant"]').focus();
        return;
    }

    const form = document.createElement("form");
    form.className = "plant-form";

    const plantLabel = document.createElement("label");
    plantLabel.htmlFor = "plant-name";
    plantLabel.textContent = "Plant Name: ";

    const plantInput = document.createElement("input");
    plantInput.type = "text";
    plantInput.name = "plant";
    plantInput.id = "plant-name";
    plantInput.placeholder = "Enter a plant name";
    plantInput.required = true;

    const conditionLabel = document.createElement("label");
    conditionLabel.htmlFor = "watering-condition";
    conditionLabel.textContent = "Watering Condition: ";

    const conditionInput = document.createElement("input");
    conditionInput.type = "text";
    conditionInput.name = "wateringCondition";
    conditionInput.id = "watering-condition";
    conditionInput.placeholder = "e.g., 1-2 days, when soil dry";
    conditionInput.required = true;

    const submitButton = document.createElement("button");
    submitButton.type = "submit";
    submitButton.className = "btn add";
    submitButton.textContent = "Add to Plants";

    form.append(
        plantLabel,
        plantInput,
        document.createElement("br"),
        conditionLabel,
        conditionInput,
        document.createElement("br"),
        submitButton,
    );
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        plantInput.value = plantInput.value.trim();
        conditionInput.value = conditionInput.value.trim();
        if (!form.reportValidity()) return;

        plants.push({
            name: plantInput.value,
            condition: conditionInput.value,
        });
        savePlants();
        form.remove();

        if (!document.querySelector("#plant-list").hidden) {
            renderPlants();
        }
    });

    inputSpace.appendChild(form);
    plantInput.focus();
}

function viewPlants() {
    const form = document.querySelector(".inputSpace .plant-form");
    if (form) form.remove();

    const plantList = document.querySelector("#plant-list");
    plantList.hidden = false;
    renderPlants();
}

function renderPlants() {
    const plantList = document.querySelector("#plant-list");

    if (plants.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No plants added yet.";
        plantList.replaceChildren(emptyMessage);
        return;
    }

    plantList.replaceChildren(...plants.map((plant, index) => {
        const card = document.createElement("article");
        card.className = "plant-card";

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-plant";
        removeButton.textContent = "×";
        removeButton.setAttribute("aria-label", `Remove ${plant.name}`);
        removeButton.addEventListener("click", () => {
            plants.splice(index, 1);
            savePlants();
            renderPlants();
        });

        const name = document.createElement("h2");
        name.textContent = plant.name;

        const condition = document.createElement("p");
        condition.textContent = `Watering condition: ${plant.condition}`;

        card.append(removeButton, name, condition);
        return card;
    }));
}