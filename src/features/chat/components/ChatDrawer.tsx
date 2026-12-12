import { Box, IconButton, Text, Flex, useBreakpointValue } from "@chakra-ui/react";
import { useEffect, useCallback } from "react";
import { IoClose } from "react-icons/io5";
import { useColorModeValue } from "@/shared/components/ui/color-mode";
import ChatMessageList from "./ChatMessageList";
import ChatInput from "./ChatInput";
import useChatStore from "@/features/chat/stores/useChatStore";
import useChat from "@/features/chat/hooks/useChat";

const ChatDrawer = () => {
  const panelBg = useColorModeValue("whiteAlpha.800", "blackAlpha.800");
  const isDrawerOpen = useChatStore((s) => s.isDrawerOpen);
  const toggleDrawer = useChatStore((s) => s.toggleDrawer);
  const isLoading = useChatStore((s) => s.isLoading);
  const { send } = useChat();
  const isMobile = useBreakpointValue({ base: true, md: false });

  const closeTransform = isMobile
    ? "translateY(100%)"
    : "translateX(calc(100% + 16px))";

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") toggleDrawer();
    },
    [toggleDrawer],
  );

  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDrawerOpen, handleKeyDown]);

  return (
    <>
      <Box
        position="fixed"
        inset={0}
        bg="blackAlpha.600"
        zIndex="modal"
        display={isDrawerOpen ? "block" : "none"}
        onClick={toggleDrawer}
      />

      <Box
        position="fixed"
        top={{ base: "auto", md: 4 }}
        right={{ base: 0, md: 4 }}
        bottom={{ base: 0, md: 4 }}
        left={{ base: 0, md: "auto" }}
        h={{ base: "45vh", md: "auto" }}
        w={{ base: "100%", md: "400px" }}
        bg={panelBg}
        backdropFilter="blur(8px)"
        zIndex="modal"
        transform={isDrawerOpen ? "translate(0, 0)" : closeTransform}
        transition="transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
        display="flex"
        flexDirection="column"
        borderTopRadius="xl"
        borderBottomRadius={{ base: "none", md: "xl" }}
        boxShadow="xl"
        borderWidth={{ base: 0, md: "1px" }}
        borderColor="border.subtle"
        overflow="hidden"
      >
        <Flex
          justify="space-between"
          align="center"
          px={4}
          py={2.5}
          borderBottomWidth="1px"
          borderColor="border.subtle"
        >
          <Flex align="center" gap={2}>
            <Box
              w="8px"
              h="8px"
              borderRadius="full"
              bg="blue.solid"
            />
            <Text fontWeight="medium" fontSize="sm">
              Game Hub Chat
            </Text>
          </Flex>
          <IconButton
            aria-label="Close chat"
            variant="ghost"
            size="2xs"
            onClick={toggleDrawer}
          >
            <IoClose />
          </IconButton>
        </Flex>

        <Box flex="1" overflow="hidden" display="flex" flexDirection="column">
          <ChatMessageList />
          <ChatInput onSend={send} isLoading={isLoading} />
        </Box>
      </Box>
    </>
  );
};

export default ChatDrawer;
