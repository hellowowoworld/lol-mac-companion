import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./layout/AppShell";
import { DraftPage } from "../track-a/pages/DraftPage";
import { HomePage } from "../track-a/pages/HomePage";
import { ScoutingPage } from "../track-a/pages/ScoutingPage";
import { ReviewPage } from "../track-b/pages/ReviewPage";
import { TrendsPage } from "../track-b/pages/TrendsPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="/scouting" element={<ScoutingPage />} />
        <Route path="/draft" element={<DraftPage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/trends" element={<TrendsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
