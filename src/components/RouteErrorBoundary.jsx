import { Component } from 'react';
import { RotateCcw, ArrowLeft, AlertTriangle } from 'lucide-react';

export default class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      const { onRetry, onBack, sectorName = '星域页面' } = this.props;
      return (
        <div className="min-h-[100dvh] w-full bg-[#05040d] text-slate-100 flex items-center justify-center p-6">
          <div className="obs-panel max-w-md w-full rounded-3xl p-7 text-center space-y-5 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-rose-300/60 to-transparent"
            />
            <div className="mx-auto w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-300/35 flex items-center justify-center text-rose-200">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <div className="text-[10px] font-mono-tech tracking-[0.2em] text-rose-300/90">
                WARP LINK INTERRUPTED
              </div>
              <h2 className="font-serif-title text-2xl text-white tracking-wider">
                {sectorName}信号暂时中断
              </h2>
              <p className="text-xs sm:text-sm text-slate-300/85 leading-relaxed font-light">
                模块资源拉取失败（网络波动或服务暂时不可用）。你可以立即重试跃迁，或安全返回双子星轨枢纽。
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.04] hover:bg-purple-500/15 border border-purple-300/30 text-xs font-mono-tech text-purple-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>返回双子星轨枢纽</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false }, () => onRetry?.());
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-xs font-mono-tech text-amber-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                <span>重试加载星域</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
