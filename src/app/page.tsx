import Board from '@/components/board/Board';

export default function Home() {
  return (
    <main className="min-h-screen p-4 md:p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">칸반보드</h1>
        <p className="text-sm text-slate-500 mt-1">작업을 드래그 앤 드롭으로 관리하세요</p>
      </header>
      <Board />
    </main>
  );
}
