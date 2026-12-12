import { useQuery } from "@tanstack/react-query";
import HttpService from "@/shared/services/http-service";
import ms from 'ms';
import { Genre } from "@/features/games/entities/Genre";

const genreService = new HttpService<Genre>('/genres');

const useGenres = () => {
    return useQuery({
        queryKey: ["genres"],
        queryFn: genreService.getAll,
        staleTime: ms("24h"),
    });
}

export default useGenres