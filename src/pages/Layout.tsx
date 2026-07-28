import NavBar from "@/components/layout/NavBar";
import ChatDrawer from "@/components/chat/ChatDrawer";
import { Box } from "@chakra-ui/react";
import { Outlet, ScrollRestoration } from "react-router-dom";

const Layout = () => {
  return (
    <>
      <NavBar />
      <Box>
        <Outlet />
      </Box>
      <ScrollRestoration />
      <ChatDrawer />
    </>
  );
};

export default Layout;
