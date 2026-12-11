import { Button } from "@/components/site/Buttons";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-start justify-center pt-24">
      <p className="text-sm text-steel">Page not found</p>
      <h1 className="display mt-3 text-4xl font-semibold sm:text-5xl">That door does not exist.</h1>
      <p className="mt-4 max-w-md text-steel">The page may have moved. The product catalogue and solutions are still where they should be.</p>
      <div className="mt-8 flex gap-3">
        <Button href="/products" variant="navy">
          Browse products
        </Button>
        <Button href="/" variant="ghost">
          Go home
        </Button>
      </div>
    </div>
  );
}
