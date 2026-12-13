"use client";

import { useState } from "react";
import { DealerMap } from "./DealerMap";

export function DealerMapHQ() {
  const [sel, setSel] = useState("gujrat");
  return <DealerMap selected={sel} onSelect={setSel} className="mx-auto w-full max-w-[520px]" />;
}
