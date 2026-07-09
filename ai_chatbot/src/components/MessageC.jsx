import { Card } from "./ui/card";

function MessageC({ role, children }) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <Card
        className={`max-w-[80%] rounded-3xl px-5 py-4 ${
          isUser ? "bg-primary text-primary-foreground" : "bg-muted"
        }`}
      >
        {children}
      </Card>
    </div>
  );
}

export default MessageC;
