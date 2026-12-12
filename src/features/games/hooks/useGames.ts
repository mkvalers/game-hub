
import { useInfiniteQuery } from '@tanstack/react-query';
import HttpService, { FetchResponse } from '@/shared/services/http-service';
import ms from 'ms';
import useGameQueryStore from '@/features/games/stores/useGameQueryStore';
import { Game } from '@/features/games/entities/Game';

const gameService = new HttpService<Game>('/games');

const useGames = () => {
    const platform = useGameQueryStore(s => s.gameQuery.platform?.id);
    const genre = useGameQueryStore(s => s.gameQuery.genre?.id);
    const sortOrder = useGameQueryStore(s => s.gameQuery.sortOrder?.value);
    const search = useGameQueryStore(s => s.gameQuery.searchInput);

    return useInfiniteQuery<FetchResponse<Game>, Error>({
        queryKey: ['games', {platform, genre, sortOrder, search}].filter(Boolean),
        queryFn: ({pageParam = 1, signal,}) => gameService.getAll({
                            params: {
                                genres: genre,
                                platforms: platform,
                                ordering: sortOrder,
                                search: search,
                                page: pageParam
                            },
                            signal
                        }),
        staleTime: ms("24h"),
        // keepPreviousData: true,
        getNextPageParam: (lastPage, allPages) => {
            return lastPage.next ? allPages.length + 1 : undefined;
        }
    })
}
export default useGames;