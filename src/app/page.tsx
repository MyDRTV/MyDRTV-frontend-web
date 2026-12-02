import { Suspense } from "react";
import Home from "@/features/home/components/Home";

export default function HomePage() {
  // Suspense skal ligge her på siden: den i layout.tsx dækker ikke klik mellem sider.
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Home />
    </Suspense>
  );
}
