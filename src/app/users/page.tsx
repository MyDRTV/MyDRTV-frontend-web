import { Suspense } from "react";
import User from "@/features/users/components/User";

export default function UserPage() {
  // Suspense skal ligge her på siden: den i layout.tsx dækker ikke klik mellem sider.
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <User />
    </Suspense>
  );
}
