import type { QueryClient } from "@tanstack/react-query";
import type { FetchResponse } from "./http-service";
import type { Game } from "@/entities/Game";
import type { Genre } from "@/entities/Genre";
import type { Platform } from "@/entities/Platform";
import HttpService from "./http-service";

const gameService = new HttpService<Game>("/games");

let fetchedGamesCache: Game[] | null = null;

async function getPopularGames(): Promise<Game[]> {
  if (fetchedGamesCache) return fetchedGamesCache;

  try {
    const data = await gameService.getAll({
      params: { ordering: "-rating", page_size: 20 },
      timeout: 5000,
    });
    fetchedGamesCache = data.results;
    return data.results;
  } catch {
    return [];
  }
}

export async function extractChatContext(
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

  const cachedGames = queryClient
    .getQueriesData<{
      pages: FetchResponse<Game>[];
      pageParams: number[];
    }>({ queryKey: ["games"], exact: false })
    .flatMap(([, data]) =>
      data?.pages?.flatMap((p) => p.results) ?? [],
    );

  const popularGames = await getPopularGames();
  const allGames = mergeByName(cachedGames, popularGames);

  if (allGames.length) {
    const gameList = allGames
      .slice(0, 40)
      .map(
        (g) =>
          `"${g.name}" (metacritic: ${g.metacritic ?? "N/A"}, genres: ${g.genres?.map((gen) => gen.name).join(", ") ?? "N/A"})`,
      )
      .join("; ");

    parts.push(
      `The Game Hub database includes these titles (top-rated, from the RAWG API): ${gameList}.`,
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
