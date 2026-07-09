import { Sparkles } from "lucide-react";
import { SidebarTrigger } from "./ui/sidebar";

const HeaderC = () => {
  return (
    <header className="flex h-16 items-center border-b px-10 py-10">
      <SidebarTrigger />

      <div className="ml-4 flex items-center gap-2">
        <Sparkles className="text-primary" />

        <h2 className="font-semibold">AI Assistant</h2>
      </div>
    </header>
  );
};

export default HeaderC;
