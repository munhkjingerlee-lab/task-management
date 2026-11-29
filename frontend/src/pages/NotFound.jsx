import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-7xl font-bold text-brand">404</p>
      <h1 className="text-2xl font-semibold">Хуудас олдсонгүй</h1>
      <p className="text-slate-500">Таны хайсан хуудас байхгүй эсвэл устгагдсан байна.</p>
      <Link to="/" className="btn-primary mt-2">Нүүр хуудас руу буцах</Link>
    </div>
  );
}
