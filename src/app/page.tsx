import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import placeholderImages from '@/lib/placeholder-images.json';
import AppLogo from '@/components/app-logo';

export default function Home() {
  const heroImage = placeholderImages.placeholderImages.find(
    (img) => img.id === 'landing-hero'
  );

  return (
    <div className="flex flex-col min-h-screen">
      <header className="absolute inset-x-0 top-0 z-50">
        <nav
          className="flex items-center justify-between p-6 lg:px-8"
          aria-label="Global"
        >
          <div className="flex lg:flex-1">
            <AppLogo />
          </div>
          <div className="flex lg:flex-1 lg:justify-end">
            <Button asChild variant="ghost">
              <Link href="/login">
                Log in <span aria-hidden="true">&rarr;</span>
              </Link>
            </Button>
          </div>
        </nav>
      </header>

      <main className="relative isolate flex flex-1 flex-col justify-center">
        <Image
          src={heroImage?.imageUrl ?? 'https://picsum.photos/seed/1/1920/1080'}
          alt={heroImage?.description ?? 'Lush green landscape'}
          data-ai-hint={heroImage?.imageHint ?? 'nature recycle'}
          fill
          className="absolute inset-0 -z-10 h-full w-full object-cover"
          priority
        />
        <div className="absolute inset-0 bg-background/60 -z-10 backdrop-blur-sm"></div>

        <div className="mx-auto max-w-2xl text-center px-4">
          <h1 className="text-4xl font-headline font-bold tracking-tight text-foreground sm:text-6xl">
            Sort Smart, Live Green
          </h1>
          <p className="mt-6 text-lg leading-8 text-foreground/80">
            EcoSort is your AI-powered guide to responsible waste disposal.
            Turn confusion into clarity and your trash into treasure.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Button asChild size="lg">
              <Link href="/signup">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="link" size="lg" className="text-foreground">
              <Link href="/dashboard/education">
                Learn more <span aria-hidden="true">→</span>
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
