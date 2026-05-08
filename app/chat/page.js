"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function ChatRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const matchId = searchParams.get("matchId");
    if (matchId) {
      router.replace(`/messages?matchId=${matchId}`);
    } else {
      router.replace(`/messages`);
    }
  }, [router, searchParams]);

  return (
    <div className="min-h-[400px] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 animate-pulse">
        <div className="w-12 h-12 rounded-full border-4 border-blue-100 border-t-blue-500 animate-spin"></div>
        <p className="text-slate-400 font-medium tracking-widest uppercase text-sm">Redirecting to Messages...</p>
      </div>
    </div>
  );
}

export default function ChatRedirectPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <div className="w-12 h-12 rounded-full border-4 border-blue-100 border-t-blue-500 animate-spin"></div>
        </div>
      </div>
    }>
      <ChatRedirectContent />
    </Suspense>
  );
}
