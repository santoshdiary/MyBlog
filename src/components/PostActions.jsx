import { lazy, Suspense, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { HiBookmark, HiHeart, HiOutlineBookmark, HiOutlineHeart } from "react-icons/hi2";
import dbservice from "../appwrite/configDb";
import likeAnimation from "./likeAnimation.json";
import saveAnimation from "./saveAnimation.json";

const LottieLight = lazy(() =>
    import("lottie-react").then(({ LottieLight: Component }) => ({ default: Component }))
);

function PostActions({ postId, compact = false, onUnsave }) {
    const userData = useSelector((state) => state.auth.userData);
    const [interactions, setInteractions] = useState({
        likeCount: 0,
        isLiked: false,
        isSaved: false,
    });
    const [loading, setLoading] = useState(true);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const [playingAnimation, setPlayingAnimation] = useState({
        like: false,
        save: false,
    });
    const [animationRuns, setAnimationRuns] = useState({
        like: 0,
        save: 0,
    });

    useEffect(() => {
        let cancelled = false;

        dbservice.getPostInteractions(postId, userData?.$id).then((result) => {
            if (cancelled) return;

            if (result) {
                setInteractions(result);
            } else {
                setError("Couldn’t load post reactions.");
            }
            setLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, [postId, userData?.$id]);

    const toggleInteraction = async (interaction) => {
        if (!userData || pending || loading) return;

        setPending(true);
        setError("");

        try {
            const result = await dbservice.togglePostInteraction(
                postId,
                userData.$id,
                interaction
            );

            if (!result) {
                throw new Error("Unable to update post interaction.");
            }

            setInteractions((current) => ({
                likeCount: current.likeCount + result.likeCountDelta,
                isLiked: interaction === "like" ? result.active : current.isLiked,
                isSaved: interaction === "save" ? result.active : current.isSaved,
            }));
            setPlayingAnimation((current) => ({
                ...current,
                [interaction]: true,
            }));
            setAnimationRuns((current) => ({
                ...current,
                [interaction]: current[interaction] + 1,
            }));
            if (interaction === "save" && !result.active) {
                onUnsave?.(postId);
            }
        } catch {
            setError("Couldn’t update this post. Please try again.");
        } finally {
            setPending(false);
        }
    };

    const finishAnimation = (interaction) => {
        setPlayingAnimation((current) => ({
            ...current,
            [interaction]: false,
        }));
    };

    return (
        <div className={compact ? "flex shrink-0 flex-col items-start" : "mt-4 border-t border-line pt-3"}>
            <div className={`flex items-center ${compact ? "gap-3" : "gap-5"}`}>
                <button
                    type="button"
                    aria-label={interactions.isLiked ? "Unlike post" : "Like post"}
                    aria-pressed={interactions.isLiked}
                    disabled={!userData || pending || loading}
                    title={!userData ? "Log in to like posts" : undefined}
                    onClick={() => toggleInteraction("like")}
                    className={`inline-flex items-center gap-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        interactions.isLiked ? "text-rose-600" : "text-ink-soft hover:text-rose-600"
                    }`}
                >
                    <div className={`relative grid shrink-0 place-items-center ${compact ? "h-4 w-4" : "h-5 w-5"}`}>
                        {interactions.isLiked ? (
                            <HiHeart className="h-full w-full" />
                        ) : (
                            <HiOutlineHeart className="h-full w-full" />
                        )}
                        {playingAnimation.like && (
                            <Suspense fallback={null}>
                                <LottieLight
                                    key={animationRuns.like}
                                    src={likeAnimation}
                                    autoplay
                                    loop={false}
                                    aria-hidden="true"
                                    className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${compact ? "h-10 w-10" : "h-14 w-14"}`}
                                    subscriptions={{ complete: () => finishAnimation("like") }}
                                />
                            </Suspense>
                        )}
                    </div>
                    {!compact && (interactions.isLiked ? "Liked" : "Like")}
                    <span>{interactions.likeCount}</span>
                </button>
                <button
                    type="button"
                    aria-label={interactions.isSaved ? "Remove saved post" : "Save post"}
                    aria-pressed={interactions.isSaved}
                    disabled={!userData || pending || loading}
                    title={!userData ? "Log in to save posts" : undefined}
                    onClick={() => toggleInteraction("save")}
                    className={`inline-flex items-center gap-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        interactions.isSaved ? "text-canopy" : "text-ink-soft hover:text-canopy"
                    }`}
                >
                    <div className={`relative grid shrink-0 place-items-center ${compact ? "h-4 w-4" : "h-5 w-5"}`}>
                        {interactions.isSaved ? (
                            <HiBookmark className="h-full w-full" />
                        ) : (
                            <HiOutlineBookmark className="h-full w-full" />
                        )}
                        {playingAnimation.save && (
                            <Suspense fallback={null}>
                                <LottieLight
                                    key={animationRuns.save}
                                    src={saveAnimation}
                                    autoplay
                                    loop={false}
                                    aria-hidden="true"
                                    className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${compact ? "h-10 w-10" : "h-14 w-14"}`}
                                    subscriptions={{ complete: () => finishAnimation("save") }}
                                />
                            </Suspense>
                        )}
                    </div>
                    {!compact && (interactions.isSaved ? "Saved" : "Save")}
                </button>
            </div>
            {error && (
                <p className={compact ? "mt-2 text-xs text-danger" : "mt-2 text-sm text-danger"} role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

export default PostActions;
