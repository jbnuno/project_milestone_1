const projectToggle = document.querySelector("#project-details-toggle");
const projectList = document.querySelector("#project-list");

projectToggle.addEventListener("click", () => {
    const isExpanded = projectToggle.getAttribute("aria-expanded") === "true";
    projectToggle.setAttribute("aria-expanded", String(!isExpanded));
    projectList.hidden = isExpanded;
    projectToggle.textContent = isExpanded
        ? "Show project details"
        : "Hide project details";
});

const pokemonButton = document.querySelector("#fetch-pokemon");
const pokemonStatus = document.querySelector("#pokemon-status");
const pokemonDetails = document.querySelector("#pokemon-details");
const pokemonTypeColors = {
    normal: "#b9b79b",
    fire: "#e9915d",
    water: "#82a9e8",
    electric: "#e8cb63",
    grass: "#8fbd73",
    ice: "#9bcac8",
    fighting: "#d67a72",
    poison: "#b27aaf",
    ground: "#d2b778",
    flying: "#a99cdb",
    psychic: "#e28aa7",
    bug: "#a9b866",
    rock: "#b8a76a",
    ghost: "#8c7aa8",
    dragon: "#8b83cb",
    dark: "#8b786d",
    steel: "#aeb7c2",
    fairy: "#d79dbd",
};

function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

function getBaseStat(pokemon, statName) {
    const value = pokemon.stats.find((entry) => entry.stat?.name === statName)?.base_stat;
    if (!Number.isFinite(value)) {
        throw new Error(`The API response did not include a valid ${statName} stat.`);
    }

    return value;
}

pokemonButton.addEventListener("click", async () => {
    pokemonButton.disabled = true;
    pokemonButton.textContent = "Fetching...";
    pokemonStatus.textContent = "Fetching a Pokemon card...";

    try {
        const pokemonId = Math.floor(Math.random() * 1025) + 1;
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonId}`);
        if (!response.ok) {
            throw new Error(`The API responded with status ${response.status}.`);
        }

        const pokemon = await response.json();
        if (
            typeof pokemon.name !== "string"
            || !Number.isInteger(pokemon.id)
            || !Array.isArray(pokemon.types)
            || !Array.isArray(pokemon.stats)
            || !pokemon.sprites
        ) {
            throw new Error("The API returned Pokemon data in an unexpected format.");
        }

        const name = capitalize(pokemon.name);
        const types = pokemon.types.map((entry) => entry.type?.name);
        if (types.length === 0 || types.some((type) => typeof type !== "string")) {
            throw new Error("The API response did not include a valid Pokemon type.");
        }

        const image = pokemonDetails.querySelector("#pokemon-image");
        const imageUrl = pokemon.sprites.other?.["official-artwork"]?.front_default
            || pokemon.sprites.front_default;
        if (imageUrl) {
            image.src = imageUrl;
            image.alt = `${name} official artwork`;
            image.hidden = false;
        } else {
            image.removeAttribute("src");
            image.alt = `Artwork unavailable for ${name}.`;
            image.hidden = true;
        }

        pokemonDetails.querySelector("#pokemon-number").textContent =
            String(pokemon.id).padStart(3, "0");
        pokemonDetails.querySelector("#pokemon-name").textContent = name;
        pokemonDetails.querySelector("#pokemon-types").textContent =
            types.map(capitalize).join(" / ");
        pokemonDetails.querySelector("#pokemon-hp").textContent =
            getBaseStat(pokemon, "hp");
        pokemonDetails.querySelector("#pokemon-attack").textContent =
            getBaseStat(pokemon, "attack");
        pokemonDetails.querySelector("#pokemon-defense").textContent =
            getBaseStat(pokemon, "defense");
        pokemonDetails.querySelector("#pokemon-speed").textContent =
            getBaseStat(pokemon, "speed");
        pokemonDetails.querySelector("#pokemon-measurements").textContent =
            `Height ${pokemon.height / 10} m  |  Weight ${pokemon.weight / 10} kg`;
        pokemonDetails.style.setProperty(
            "--pokemon-type-color",
            pokemonTypeColors[types[0]] || "#7e9b86"
        );
        pokemonDetails.hidden = false;
        pokemonStatus.textContent = `${name} card loaded.`;
    } catch (error) {
        console.error("Unable to fetch a Pokemon card.", error);
        pokemonStatus.textContent = error instanceof Error
            ? `Unable to fetch a Pokemon card. ${error.message}`
            : "Unable to fetch a Pokemon card. Please try again.";
    } finally {
        pokemonButton.disabled = false;
        pokemonButton.textContent = "Fetch another Pokemon";
    }
});
