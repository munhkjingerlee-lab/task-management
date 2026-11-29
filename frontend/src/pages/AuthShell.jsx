export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-blue-600 to-indigo-700 p-12 text-white lg:flex">
        <div className="flex items-center gap-2 text-2xl font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20">A</span> Atlas
        </div>
        <div>
          <h2 className="text-4xl font-semibold leading-tight">Даалгавраа нэг дор<br />удирдаж, хугацаандаа хийе.</h2>
          <p className="mt-4 max-w-md text-blue-100">Даалгавар үүсгэх, хуваарилах, төлөвийг хянах, бодит статистик харах Task Management System.</p>
        </div>
        <p className="text-sm text-blue-200">© Task Management System</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="card w-full max-w-md p-8">
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-slate-500">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
