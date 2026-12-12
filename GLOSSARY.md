# Game Hub

Game Hub is a game discovery app: users browse and filter a catalog of video games, and can ask a game-scoped chat assistant for recommendations.

## Language

### Games

**Critic Score**:
A game's Metacritic score, aggregated from professional reviews.
_Avoid_: Popularity, metacritic rating

**User Rating**:
A game's average rating from RAWG users.
_Avoid_: Popularity, average rating

**Top-rated Games**:
The games with the highest User Rating across the whole catalog, regardless of the current filters.
_Avoid_: Popular games

### Chat

**Chat Context**:
A plain-text snapshot of what Game Hub knows right now (genres, platforms, and a list of known games) that goes along with a chat request so the assistant's answers stay grounded in the catalog.
_Avoid_: RAG, RAG context, retrieval
