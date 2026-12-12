import { IconButton } from "@chakra-ui/react";
import { IoChatbubbleEllipses } from "react-icons/io5";
import useChatStore from "@/features/chat/stores/useChatStore";

const ChatTrigger = () => {
  const toggleDrawer = useChatStore((s) => s.toggleDrawer);

  return (
    <IconButton
      aria-label="Open AI chat"
      variant="ghost"
      size="sm"
      onClick={toggleDrawer}
      css={{
        _icon: {
          width: "5",
          height: "5",
        },
      }}
    >
      <IoChatbubbleEllipses />
    </IconButton>
  );
};

export default ChatTrigger;
