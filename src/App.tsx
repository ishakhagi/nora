import { useEffect } from "react";
import { HashRouter, Route, Routes, useNavigate } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import ChatScreen from "./screens/ChatScreen/ChatScreen";
import HistoryScreen from "./screens/HistoryScreen/HistoryScreen";
import SettingsScreen from "./screens/SettingsScreen/SettingsScreen";

export const startRecordingShortcutEvent = "nora:start-recording";

function GlobalShortcutHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    return window.backend.window.onStartRecording(() => {
      navigate("/");
      window.setTimeout(() => {
        window.dispatchEvent(new Event(startRecordingShortcutEvent));
      }, 80);
    });
  }, [navigate]);

  return null;
}

export default function App() {
  return (
    <HashRouter>
      <GlobalShortcutHandler />
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<ChatScreen />} />
          <Route path="history" element={<HistoryScreen />} />
          <Route path="settings" element={<SettingsScreen />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
