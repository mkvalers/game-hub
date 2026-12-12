import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import type { FetchResponse } from "@/shared/services/http-service";
import type { Game } from "@/features/games/entities/Game";

/**
 * Every game already loaded by the game list, across all filter combinations.
 * Owns knowledge of the ["games", ...] query key and its paginated cache shape.
 */
export function getCachedGames(queryClient: QueryClient): Game[] {
  return queryClient
    .getQueriesData<InfiniteData<FetchResponse<Game>>>({
      queryKey: ["games"],
      exact: false,
    })
    .flatMap(([, data]) => data?.pages.flatMap((page) => page.results) ?? []);
}
