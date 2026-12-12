import useGameQueryStore from "@/features/games/stores/useGameQueryStore";
import { Text, Box, Menu, Button, Portal } from "@chakra-ui/react";
import { BsChevronDown } from "react-icons/bs";
import { SORT_ORDERS } from "@/features/games/entities/SortOrder";

const SortSelector = () => {
  const selectedSortOrder = useGameQueryStore((s) => s.gameQuery.sortOrder);
  const setSelectedSortOrder = useGameQueryStore((s) => s.setSortOrder);

  return (
    <Box>
      <Menu.Root
        onSelect={(details) => {
          const sort = SORT_ORDERS.find((s) => s.value === details.value);
          if (sort) setSelectedSortOrder(sort);
        }}
      >
        <Menu.Trigger asChild>
          <Button variant="subtle" width="100%">
            <Text
              overflow="hidden"
              textOverflow="ellipsis"
            >{`Sort By: ${selectedSortOrder?.label ?? "Relevance"}`}</Text>
            <BsChevronDown />
          </Button>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content>
              {SORT_ORDERS.map((sortOrderOption, index) => (
                <Menu.Item
                  key={index}
                  onClick={() => setSelectedSortOrder(sortOrderOption)}
                  value={sortOrderOption.value}
                >
                  {sortOrderOption.label}
                </Menu.Item>
              ))}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </Box>
  );
};

export default SortSelector;
