import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Container from "../components/container/Container";
import AuthorAvatar from "../components/AuthorAvatar";
import Button from "../components/Button";
import dbservice from "../appwrite/configDb";

function Explore() {
    const currentUserId = useSelector((state) => state.auth.userData?.$id);
    const [users, setUsers] = useState([]);
    const [followStats, setFollowStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        dbservice.getSuggestedUsers(50).then(async (result) => {
            if (cancelled) return;
            if (result === false) {
                setError("People couldn’t be loaded. Please try again.");
                setLoading(false);
                return;
            }

            const visibleUsers = result.filter((user) => user.userId !== currentUserId);
            setUsers(visibleUsers);

            if (currentUserId) {
                const stats = await Promise.all(
                    visibleUsers.map((user) =>
                        dbservice.getFollowStats(user.userId, currentUserId)
                    )
                );
                if (!cancelled) {
                    setFollowStats(
                        Object.fromEntries(
                            visibleUsers.map((user, index) => [
                                user.userId,
                                stats[index] || { isFollowing: false, followerCount: 0 },
                            ])
                        )
                    );
                }
            }
            if (!cancelled) setLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, [currentUserId]);

    const toggleFollow = async (userId) => {
        if (!currentUserId || actionLoading) return;

        setActionLoading(userId);
        setError("");
        const result = await dbservice.toggleFollow(currentUserId, userId);
        if (result === false) {
            setError("The follow action couldn’t be completed. Please try again.");
        } else {
            setFollowStats((current) => {
                const previous = current[userId] || { isFollowing: false, followerCount: 0 };
                const isFollowing = !previous.isFollowing;
                return {
                    ...current,
                    [userId]: {
                        ...previous,
                        isFollowing,
                        followerCount: Math.max(
                            0,
                            (previous.followerCount || 0) + (isFollowing ? 1 : -1)
                        ),
                    },
                };
            });
        }
        setActionLoading("");
    };

    return (
        <Container>
            <section className="mx-auto max-w-5xl py-6 sm:py-10">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-ink">Explore</h1>
                    <p className="mt-1 text-sm text-ink-soft">
                        Discover writers, view their posts, and start following them.
                    </p>
                </div>

                {error && (
                    <p className="mb-5 text-sm text-danger" role="alert">{error}</p>
                )}

                {loading ? (
                    <p className="py-12 text-center text-sm text-ink-soft" role="status">
                        Loading people...
                    </p>
                ) : users.length === 0 ? (
                    <div className="rounded-2xl border border-line bg-surface p-8 text-center">
                        <p className="text-sm text-ink-soft">
                            No other profiles to explore yet.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {users.map((user) => {
                            const stats = followStats[user.userId];
                            return (
                                <article
                                    key={user.userId}
                                    className="flex min-h-56 flex-col rounded-2xl border border-line bg-surface p-5 shadow-soft"
                                >
                                    <Link
                                        to={`/profile/${encodeURIComponent(user.userId)}`}
                                        className="flex items-center gap-3"
                                    >
                                        <AuthorAvatar userId={user.userId} className="h-14 w-14" />
                                        <div className="min-w-0">
                                            <h2 className="truncate text-lg font-semibold text-ink hover:text-canopy">
                                                {user.user_name}
                                            </h2>
                                            {stats && (
                                                <p className="mt-0.5 text-xs text-ink-soft">
                                                    {stats.followerCount || 0}{" "}
                                                    {(stats.followerCount || 0) === 1 ? "follower" : "followers"}
                                                </p>
                                            )}
                                        </div>
                                    </Link>
                                    <p className="mt-4 line-clamp-3 flex-1 text-sm leading-6 text-ink-soft">
                                        {user.bio || "No bio available."}
                                    </p>
                                    <div className="mt-5 flex gap-2">
                                        <Link
                                            to={`/profile/${encodeURIComponent(user.userId)}`}
                                            className="flex-1 rounded-lg border border-line px-3 py-2 text-center text-sm font-medium text-ink-soft transition-colors hover:border-canopy hover:text-canopy"
                                        >
                                            View profile
                                        </Link>
                                        {currentUserId ? (
                                            <Button
                                                type="button"
                                                onClick={() => toggleFollow(user.userId)}
                                                disabled={actionLoading === user.userId}
                                                className="flex-1"
                                            >
                                                {actionLoading === user.userId
                                                    ? "Saving..."
                                                    : stats?.isFollowing
                                                        ? "Unfollow"
                                                        : "Follow"}
                                            </Button>
                                        ) : (
                                            <Link
                                                to="/login"
                                                className="flex-1 rounded-lg bg-canopy px-3 py-2 text-center text-sm font-medium text-white"
                                            >
                                                Sign in
                                            </Link>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </Container>
    );
}

export default Explore;
