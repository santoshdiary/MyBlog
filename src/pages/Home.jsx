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
            className="guest-home-hero relative overflow-hidden rounded-3xl px-6 py-9 text-hero-foreground shadow-lift sm:px-10 sm:py-12"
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
                className="mt-3 text-3xl font-bold leading-tight text-hero-foreground sm:text-5xl"
              >
                Your ideas belong here.
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-hero-foreground/85 sm:text-base">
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
                <span className="text-sm font-bold tracking-wide text-hero-foreground transition-colors group-hover:text-sprout">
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
  const currentUserId = useSelector((state) => state.auth.userData?.$id);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initialFeedLoaded, setInitialFeedLoaded] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");
  const [followingUserIds, setFollowingUserIds] = useState([]);
  const [followingLoaded, setFollowingLoaded] = useState(false);
  const [followingRetry, setFollowingRetry] = useState(0);
  const sentinelRef = useRef(null);
  const followingOffsetRef = useRef(0);
  const recentOffsetRef = useRef(0);
  const followingExhaustedRef = useRef(false);
  const recentExhaustedRef = useRef(false);
  const seenPostIdsRef = useRef(new Set());
  const recentBufferRef = useRef([]);
  const loadingRef = useRef(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    dbservice.getFollowingUserIds(currentUserId).then((result) => {
      if (cancelled) return;
      if (result === false) {
        setError("Your feed couldn’t be personalized. Please try again.");
        setLoading(false);
      } else {
        setFollowingUserIds(result);
        setFollowingLoaded(true);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [currentUserId, followingRetry]);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore || !followingLoaded) return;

    loadingRef.current = true;
    const requestId = ++requestIdRef.current;
    let followingOffset = followingOffsetRef.current;
    let recentOffset = recentOffsetRef.current;
    let followingExhausted = followingExhaustedRef.current;
    let recentExhausted = recentExhaustedRef.current;
    const recentBuffer = [...recentBufferRef.current];
    const bufferedPostIds = new Set(recentBuffer.map((post) => post.$id));
    const newPosts = [];
    const pagePostIds = new Set(seenPostIdsRef.current);
    const followedIds = new Set(followingUserIds);

    try {
      if (!followingExhausted && followingUserIds.length > 0) {
        const result = await dbservice.getPosts([
          Query.equal("status", "active"),
          Query.equal("userId", followingUserIds),
          Query.orderDesc("$createdAt"),
          Query.limit(PAGE_SIZE),
          Query.offset(followingOffset),
        ]);
        if (!result) throw new Error("Unable to load posts from followed writers.");

        newPosts.push(...result.documents);
        result.documents.forEach((post) => pagePostIds.add(post.$id));
        followingOffset += result.documents.length;
        followingExhausted = result.documents.length < PAGE_SIZE;
      } else {
        followingExhausted = true;
      }

      while (newPosts.length < PAGE_SIZE) {
        while (recentBuffer.length > 0 && newPosts.length < PAGE_SIZE) {
          const post = recentBuffer.shift();
          bufferedPostIds.delete(post.$id);
          if (!pagePostIds.has(post.$id)) {
            newPosts.push(post);
            pagePostIds.add(post.$id);
          }
        }

        if (newPosts.length === PAGE_SIZE || recentExhausted) break;

        const result = await dbservice.getPosts([
          Query.equal("status", "active"),
          Query.orderDesc("$createdAt"),
          Query.limit(PAGE_SIZE),
          Query.offset(recentOffset),
        ]);
        if (!result) throw new Error("Unable to load recent posts.");

        recentOffset += result.documents.length;
        if (result.documents.length < PAGE_SIZE) recentExhausted = true;
        for (const post of result.documents) {
          if (
            !followedIds.has(post.userId) &&
            !pagePostIds.has(post.$id) &&
            !bufferedPostIds.has(post.$id)
          ) {
            recentBuffer.push(post);
            bufferedPostIds.add(post.$id);
          }
        }
        if (result.documents.length === 0) recentExhausted = true;
      }

      if (requestId === requestIdRef.current) {
        followingOffsetRef.current = followingOffset;
        recentOffsetRef.current = recentOffset;
        followingExhaustedRef.current = followingExhausted;
        recentExhaustedRef.current = recentExhausted;
        seenPostIdsRef.current = pagePostIds;
        recentBufferRef.current = recentBuffer;
        setPosts((currentPosts) => [...currentPosts, ...newPosts]);
        setInitialFeedLoaded(true);
        setHasMore(
          !followingExhausted || !recentExhausted || recentBuffer.length > 0
        );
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
  }, [followingLoaded, followingUserIds, hasMore]);

  const retryLoading = () => {
    if (!followingLoaded) {
      setLoading(true);
      setError("");
      setFollowingRetry((current) => current + 1);
      return;
    }
    setLoading(true);
    setError("");
    loadMore();
  };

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
          setLoading(true);
          setError("");
          loadMore();
        }
      },
      { rootMargin: "400px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [error, hasMore, loadMore, loading]);

  if (posts.length === 0 && initialFeedLoaded && !loading && !error) {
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
          <div className="mb-5">
            <h1 className="text-2xl font-bold text-ink">For You ❤️</h1>
            <p className="mt-1 text-sm text-ink-soft">
             Enjoy the latest stories.
            </p>
          </div>
          {posts.map((post) => (
            <PostCard key={post.$id} {...post} feed />
          ))}
          {(loading || !initialFeedLoaded) && (
            <p className="py-4 text-center text-sm text-ink-soft" role="status">
              Loading posts...
            </p>
          )}
          {error && (
            <div className="rounded-xl border border-line bg-white p-5 text-center" role="alert">
              <p className="text-sm text-ink-soft">{error}</p>
              <button
                type="button"
                onClick={retryLoading}
                className="mt-3 rounded-lg bg-canopy px-4 py-2 text-sm font-medium text-on-accent transition hover:bg-canopy-dark hover:text-ink dark:hover:text-ink"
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
