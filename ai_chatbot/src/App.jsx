import SideBarC from "./components/SideBarC";
import MessagesAreaC from "./components/MessagesAreaC";
import InputC from "./components/InputC";
import HeaderC from "./components/HeaderC";
import { useEffect, useState } from "react";
import axios from "axios";

export default function ChatPage() {
  const backend_url = import.meta.env.VITE_BACKEND_URL;
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      content: "Hello 👋 How can I help you today?",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [threadId, setThreadId] = useState(() => {
    const saved = localStorage.getItem("threadId");

    if (saved) return saved;

    const id = crypto.randomUUID();
    localStorage.setItem("threadId", id);

    return id;
  });
  const [allChats, setallChats] = useState([]);

  const handleNewChat = () => {
    const id = crypto.randomUUID();

    localStorage.setItem("threadId", id);

    setThreadId(id);

    setMessages([
      {
        id: 1,
        role: "assistant",
        content: "Hello 👋 How can I help you today?",
      },
    ]);
  };

  const onSend = async (query) => {
    if (!query.trim()) return;

    try {
      setIsLoading(true);

      const msg = {
        id: Date.now(),
        role: "user",
        content: query,
      };

      setMessages((prev) => [...prev, msg]);

      const { data } = await axios.post(`${backend_url}/chat`, {
        query,
        threadId,
      });

      if (data.success) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            role: "assistant",
            content: data.result,
          },
        ]);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const fetchAllChats = async () => {
      try {
        const { data } = await axios.get(`${backend_url}/allchats`);

        if (data.success) {
          console.log(data);
          setallChats(data.chats);
        } else {
          console.log(data.message);
        }
      } catch (error) {
        console.log(error);
      }
    };
    fetchAllChats();
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <SideBarC
        handleNewChat={handleNewChat}
        allChats={allChats}
        setMessages={setMessages}
      />

      <main className="flex flex-1 min-w-0 flex-col">
        <HeaderC />

        {/* Scrollable area */}
        <div className="flex-1 overflow-hidden">
          <MessagesAreaC messages={messages} isLoading={isLoading} />
        </div>

        {/* Fixed bottom input */}
        <div className="shrink-0 border-t bg-background">
          <InputC send={onSend} />
        </div>
      </main>
    </div>
  );
}
