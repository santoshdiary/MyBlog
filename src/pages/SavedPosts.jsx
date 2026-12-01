import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Container, PostCard } from "../components";
import dbservice from "../appwrite/configDb";

function SavedPosts() {
    const userData = useSelector((state) => state.auth.userData);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        dbservice.getSavedPosts(userData.$id).then((result) => {
            if (cancelled) return;

            if (result === false) {
                setError("Saved posts couldn’t be loaded. Please try again.");
            } else {
                setPosts(result);
            }
            setLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, [userData.$id]);

    return (
        <Container>
            <section className="py-8">
                <h1 className="mb-8 text-3xl font-bold">Saved Posts</h1>

                {loading && (
                    <p className="py-6 text-center text-sm text-ink-soft" role="status">
                        Loading saved posts...
                    </p>
                )}

                {error && (
                    <p className="py-6 text-center text-sm text-danger" role="alert">
                        {error}
                    </p>
                )}

                {!loading && !error && posts.length === 0 && (
                    <p className="py-6 text-center text-ink-soft">
                        You haven’t saved any posts yet.
                    </p>
                )}

                {posts.length > 0 && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {posts.map((post) => (
                            <PostCard
                                key={post.$id}
                                {...post}
                                onUnsave={(postId) =>
                                    setPosts((current) =>
                                        current.filter((savedPost) => savedPost.$id !== postId)
                                    )
                                }
                            />
                        ))}
                    </div>
                )}
            </section>
        </Container>
    );
}

export default SavedPosts;
