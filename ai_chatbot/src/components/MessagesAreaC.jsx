import { ScrollArea } from "@/components/ui/scroll-area";
import MessageC from "./MessageC";

const MessagesAreaC = ({ messages, isLoading }) => {
  return (
    <ScrollArea className="flex-1">
      <div className="mx-auto flex max-w-4xl flex-col gap-8 p-8">
        {messages?.map((msg) => {
          return (
            <MessageC key={msg.id} role={msg.role}>
              {msg.content}
            </MessageC>
          );
        })}
        {isLoading && (
          <div className="flex justify-start mt-4">
            <div className="bg-gray-200 px-4 py-3 rounded-2xl flex gap-1">
              <span className="h-2 w-2 rounded-full bg-gray-500 animate-bounce"></span>
              <span
                className="h-2 w-2 rounded-full bg-gray-500 animate-bounce"
                style={{ animationDelay: "0.15s" }}
              ></span>
              <span
                className="h-2 w-2 rounded-full bg-gray-500 animate-bounce"
                style={{ animationDelay: "0.3s" }}
              ></span>
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  );
};

export default MessagesAreaC;
