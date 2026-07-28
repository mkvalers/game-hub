import { Box, IconButton, Input, InputGroup } from "@chakra-ui/react";
import { IoSend } from "react-icons/io5";
import { useRef, useEffect } from "react";
import { useColorModeValue } from "@/components/ui/color-mode";

interface Props {
  onSend: (text: string) => void;
  isLoading: boolean;
}

const ChatInput = ({ onSend, isLoading }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputBg = useColorModeValue("whiteAlpha.800", "blackAlpha.800");

  const handleSend = () => {
    const text = inputRef.current?.value.trim();
    if (!text || isLoading) return;
    onSend(text);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <Box
      px={3}
      py={3}
      borderTopWidth="1px"
      borderColor="border.subtle"
      bg={inputBg}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        style={{ width: "100%" }}
      >
        <InputGroup
          endElement={
            <IconButton
              aria-label="Send message"
              variant="ghost"
              size="xs"
              onClick={handleSend}
              colorPalette="blue"
              type="submit"
            >
              <IoSend />
            </IconButton>
          }
        >
          <Input
            ref={inputRef}
            borderRadius={20}
            placeholder="Ask about games..."
            variant="subtle"
            fontSize="14px"
            onKeyDown={handleKeyDown}
            autoFocus
          />
        </InputGroup>
      </form>
    </Box>
  );
};

export default ChatInput;
