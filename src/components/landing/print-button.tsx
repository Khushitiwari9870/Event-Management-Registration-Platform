"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintButton() {
  return (
    <Button variant="secondary" size="sm" className="w-full sm:w-auto" onClick={() => window.print()}>
      <Printer className="h-4 w-4" />
      Print ticket
    </Button>
  );
}
