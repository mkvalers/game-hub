import { SortOrder } from "@/features/games/entities/SortOrder";
import { Genre } from "@/features/games/entities/Genre";
import { Platform } from "@/features/games/entities/Platform";
import { create } from "zustand";

interface GameQuery {
  genre?: Genre | null;
  platform?: Platform  | null;
  sortOrder?: SortOrder  | null;
  searchInput?: string  | null;
}

interface GameQueryStore {
  gameQuery: GameQuery;
  setGenre: (genre: Genre | null) => void;
  setPlatform: (platform: Platform | null) => void;
  setSortOrder: (sortOrder: SortOrder | null) => void;
  setSearchInput: (searchInput: string | null) => void;
}

const useGameQueryStore = create<GameQueryStore>(set => ({
    gameQuery: {},
    setGenre: (genre?: Genre | null) => set(store => ({
      gameQuery: {
        ...store.gameQuery, genre
      }
    })),
    setPlatform: (platform: Platform | null) => set(store => ({
      gameQuery: {
        ...store.gameQuery, platform
      }
    })),
    setSortOrder: (sortOrder: SortOrder | null) => set(store => ({
      gameQuery: {
        ...store.gameQuery, sortOrder
      }
    })),
    setSearchInput: (searchInput: string | null) => set(store => ({
      gameQuery: {
        ...store.gameQuery, searchInput
      }
    }))
}))

export default useGameQueryStore;