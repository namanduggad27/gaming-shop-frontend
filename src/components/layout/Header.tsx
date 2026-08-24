import { useQuery } from "@tanstack/react-query";
import { authApi } from "../../api/endpoints/auth";
import { useAuthStore } from "../../store/auth.store";

interface Props { title: string }

export function Header({ title }: Props) {
  const userId = useAuthStore(s => s.userId);
  const { data: me } = useQuery({
    queryKey: ["me", userId],
    queryFn: authApi.me,
    enabled: !!userId,
    staleTime: 60_000,
  });

  return (
    <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-slate-200 shrink-0">
      <h1 className="text-xl font-bold text-slate-800">{title}</h1>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-700">{me?.displayName ?? "Admin"}</p>
          <p className="text-xs text-slate-400">{me?.email}</p>
        </div>
        <div className="w-9 h-9 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-bold text-sm">
          {(me?.displayName ?? "A")[0]}
        </div>
      </div>
    </header>
  );
}
