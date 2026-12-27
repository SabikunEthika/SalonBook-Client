import Link from "next/link";

export const metadata = {
  title: "Page not found - SalonBook",
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-bold text-rose-600">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-gray-800">Page not found</h1>
      <p className="mt-2 text-gray-600">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-rose-600 px-6 py-3 font-semibold text-white hover:bg-rose-700"
      >
        Back to Home
      </Link>
    </main>
  );
}