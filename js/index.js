const getPerson = async () => {
  const cards = document.querySelectorAll("#team .team .card");
  if (!cards.length) return;

  try {
    const response = await fetch(
      "https://api.tvmaze.com/singlesearch/shows?q=the%20mentalist&embed=cast",
    );

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();
    const cast = (data._embedded?.cast ?? []).slice(0, cards.length);

    cast.forEach((item, index) => {
      const card = cards[index];
      const characterHeading = card.querySelector("h3");
      const actorLabel = card.querySelector(".card__actor");

      if (characterHeading && item.character?.name) {
        characterHeading.textContent = item.character.name;
      }

      if (actorLabel && item.person?.name) {
        actorLabel.textContent = item.person.name;
      }
    });
  } catch (error) {
    console.error("Ошибка загрузки актёрского состава:", error);
  }
};

getPerson();
