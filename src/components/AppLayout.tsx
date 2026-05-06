import { Outlet } from "react-router-dom";

export function AppLayout() {
  return (
    <main className="h-screen overflow-hidden">
      <Outlet />
    </main>
  );
}
