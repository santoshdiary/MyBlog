import { Link } from "react-router-dom";

export default function About() {
  return (
    <section className="bg-paper py-16">
      <div className="mx-auto max-w-6xl px-6">

        {/* Hero */}
        <div className="mb-20 text-center">
          <span className="rounded-full bg-mist px-4 py-1 text-sm font-medium text-leaf-dark">
            About MyBlog
          </span>

          <h1 className="mt-6 text-5xl font-bold text-canopy">
            Write. Share. Inspire.
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-ink-soft">
            MyBlog is a modern blogging platform where writers can publish
            articles, share knowledge, and inspire readers. Whether you're
            documenting your journey, sharing technical tutorials, or telling
            personal stories, MyBlog provides a clean and distraction-free
            reading experience.
          </p>
        </div>

        {/* Mission */}
        <div className="mb-20 grid gap-10 md:grid-cols-2">

          <div className="rounded-2xl border border-line bg-white p-8 shadow-sm">
            <h2 className="mb-4 text-2xl font-semibold text-canopy">
              Our Mission
            </h2>

            <p className="leading-7 text-ink-soft">
              We believe everyone has a story worth sharing. Our mission is to
              provide a simple, elegant, and accessible platform where ideas can
              be published without unnecessary complexity.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-8 shadow-sm">
            <h2 className="mb-4 text-2xl font-semibold text-canopy">
              Why MyBlog?
            </h2>

            <p className="leading-7 text-ink-soft">
              Built with React and modern web technologies, MyBlog focuses on
              performance, readability, and simplicity. From writing your first
              article to discovering new perspectives, everything is designed to
              make the experience enjoyable.
            </p>
          </div>

        </div>

        {/* Features */}
        <div className="mb-20">
          <h2 className="mb-10 text-center text-3xl font-bold text-canopy">
            What You Can Do
          </h2>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">

            <div className="rounded-xl border border-line bg-white p-6 text-center shadow-sm">
              <div className="mb-4 text-4xl">✍️</div>
              <h3 className="mb-2 font-semibold text-canopy">
                Create Posts
              </h3>
              <p className="text-sm text-ink-soft">
                Write and publish rich articles with ease.
              </p>
            </div>

            <div className="rounded-xl border border-line bg-white p-6 text-center shadow-sm">
              <div className="mb-4 text-4xl">📖</div>
              <h3 className="mb-2 font-semibold text-canopy">
                Read Stories
              </h3>
              <p className="text-sm text-ink-soft">
                Explore articles shared by writers from different backgrounds.
              </p>
            </div>

            <div className="rounded-xl border border-line bg-white p-6 text-center shadow-sm">
              <div className="mb-4 text-4xl">🚀</div>
              <h3 className="mb-2 font-semibold text-canopy">
                Share Ideas
              </h3>
              <p className="text-sm text-ink-soft">
                Express your thoughts and reach a wider audience.
              </p>
            </div>

            <div className="rounded-xl border border-line bg-white p-6 text-center shadow-sm">
              <div className="mb-4 text-4xl">🌍</div>
              <h3 className="mb-2 font-semibold text-canopy">
                Connect
              </h3>
              <p className="text-sm text-ink-soft">
                Join a growing community of passionate readers and writers.
              </p>
            </div>

          </div>
        </div>

        {/* Tech Stack */}
        <div className="mb-20 rounded-2xl border border-line bg-white p-10 shadow-sm">
          <h2 className="mb-8 text-center text-3xl font-bold text-canopy">
            Built With
          </h2>

          <div className="flex flex-wrap justify-center gap-4">

            {[
              "React",
              "Redux Toolkit",
              "React Router",
              "Tailwind CSS",
              "Appwrite",
              "TinyMCE",
            ].map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-mist px-5 py-2 text-sm font-medium text-leaf-dark"
              >
                {tech}
              </span>
            ))}

          </div>
        </div>

        {/* CTA */}
        <div className="rounded-2xl bg-canopy px-8 py-14 text-center text-on-accent">

          <h2 className="text-3xl font-bold">
            Ready to Share Your Story?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-on-accent/80">
            Join MyBlog today and start publishing your ideas for the world to
            discover.
          </p>

          <Link
            to="/signup"
            className="mt-8 inline-block rounded-xl bg-paper px-8 py-3 font-semibold text-canopy transition hover:bg-mist"
          >
            Get Started
          </Link>
          

        </div>

      </div>
    </section>
  );
}