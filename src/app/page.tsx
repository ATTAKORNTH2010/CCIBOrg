import { CCIBProvider } from "@/context/CCIBStore";
import { AppShell } from "@/components/AppShell";

export default function HomePage() {
  return (
    <CCIBProvider>
      <AppShell />
    </CCIBProvider>
  );
}
