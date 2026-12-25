import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Route, Routes, useParams } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { PlayerProvider } from "@/context/PlayerContext";
import { AuthProvider } from "@/lib/AuthContext";
import AppErrorBoundary from "@/components/lumina/AppErrorBoundary";
import StudioIntro from "@/components/lumina/StudioIntro";
import CelebrationOverlay from "@/components/lumina/CelebrationOverlay";
import MusicHost from "@/components/lumina/MusicHost";
import ScrollToTop from "@/components/ScrollToTop";
import PageNotFound from "@/lib/PageNotFound";
const Home=lazy(()=>import("@/pages/Home")),Daily=lazy(()=>import("@/pages/Daily")),Profile=lazy(()=>import("@/pages/Profile")),Leaderboard=lazy(()=>import("@/pages/Leaderboard")),Insights=lazy(()=>import("@/pages/Insights")),TrophyCase=lazy(()=>import("@/pages/TrophyCase"));
const Privacy=lazy(()=>import("@/pages/Privacy")),Terms=lazy(()=>import("@/pages/Terms")),Support=lazy(()=>import("@/pages/Support")),DeleteAccount=lazy(()=>import("@/pages/DeleteAccount"));
const BlockPuzzle=lazy(()=>import("@/pages/BlockPuzzle")),Game2048=lazy(()=>import("@/pages/Game2048")),MemoryMatch=lazy(()=>import("@/pages/MemoryMatch")),Quiz=lazy(()=>import("@/pages/Quiz"));
const SharpEyes=lazy(()=>import("@/pages/SharpEyes")),ColorFocus=lazy(()=>import("@/pages/ColorFocus")),QuickTap=lazy(()=>import("@/pages/QuickTap")),MathSprint=lazy(()=>import("@/pages/MathSprint")),WordSpark=lazy(()=>import("@/pages/WordSpark")),TileCalm=lazy(()=>import("@/pages/TileCalm")),StudioLab=lazy(()=>import("@/pages/StudioLab")),StudioPlay=lazy(()=>import("@/pages/StudioPlay"));
const Login=lazy(()=>import("@/pages/Login")),Register=lazy(()=>import("@/pages/Register")),ForgotPassword=lazy(()=>import("@/pages/ForgotPassword")),ResetPassword=lazy(()=>import("@/pages/ResetPassword"));
function StudioPlayRoute(){const{slug}=useParams();return <StudioPlay key={slug}/>}
const Premium=lazy(()=>import("@/pages/Premium"));
function LoadingScreen(){return <div className="lumina-bg fixed inset-0 grid place-items-center text-white"><div className="text-center"><div className="mx-auto grid h-14 w-14 animate-pulse place-items-center rounded-3xl bg-gradient-to-br from-[#03bffc] to-[#024fc0] text-2xl font-black text-white">L</div><p className="mt-3 text-[10px] font-black uppercase tracking-[.28em] text-[#86d3ed]/70">Lumina</p></div></div>}
export default function App(){return <AppErrorBoundary><AuthProvider><PlayerProvider><Router><StudioIntro/><CelebrationOverlay/><MusicHost/><ScrollToTop/><Suspense fallback={<LoadingScreen/>}><Routes>
<Route path="/" element={<Home/>}/><Route path="/daily" element={<Daily/>}/><Route path="/profile" element={<Profile/>}/><Route path="/leaderboard" element={<Leaderboard/>}/><Route path="/insights" element={<Insights/>}/><Route path="/trophies" element={<TrophyCase/>}/><Route path="/premium" element={<Premium/>}/>
<Route path="/privacy" element={<Privacy/>}/><Route path="/terms" element={<Terms/>}/><Route path="/support" element={<Support/>}/><Route path="/delete-account" element={<DeleteAccount/>}/><Route path="/account" element={<Profile/>}/>
<Route path="/block" element={<BlockPuzzle/>}/><Route path="/2048" element={<Game2048/>}/><Route path="/memory" element={<MemoryMatch/>}/><Route path="/quiz" element={<Quiz/>}/><Route path="/focus" element={<ColorFocus/>}/><Route path="/eyes" element={<SharpEyes/>}/><Route path="/speed" element={<QuickTap/>}/><Route path="/math" element={<MathSprint/>}/><Route path="/word" element={<WordSpark/>}/><Route path="/tiles" element={<TileCalm/>}/><Route path="/lab" element={<StudioLab/>}/><Route path="/lab/:slug" element={<StudioPlayRoute/>}/>
<Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/forgot-password" element={<ForgotPassword/>}/><Route path="/reset-password" element={<ResetPassword/>}/><Route path="*" element={<PageNotFound/>}/></Routes></Suspense><Toaster/></Router></PlayerProvider></AuthProvider></AppErrorBoundary>}
