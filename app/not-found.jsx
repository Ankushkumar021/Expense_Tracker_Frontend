import Link from "next/link";

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #eef2ff 100%)" }}>
            <div className="text-center animate-fade-in">
                <div className="text-8xl font-bold text-slate-200 mb-4">404</div>
                <h1 className="text-2xl font-bold text-slate-800 mb-2">Page not found</h1>
                <p className="text-slate-500 mb-6">The page you&apos;re looking for doesn&apos;t exist.</p>
                <Link href="/" className="btn-primary inline-flex items-center gap-2">
                    ← Go Home
                </Link>
            </div>
        </div>
    );
}
