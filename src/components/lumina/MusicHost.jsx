import { useEffect } from "react";
import { refreshMusic } from "@/lib/musicPlayer";

// Invisible host for the relaxing-music player: mounted once at the
// app root so the music layer lives across routes (menus, games,
// Daily) instead of belonging to any one screen. The player itself
// stays silent until the player turns music on and taps something.
export default function MusicHost() {
  useEffect(() => {
    refreshMusic();
  }, []);
  return null;
}
