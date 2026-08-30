import React from "react";

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error("Lumina recovered from a render error", error, info);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="lumina-bg min-h-[100dvh] px-6 py-16 text-white">
        <div className="mx-auto max-w-sm rounded-[32px] border border-white/15 bg-white/[.08] p-7 text-center backdrop-blur-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-[#03bffc] to-[#024fc0] text-3xl font-black">L</div>
          <h1 className="mt-5 text-2xl font-black">Lumina hit a tiny glitch.</h1>
          <p className="mt-2 text-sm leading-6 text-white/60">Your local progress is still safe. Reload the arcade and we’ll get you back into the light.</p>
          <button onClick={() => window.location.reload()} className="mt-6 min-h-12 w-full rounded-2xl bg-white font-extrabold text-[#024fc0]">Reload Lumina</button>
        </div>
      </main>
    );
  }
}
