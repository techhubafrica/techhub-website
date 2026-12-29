import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Calendar, Camera, Images, MapPin } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { buildGalleryCollections, type GalleryItem } from "@/data/galleryArchive";
import { readSiteImages } from "@/data/siteContentStore";

const Gallery = () => {
  const collections = useMemo(() => buildGalleryCollections(readSiteImages("gallery")), []);
  const defaultYear = String(collections[0]?.year ?? 2026);
  const [searchParams, setSearchParams] = useSearchParams();
  const rawYear = searchParams.get("year") ?? defaultYear;
  const isAll = rawYear === "all";

  const activeCollection = useMemo(() => {
    if (isAll) return null;
    const matched = collections.find((c) => String(c.year) === rawYear);
    return matched ?? collections[0] ?? null;
  }, [collections, isAll, rawYear]);

  const activeKey = isAll ? "all" : String(activeCollection?.year ?? defaultYear);

  const visibleCollections = useMemo(
    () => (isAll ? collections : activeCollection ? [activeCollection] : []),
    [isAll, collections, activeCollection]
  );

  const allDisplayedImages: GalleryItem[] = useMemo(
    () => visibleCollections.flatMap((c) => c.images),
    [visibleCollections]
  );

  const totalPhotoCount = useMemo(
    () => collections.reduce((sum, c) => sum + c.images.length, 0),
    [collections]
  );

  // Offset per collection so every image in "All Years" opens the right lightbox index
  const collectionOffsets = useMemo(() => {
    const offsets = new Map<number, number>();
    let running = 0;
    for (const c of visibleCollections) {
      offsets.set(c.year, running);
      running += c.images.length;
    }
    return offsets;
  }, [visibleCollections]);

  const [open, setOpen] = useState<number | null>(null);

  // Reset lightbox whenever the selected year changes
  useEffect(() => {
    setOpen(null);
  }, [activeKey]);

  const handleSelectYear = (key: string) => {
    setOpen(null);
    if (key === defaultYear) {
      setSearchParams({});
    } else {
      setSearchParams({ year: key });
    }
  };

  const step = useCallback(
    (direction: number) => {
      setOpen((index) =>
        index === null || allDisplayedImages.length === 0
          ? null
          : (index + direction + allDisplayedImages.length) % allDisplayedImages.length
      );
    },
    [allDisplayedImages.length]
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  const currentItem = open !== null ? allDisplayedImages[open] ?? null : null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-32 sm:pt-40">
        <section className="container mx-auto px-5 sm:px-6 lg:px-10 pb-8">
          <Button asChild variant="link" className="px-0 mb-8">
            <Link to="/"><ArrowLeft /> Back to main page</Link>
          </Button>
          <div className="flex items-center gap-2 text-xs uppercase font-semibold tracking-wider text-accent">
            <Camera className="h-4 w-4" /> Corporate archive
          </div>
          <h1 className="mt-5 font-display text-4xl sm:text-6xl font-bold leading-tight">
            Tech Guru Meetup{" "}
            <span className="text-accent">{isAll ? "Archive" : activeCollection?.year}</span>
          </h1>
          <p className="mt-5 max-w-2xl text-muted-foreground">
            {isAll
              ? "Explore photographs across every edition of Tech Guru Meetup — business connections, innovation showcases, awards and the community behind Tech Hub Africa."
              : activeCollection?.subtitle ??
                "Business connections, innovation showcases and the people behind Tech Hub Africa."}
          </p>

          {/* Year switcher tabs */}
          <div
            role="tablist"
            aria-label="Filter gallery by year"
            className="mt-8 flex flex-wrap items-center gap-2.5"
          >
            {collections.map((col) => {
              const selected = !isAll && activeCollection?.year === col.year;
              return (
                <button
                  key={col.year}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSelectYear(String(col.year))}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                    selected
                      ? "bg-accent text-accent-foreground shadow-sm"
                      : "bg-secondary/70 text-foreground/75 border border-foreground/10 hover:border-accent/40 hover:text-foreground"
                  }`}
                >
                  <span>{col.year}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold leading-none ${
                      selected
                        ? "bg-accent-foreground/20 text-accent-foreground"
                        : "bg-foreground/10 text-foreground/70"
                    }`}
                  >
                    {col.images.length}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              role="tab"
              aria-selected={isAll}
              onClick={() => handleSelectYear("all")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                isAll
                  ? "bg-accent text-accent-foreground shadow-sm"
                  : "bg-secondary/70 text-foreground/75 border border-foreground/10 hover:border-accent/40 hover:text-foreground"
              }`}
            >
              <span>All Years</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold leading-none ${
                  isAll
                    ? "bg-accent-foreground/20 text-accent-foreground"
                    : "bg-foreground/10 text-foreground/70"
                }`}
              >
                {totalPhotoCount}
              </span>
            </button>
          </div>

          {/* Active year metadata strip */}
          {!isAll && activeCollection && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-secondary/40 px-5 py-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-foreground/80">
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-accent" />
                  {activeCollection.dateLabel}
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-accent" />
                  {activeCollection.location}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Images className="h-4 w-4 text-accent" />
                  {activeCollection.images.length}{" "}
                  {activeCollection.images.length === 1 ? "photograph" : "photographs"}
                </span>
              </div>
              {activeCollection.eventUrl && (
                <Button asChild variant="outline" size="sm">
                  <a href={activeCollection.eventUrl} target="_blank" rel="noopener noreferrer">
                    Event recap <ArrowUpRight />
                  </a>
                </Button>
              )}
            </div>
          )}

          {/* Tech4ALL banner strip */}
          <div className="mt-8 border-y border-border py-6 flex flex-wrap items-center justify-between gap-5">
            <h2 className="font-display text-lg font-semibold">
              Tech4ALL student &amp; campus photographs
            </h2>
            <Button asChild variant="outline">
              <a
                href="https://tech4all.techhubafrica.org/gallery"
                target="_blank"
                rel="noopener noreferrer"
              >
                View Tech4ALL gallery <ArrowUpRight />
              </a>
            </Button>
          </div>
        </section>

        <section
          aria-label="Gallery photographs"
          className="container mx-auto px-5 sm:px-6 lg:px-10 pb-20"
        >
          <div className="space-y-14">
            {visibleCollections.map((col) => {
              const offset = collectionOffsets.get(col.year) ?? 0;
              return (
                <div key={col.year}>
                  {isAll && (
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                          {col.dateLabel} · {col.location}
                        </p>
                        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold">
                          {col.title}
                        </h2>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">
                          {col.images.length} photos
                        </span>
                        {col.eventUrl && (
                          <Button asChild variant="outline" size="sm">
                            <a href={col.eventUrl} target="_blank" rel="noopener noreferrer">
                              Event recap <ArrowUpRight />
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
                    {col.images.map((item, localIndex) => {
                      const globalIndex = offset + localIndex;
                      return (
                        <button
                          key={`${col.year}-${item.src}-${localIndex}`}
                          type="button"
                          onClick={() => setOpen(globalIndex)}
                          aria-label={`Open gallery photo: ${item.caption}`}
                          className="group mb-5 block w-full break-inside-avoid overflow-hidden rounded-xl border border-foreground/10 bg-secondary/40 text-left transition-shadow duration-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          <img
                            src={item.src}
                            alt={item.caption}
                            loading={globalIndex < 6 ? "eager" : "lazy"}
                            decoding="async"
                            className="block w-full h-auto transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <Button asChild variant="link" className="mt-10 px-0">
            <Link to="/"><ArrowLeft /> Back to main page</Link>
          </Button>
        </section>
      </main>

      <Dialog
        open={open !== null}
        onOpenChange={(value) => {
          if (!value) setOpen(null);
        }}
      >
        <DialogContent
          aria-describedby={undefined}
          className="max-w-5xl w-[calc(100%-2rem)] p-4 sm:p-6 z-[100]"
        >
          <DialogTitle className="pr-8 font-display">
            {currentItem ? currentItem.caption : "Gallery"}
          </DialogTitle>
          {currentItem && (
            <img
              src={currentItem.src}
              alt={currentItem.caption}
              className="w-full max-h-[70vh] object-contain"
            />
          )}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous photograph"
              onClick={() => step(-1)}
            >
              <ArrowLeft />
            </Button>
            <span className="text-sm text-muted-foreground">
              {open === null ? 0 : open + 1} / {allDisplayedImages.length}
            </span>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next photograph"
              onClick={() => step(1)}
            >
              <ArrowRight />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Footer />
    </div>
  );
};

export default Gallery;
