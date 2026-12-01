import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Container, PostCard } from "../components";
import dbservice from "../appwrite/configDb";
import { Link } from "react-router-dom";
import { HiOutlinePlus } from "react-icons/hi2";
import { useReducedMotion } from "framer-motion";
import { Query } from "appwrite";

const PAGE_SIZE = 10;
const features = [
  {
    icon: "✍️",
    title: "Create posts",
    description: "Write and publish your stories.",
  },
  {
    icon: "📖",
    title: "Read stories",
    description: "Discover perspectives from others.",
  },
  {
    icon: "🚀",
    title: "Share ideas",
    description: "Put your thoughts out into the world.",
  },
  {
    icon: "🌍",
    title: "Connect",
    description: "Join readers and writers.",
  },
];

function Home() {
  const authStatus = useSelector((state) => state.auth.status);
  const prefersReducedMotion = useReducedMotion();
  const renderFeatureCards = (duplicate = false) => features.map((feature) => (
    <article
      key={`${feature.title}-${duplicate ? "duplicate" : "original"}`}
      aria-hidden={duplicate || undefined}
      className="w-64 shrink-0 rounded-2xl border border-line bg-white p-5 text-left shadow-sm transition-shadow duration-200 hover:shadow-md sm:w-72"
    >
      <div className="mb-3 text-3xl" aria-hidden="true">
        {feature.icon}
      </div>
      <h2 className="mb-2 font-semibold text-canopy">
        {feature.title}
      </h2>
      <p className="text-sm leading-6 text-ink-soft">
        {feature.description}
      </p>
    </article>
  ));

  if (!authStatus) {
    return (
      <div className="w-full text-center">
        <Container>
          <section
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-canopy-deep via-canopy to-leaf-dark px-6 py-9 text-white shadow-lift sm:px-10 sm:py-12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-36 -left-20 h-72 w-72 rounded-full border border-white/10"
            />

            <div className="relative mx-auto max-w-3xl">
              <h1
                className="mt-3 text-3xl font-bold leading-tight text-white sm:text-5xl"
                style={{ color: "#fff" }}
              >
                Your ideas belong here.
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-white/85 sm:text-base">
                Write stories. Find your readers.
              </p>

              <Link
                to="/signup"
                aria-label="Sign up and start writing"
                className="guest-home-cta group mt-6 inline-flex flex-col items-center gap-2 rounded-2xl px-5 py-2 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-white"
              >
                <span className="guest-home-cta-circle grid h-20 w-20 place-items-center rounded-full bg-white text-canopy shadow-lg shadow-black/20 transition duration-200 group-hover:scale-[1.02] group-hover:bg-mist sm:h-24 sm:w-24">
                  <HiOutlinePlus
                    aria-hidden="true"
                    className="h-12 w-12 sm:h-14 sm:w-14"
                  />
                </span>
                <span className="text-sm font-bold tracking-wide text-white transition-colors group-hover:text-sprout">
                  Start writing
                </span>
              </Link>
            </div>
          </section>

          <section aria-label="MyBlog features" className="mt-6">
            {prefersReducedMotion ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {renderFeatureCards()}
              </div>
            ) : (
              <div className="feature-marquee">
                <div className="feature-marquee-track">
                  <div className="feature-marquee-group">
                    {renderFeatureCards()}
                  </div>
                  <div className="feature-marquee-group" aria-hidden="true">
                    {renderFeatureCards(true)}
                  </div>
                </div>
              </div>
            )}
          </section>
        </Container>
      </div>
    );
  }

  return <AuthenticatedFeed />;
}

function AuthenticatedFeed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");
  const sentinelRef = useRef(null);
  const offsetRef = useRef(0);
  const loadingRef = useRef(false);
  const requestIdRef = useRef(0);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;

    loadingRef.current = true;
    setLoading(true);
    setError("");
    const requestId = ++requestIdRef.current;
    const offset = offsetRef.current;

    try {
      const result = await dbservice.getPosts([
        Query.equal("status", "active"),
        Query.orderDesc("$createdAt"),
        Query.limit(PAGE_SIZE),
        Query.offset(offset),
      ]);

      if (!result) {
        throw new Error("Unable to load posts.");
      }

      if (requestId === requestIdRef.current) {
        setPosts((currentPosts) => [...currentPosts, ...result.documents]);
        offsetRef.current += result.documents.length;
        setHasMore(result.documents.length === PAGE_SIZE);
      }
    } catch {
      if (requestId === requestIdRef.current) {
        setError("Posts couldn’t be loaded. Please try again.");
      }
    } finally {
      if (requestId === requestIdRef.current) {
        loadingRef.current = false;
        setLoading(false);
      }
    }
  }, [hasMore]);

  useEffect(() => {
    loadMore();
  }, [loadMore]);

  useEffect(() => () => {
    requestIdRef.current += 1;
    loadingRef.current = false;
  }, []);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!hasMore || loading || error || !sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "400px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [error, hasMore, loadMore, loading]);

  if (posts.length === 0 && !loading && !error) {
    return (
      <div className="w-full py-8 mt-4 text-center">
        <Container>
          <div className="flex flex-wrap">
            <div className="p-2 w-full">
              <h1 className="font-display text-2xl font-bold text-canopy transition-colors hover:text-leaf-dark">
                No posts available right now
              </h1>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="w-full py-8">
      <Container>
        <div className="mx-auto max-w-md space-y-8">
          {posts.map((post) => (
            <PostCard key={post.$id} {...post} feed />
          ))}
          {loading && (
            <p className="py-4 text-center text-sm text-ink-soft" role="status">
              Loading posts...
            </p>
          )}
          {error && (
            <div className="rounded-xl border border-line bg-white p-5 text-center" role="alert">
              <p className="text-sm text-ink-soft">{error}</p>
              <button
                type="button"
                onClick={loadMore}
                className="mt-3 rounded-lg bg-canopy px-4 py-2 text-sm font-medium text-white transition hover:bg-canopy-dark"
              >
                Try again
              </button>
            </div>
          )}
          {!hasMore && posts.length > 0 && (
            <p className="py-4 text-center text-sm text-ink-soft">
              You’re all caught up.
            </p>
          )}
          <div ref={sentinelRef} aria-hidden="true" className="h-px" />
        </div>
      </Container>
    </div>
  );
}

export default Home;
