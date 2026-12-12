import type { QueryClient } from "@tanstack/react-query";
import type { FetchResponse } from "@/shared/services/http-service";
import type { Game } from "@/features/games/entities/Game";
import type { Genre } from "@/features/games/entities/Genre";
import type { Platform } from "@/features/games/entities/Platform";
import HttpService from "@/shared/services/http-service";
import { getCachedGames } from "@/features/games/services/cached-games";

const gameService = new HttpService<Game>("/games");

let topRatedGamesCache: Game[] | null = null;

/** The catalog's Top-rated Games, fetched once per session. */
async function getTopRatedGames(): Promise<Game[]> {
  if (topRatedGamesCache) return topRatedGamesCache;

  try {
    const data = await gameService.getAll({
      params: { ordering: "-rating", page_size: 20 },
      timeout: 5000,
    });
    topRatedGamesCache = data.results;
    return data.results;
  } catch {
    return [];
  }
}

/** Builds the Chat Context: a plain-text snapshot of genres, platforms and known games. */
export async function buildChatContext(
  queryClient: QueryClient,
): Promise<string> {
  const parts: string[] = [];

  const genres = queryClient.getQueryData<FetchResponse<Genre>>(["genres"]);
  if (genres?.results?.length) {
    parts.push(
      `Genres: ${genres.results.map((g) => g.name).join(", ")}.`,
    );
  }

  const platforms = queryClient.getQueryData<FetchResponse<Platform>>([
    "platforms",
  ]);
  if (platforms?.results?.length) {
    parts.push(
      `Platforms: ${platforms.results.map((p) => p.name).join(", ")}.`,
    );
  }

  const cachedGames = getCachedGames(queryClient);
  const topRatedGames = await getTopRatedGames();
  const allGames = mergeByName(cachedGames, topRatedGames);

  if (allGames.length) {
    const gameList = allGames
      .slice(0, 40)
      .map(
        (g) =>
          `"${g.name}" (critic score: ${g.metacritic ?? "N/A"}, genres: ${g.genres?.map((gen) => gen.name).join(", ") ?? "N/A"})`,
      )
      .join("; ");

    parts.push(
      `The Game Hub database includes these titles (games the user has browsed, then top-rated games, from the RAWG API): ${gameList}.`,
    );
  }

  return parts.join(" ");
}

function mergeByName(a: Game[], b: Game[]): Game[] {
  const seen = new Set(a.map((g) => g.name.toLowerCase()));
  for (const game of b) {
    if (!seen.has(game.name.toLowerCase())) {
      a.push(game);
      seen.add(game.name.toLowerCase());
    }
  }
  return a;
}
