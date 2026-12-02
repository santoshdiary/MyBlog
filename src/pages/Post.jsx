import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import parse from "html-react-parser";

import dbservice from "../appwrite/configDb";
import PostActions from "../components/PostActions";
import AuthorAvatar from "../components/AuthorAvatar";
import {
    HiOutlineCalendarDays,
    HiOutlinePencilSquare,
    HiOutlineTrash,
} from "react-icons/hi2";

export default function Post() {
    const [post, setPost] = useState(null);

    const { slug } = useParams();
    const navigate = useNavigate();

    const userData = useSelector((state) => state.auth.userData);

    const isAuthor = post && userData
        ? post.userId === userData.$id
        : false;

    useEffect(() => {
        if (slug) {
            dbservice.getPost(slug).then((post) => {
                if (post) {
                    setPost(post);
                } else {
                    navigate("/");
                }
            });
        } else {
            navigate("/");
        }
    }, [slug, navigate]);

    const deletePost = async () => {
        if (!post) return;

        try {
            const deleted = await dbservice.deletePost(post.$id);

            if (deleted && post.featuredImage) {
                await dbservice.deleteFile(post.featuredImage);
            }

            navigate("/");
        } catch (error) {
            console.error("Delete post failed:", error);
        }
    };

    const imageUrl = post?.featuredImage
        ? dbservice.getFilePreview(post.featuredImage)
        : null;

    if (!post) return null;

    return (
        <div className="w-full py-6 sm:py-10">
            <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">

                <div className="mb-6 overflow-hidden rounded-2xl border border-line bg-white shadow-sm sm:mb-8">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={post.title}
                            className="h-56 w-full object-cover sm:h-72 lg:h-96"
                        />
                    ) : (
                        <div className="flex h-56 items-center justify-center bg-mist text-ink-soft sm:h-72 lg:h-96">
                            No image available
                        </div>
                    )}

                </div>
                <div className="mb-4 flex items-start justify-between gap-3 sm:mb-6">
                    <h1 className="min-w-0 flex-1 text-2xl font-bold text-ink sm:text-3xl lg:text-4xl">
                        {post.title}
                    </h1>
                    {isAuthor && (
                        <div className="flex shrink-0 items-start gap-2">
                            <Link
                                to={`/edit-post/${post.$id}`}
                                aria-label="Edit post"
                                className="flex w-14 shrink-0 flex-col items-center gap-1 rounded-lg px-1 py-1 text-canopy transition-colors hover:text-leaf focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf"
                            >
                                <HiOutlinePencilSquare className="h-6 w-6" />
                                <span className="text-xs font-medium">Edit</span>
                            </Link>

                            <button
                                type="button"
                                aria-label="Delete post"
                                onClick={deletePost}
                                className="flex w-14 shrink-0 flex-col items-center gap-1 rounded-lg px-1 py-1 text-red-600 transition-colors hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                            >
                                <HiOutlineTrash className="h-6 w-6" />
                                <span className="text-xs font-medium">
                                    Delete
                                </span>
                            </button>
                        </div>
                    )}
                </div>
                <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-line pb-4 text-sm text-ink-soft">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                            <AuthorAvatar userId={post.userId} className="h-8 w-8" />
                            {post.userId ? (
                                <Link
                                    to={`/profile/${encodeURIComponent(post.userId)}`}
                                    className="truncate font-medium hover:text-canopy hover:underline"
                                >
                                    {post.authorName || "Unknown Author"}
                                </Link>
                            ) : (
                                <span className="truncate font-medium">
                                    {post.authorName || "Unknown Author"}
                                </span>
                            )}
                        </div>
                        <PostActions key={post.$id} postId={post.$id} compact />
                    </div>
                    <div className="flex shrink-0 items-center gap-1 whitespace-nowrap">
                        <HiOutlineCalendarDays className="h-4 w-4 text-leaf" />
                        <span>
                            {post.$createdAt
                                ? new Date(post.$createdAt).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                })
                                : "Unknown date"}
                        </span>
                    </div>
                </div>
                <article className="prose prose-base max-w-none sm:prose-lg">
                    {parse(post.content)}
                </article>

            </div>
        </div>
    );
}