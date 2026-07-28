import { Box, Flex, Text, Spinner } from "@chakra-ui/react";
import { useEffect, useRef, Fragment, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import useChatStore from "@/stores/useChatStore";
import useGameQueryStore from "@/stores/useGameQueryStore";
import type { FetchResponse } from "@/services/http-service";
import type { Game } from "@/entities/Game";

const ChatMessageList = () => {
  const messages = useChatStore((s) => s.messages);
  const isLoading = useChatStore((s) => s.isLoading);
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const setSearchInput = useGameQueryStore((s) => s.setSearchInput);
  const toggleDrawer = useChatStore((s) => s.toggleDrawer);
  const queryClient = useQueryClient();

  const gameNames = (() => {
    const names = new Set<string>();
    const queries = queryClient.getQueriesData<{
      pages: FetchResponse<Game>[];
    }>({ queryKey: ["games"], exact: false });

    for (const [, data] of queries) {
      if (data?.pages) {
        for (const page of data.pages) {
          for (const game of page.results) {
            names.add(game.name.toLowerCase());
          }
        }
      }
    }
    return names;
  })();

  const renderContent = useCallback(
    (text: string, isUser: boolean) => {
      if (isUser) return text;

      const clean = text.replace(/\*\*/g, "").replace(/\*/g, "");

      const brackets = new Map<number, { end: number; name: string }>();
      const bracketRegex = /\[\[(.*?)\]\]/g;
      let match: RegExpExecArray | null;
      while ((match = bracketRegex.exec(clean)) !== null) {
        brackets.set(match.index, {
          end: match.index + match[0].length,
          name: match[1],
        });
      }

      if (brackets.size === 0 && gameNames.size === 0) return clean;

      const lower = clean.toLowerCase();
      const found: { name: string; index: number }[] = [];

      for (const name of gameNames) {
        let idx = 0;
        while ((idx = lower.indexOf(name, idx)) !== -1) {
          if (brackets.has(idx)) {
            idx += brackets.get(idx)!.end - idx;
            continue;
          }
          const before = lower[idx - 1];
          const after = lower[idx + name.length];
          if (
            (!before || /\s|[.,!?;:'"()]/.test(before)) &&
            (!after || /\s|[.,!?;:'"()]/.test(after))
          ) {
            let blocked = false;
            for (const [bStart, b] of brackets) {
              if (idx >= bStart && idx < b.end) {
                blocked = true;
                break;
              }
            }
            if (!blocked) found.push({ name, index: idx });
          }
          idx += name.length;
        }
      }

      if (found.length === 0 && brackets.size === 0) return clean;

      type Segment = { index: number; end: number; name: string; text: string };

      const segments: Segment[] = [];
      for (const [idx, b] of brackets) {
        segments.push({ index: idx, end: b.end, name: b.name, text: b.name });
      }
      for (const f of found) {
        const original = clean.slice(f.index, f.index + f.name.length);
        segments.push({
          index: f.index,
          end: f.index + f.name.length,
          name: original,
          text: original,
        });
      }

      segments.sort((a, b) => a.index - b.index);

      const merged: Segment[] = [];
      for (const s of segments) {
        if (merged.length && merged[merged.length - 1].end > s.index) continue;
        merged.push(s);
      }

      const parts: React.ReactNode[] = [];
      let cursor = 0;
      for (const s of merged) {
        if (s.index > cursor) {
          parts.push(
            <Fragment key={`t-${cursor}`}>{clean.slice(cursor, s.index)}</Fragment>,
          );
        }
        const display = s.text;
        parts.push(
          <Box
            key={`g-${s.index}`}
            as="span"
            cursor="pointer"
            textDecoration="underline"
            textUnderlineOffset="2px"
            color="blue.solid"
            fontWeight="medium"
              onClick={(e) => {
                e.stopPropagation();
                toggleDrawer();
                setSearchInput(display);
                if (location.pathname !== "/") navigate("/");
              }}
          >
            {display}
          </Box>,
        );
        cursor = s.end;
      }
      if (cursor < clean.length) {
        parts.push(
          <Fragment key={`t-${cursor}`}>{clean.slice(cursor)}</Fragment>,
        );
      }
      return parts;
    },
    [gameNames, setSearchInput, navigate, location, toggleDrawer],
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0 && !isLoading) {
    return (
      <Flex
        ref={containerRef}
        flex="1"
        direction="column"
        justify="center"
        align="center"
        px={6}
        py={8}
      >
        <Text fontSize="sm" color="fg.muted" textAlign="center">
          Ask me anything about games, genres, platforms, or recommendations.
        </Text>
      </Flex>
    );
  }

  return (
    <Box ref={containerRef} flex="1" overflowY="auto" px={3} py={3}>
      {messages.map((msg, i) => {
        const isUser = msg.role === "user";
        const showAvatar =
          i === 0 || messages[i - 1].role !== msg.role;

        return (
          <Flex
            key={msg.id}
            direction={isUser ? "row-reverse" : "row"}
            gap={2}
            mb={showAvatar ? 3 : 1}
            ml={!isUser ? 0 : 6}
            mr={isUser ? 0 : 6}
          >
            {showAvatar && !isUser && (
              <Box
                w="28px"
                h="28px"
                borderRadius="full"
                bg="blue.solid"
                display="flex"
                alignItems="center"
                justifyContent="center"
                flexShrink={0}
                mt={1}
              >
                <Text fontSize="13px" fontWeight="bold" color="white">
                  GH
                </Text>
              </Box>
            )}
            {showAvatar && isUser && (
              <Box
                w="28px"
                h="28px"
                borderRadius="full"
                bg="gray.emphasized"
                display="flex"
                alignItems="center"
                justifyContent="center"
                flexShrink={0}
                mt={1}
              >
                <Text fontSize="13px" fontWeight="bold">
                  U
                </Text>
              </Box>
            )}
            <Box
              maxW="75%"
              px={3.5}
              py={2}
              borderRadius="2xl"
              bg={isUser ? "blue.solid" : "bg.muted"}
              borderStartStartRadius={!isUser && showAvatar ? "sm" : "2xl"}
              borderEndStartRadius={isUser && showAvatar ? "sm" : "2xl"}
              borderTopRadius="2xl"
            >
              <Text
                as="span"
                fontSize="sm"
                whiteSpace="pre-wrap"
                wordBreak="break-word"
                color={isUser ? "white" : "fg.default"}
              >
                {renderContent(msg.content, isUser)}
              </Text>
            </Box>
          </Flex>
        );
      })}
      {isLoading && (
        <Flex direction="row" gap={2} mb={3} mr={6}>
          <Box
            w="28px"
            h="28px"
            borderRadius="full"
            bg="blue.solid"
            display="flex"
            alignItems="center"
            justifyContent="center"
            flexShrink={0}
            mt={1}
          >
            <Text fontSize="13px" fontWeight="bold" color="white">
              GH
            </Text>
          </Box>
          <Box
            maxW="75%"
            px={4}
            py={2}
            borderRadius="2xl"
            borderStartStartRadius="sm"
            bg="bg.muted"
          >
            <Flex align="center" gap={2}>
              <Text fontSize="sm" color="fg.muted">
                Thinking...
              </Text>
              <Spinner size="xs" />
            </Flex>
          </Box>
        </Flex>
      )}
      <div ref={bottomRef} />
    </Box>
  );
};

export default ChatMessageList;
