import { Layout } from "@/components/Layout";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <Layout>
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-8xl font-display font-bold text-primary mb-4 text-shadow">404</h1>
        <h2 className="text-3xl font-bold text-white mb-6">Lost in the void</h2>
        <p className="text-gray-400 max-w-md mx-auto mb-8">
          The cinematic experience you are looking for has been moved, deleted, or never existed in this universe.
        </p>
        <Link href="/" className="px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors shadow-lg">
          Return Home
        </Link>
      </div>
    </Layout>
  );
}
