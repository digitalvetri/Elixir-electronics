import { Button } from "@/components/site/Buttons";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-start justify-center pt-24">
      <p className="text-sm text-mist-2">Page not found</p>
      <h1 className="display h-chapter mt-3 font-semibold text-white">That door does not exist.</h1>
      <p className="mt-4 max-w-md text-mist-2">The page may have moved. The product catalogue and solutions are still where they should be.</p>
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
