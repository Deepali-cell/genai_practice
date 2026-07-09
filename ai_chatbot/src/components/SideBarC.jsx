import { useRef, useState } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import {
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Plus,
  MessageSquare,
  Upload,
  Loader2,
} from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import axios from "axios";

export default function SideBarC({
  handleNewChat,
  allChats,
  setMessages,
}) {
  const backend_url = import.meta.env.VITE_BACKEND_URL;

  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const fetchCurrentChat = async (threadId) => {
    try {
      const { data } = await axios.get(
        `${backend_url}/chat/${threadId}`
      );

      if (data.success) {
        setMessages(data.messages);
      }
    } catch (error) {
      console.log(error);
    }
  };

  // PDF Upload
  const handleFileChange = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const formData = new FormData();
    formData.append("pdf", file);

    try {
      setUploading(true);

      const { data } = await axios.post(
        `${backend_url}/upload`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (data.success) {
        alert("✅ PDF Uploaded Successfully!");
      } else {
        alert("❌ Upload Failed");
      }
    } catch (error) {
      console.error(error);
      alert("❌ Upload Failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <Sidebar
      side="left"
      variant="sidebar"
      collapsible="icon"
      className="border-r w-72 shrink-0"
    >
      <SidebarHeader className="p-4 space-y-2">
        <Button
          onClick={handleNewChat}
          className="w-full gap-2"
          disabled={uploading}
        >
          <Plus size={18} />
          New Chat
        </Button>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Upload Button */}
        <Button
          variant="outline"
          className="w-full gap-2"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Uploading PDF...
            </>
          ) : (
            <>
              <Upload size={18} />
              Add Document
            </>
          )}
        </Button>
      </SidebarHeader>

      <SidebarContent>
        <div className="space-y-2 p-2">
          {allChats?.map((chat, i) => (
            <Card
              key={i}
              className="cursor-pointer rounded-xl p-3 transition hover:bg-muted"
              onClick={() => fetchCurrentChat(chat.threadId)}
            >
              <div className="flex items-center gap-3">
                <MessageSquare size={18} />
                <span className="truncate text-sm">
                  {chat.title}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>U</AvatarFallback>
          </Avatar>

          <div>
            <p className="font-medium">User</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}