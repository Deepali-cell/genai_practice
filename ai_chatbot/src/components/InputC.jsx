import { Button } from "./ui/button";
import { ArrowUp, Mic, Paperclip, Globe } from "lucide-react";
import { Textarea } from "./ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { useState } from "react";
import SearchDocumentDialog from "./SearchDocumentDialog";

const InputC = ({ send }) => {
  const [query, setQuery] = useState("");
  const [openDialog, setOpenDialog] = useState(false);

  const handleQuerySubmit = () => {
    try {
      send(query);
    } catch (error) {
      console.log("Someting is wrong while querying...", error?.message);
    } finally {
      setQuery("");
    }
  };

  return (
    <>
      <div className="border-t bg-background">
        <div className="mx-auto flex max-w-4xl items-end gap-3 p-5">
          <Popover>
            <PopoverTrigger className="inline-flex size-9 items-center justify-center rounded-full hover:bg-muted">
              <Paperclip className="h-5 w-5" />
            </PopoverTrigger>

            <PopoverContent className="w-60 p-2">
              <div className="space-y-1">
                <button
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted transition"
                  onClick={() => setOpenDialog(true)}
                >
                  <Globe className="h-4 w-4 text-blue-500" />
                  Search Document Related Data
                </button>
              </div>
            </PopoverContent>
          </Popover>

          <Textarea
            placeholder="Message AI..."
            className="min-h-full  resize-none rounded-2xl"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleQuerySubmit();
              }
            }}
          />

          <Button size="icon" variant="ghost">
            <Mic />
          </Button>

          <Button size="icon" onClick={handleQuerySubmit}>
            <ArrowUp />
          </Button>
        </div>
      </div>
      <SearchDocumentDialog open={openDialog} onOpenChange={setOpenDialog} />
    </>
  );
};

export default InputC;
