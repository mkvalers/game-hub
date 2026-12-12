import { Input, InputGroup } from "@chakra-ui/react";
import { useEffect, useRef } from "react";
import { BsSearch } from "react-icons/bs";
import useGameQueryStore from "@/features/games/stores/useGameQueryStore";
import useDebouncedCallback from "@/shared/hooks/useDebouncedCallback";
import { useNavigate } from "react-router-dom";

const SearchInput = () => {
  const searchInput = useGameQueryStore((s) => s.setSearchInput);
  const searchValue = useGameQueryStore((s) => s.gameQuery.searchInput);
  const setSelectedGenre = useGameQueryStore((s) => s.setGenre);
  const setSelectedPlatform = useGameQueryStore((s) => s.setPlatform);
  const setSortOrder = useGameQueryStore((s) => s.setSortOrder);

  const ref = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();

  const debouncedSearch = useDebouncedCallback((value: string) => {
    navigate("/");
    searchInput(value);
  }, 500);

  useEffect(() => {
    if (ref.current && searchValue && ref.current.value !== searchValue) {
      ref.current.value = searchValue;
    }
  }, [searchValue]);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        debouncedSearch.cancel();
        if (ref.current) searchInput(ref.current.value);
      }}
    >
      <InputGroup startElement={<BsSearch />}>
        <Input
          ref={ref}
          borderRadius={20}
          placeholder="Search games..."
          variant="subtle"
          fontSize={{ base: "15px" }}
          overflow="hidden"
          textOverflow="ellipsis"
          onChange={(e) => {
            debouncedSearch(e.target.value);
            setSelectedGenre(null);
            setSelectedPlatform(null);
            setSortOrder(null);
          }}
        />
      </InputGroup>
    </form>
  );
};

export default SearchInput;
