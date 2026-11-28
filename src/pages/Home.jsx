import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Container, PostCard } from "../components";
import dbservice from "../appwrite/configDb";
import { Link } from "react-router-dom";
import { HiOutlinePlus } from "react-icons/hi2";
import { m, useReducedMotion } from "framer-motion";

function Home() {
  const [posts, setPosts] = useState([]);
  const authStatus = useSelector((state) => state.auth.status);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!authStatus) {
      setPosts([]);
      return;
    }

    dbservice.getPosts().then((posts) => {
      if (posts) {
        setPosts(posts.documents);
      }
    });
  }, [authStatus]);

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
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-mist sm:text-base">
                Write stories. Find your readers.
              </p>

              <Link
                to="/signup"
                aria-label="Sign up and start writing"
                className="group mt-6 inline-flex flex-col items-center gap-2 rounded-2xl px-5 py-2 transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-white"
              >
                <span className="grid h-20 w-20 place-items-center rounded-full bg-white text-canopy shadow-lg shadow-black/20 transition duration-200 group-hover:scale-105 group-hover:bg-mist sm:h-24 sm:w-24">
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

          <m.section
            aria-label="MyBlog features"
            className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {[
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
            ].map((feature, index) => (
              <m.article
                key={feature.title}
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.4,
                  delay: prefersReducedMotion ? 0 : index * 0.07,
                  ease: "easeOut",
                }}
                className="rounded-2xl border border-line bg-white p-5 text-left shadow-sm transition duration-300 hover:shadow-lift"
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
              </m.article>
            ))}
          </m.section>
        </Container>
      </div>
    );
  }

  if (posts.length === 0) {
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {posts.map((post) => (
            <div key={post.$id} className="w-full">
              <PostCard {...post} />
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}

export default Home;
