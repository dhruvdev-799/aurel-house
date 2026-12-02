import Link from "next/link";
import { Container } from "@/components/ui/container";

export default function NotFound() {
  return (
    <Container className="flex min-h-[80dvh] flex-col items-start justify-center gap-8 pt-28">
      <h1 className="text-[clamp(3rem,2rem+4vw,6rem)]">Page not found</h1>
      <Link href="/" className="text-sm">
        Return home
      </Link>
    </Container>
  );
}
