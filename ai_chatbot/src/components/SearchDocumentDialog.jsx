import { useState } from "react";
import axios from "axios";
import { Loader2, Search } from "lucide-react";

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

export default function SearchDocumentDialog({ open, onOpenChange }) {
  const backend_url = import.meta.env.VITE_BACKEND_URL;

  const [query, setQuery] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;

    try {
      setLoading(true);
      setResult("");

      const { data } = await axios.post(
        `${backend_url}/document/search`,
        {
          query,
        }
      );

      if (data.success) {
        setResult(data.result); // backend se jo answer aaye
      }
    } catch (err) {
      console.log(err);
      setResult("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        onOpenChange(value);

        if (!value) {
          setQuery("");
          setResult("");
        }
      }}
    >
      <DialogContent className="sm:max-w-2xl">
        {/* X button automatically aa jayega */}

        <DialogHeader>
          <DialogTitle>Search Document</DialogTitle>

          <DialogDescription>
            Ask anything related to your uploaded document.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="e.g. What is the leave policy?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
          />

          <Button
            className="w-full"
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Search
              </>
            )}
          </Button>

          {result && (
            <div className="max-h-80 overflow-y-auto rounded-lg border bg-muted/40 p-4">
              <p className="whitespace-pre-wrap text-sm">
                {result}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}