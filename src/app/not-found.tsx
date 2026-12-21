import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-16 text-center">
      <p className="t-eyebrow">404</p>
      <h1 className="t-h1 mt-4 text-odaa-900">We could not find that page.</h1>
      <p className="t-lead mx-auto mt-4 max-w-md">It may have moved, or the profile no longer exists.</p>
      <Link href="/directory" className="btn btn-primary mt-8">Back to the directory</Link>
    </div>
  );
}
