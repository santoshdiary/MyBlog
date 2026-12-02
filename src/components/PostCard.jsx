import { useState } from "react";
import { Link } from "react-router-dom";
import dbservice from "../appwrite/configDb";
import PostActions from "./PostActions";
import AuthorAvatar from "./AuthorAvatar";

import {
    HiOutlineCalendarDays,
    HiOutlineArrowRight,
    HiOutlinePhoto,
} from "react-icons/hi2";




function PostCard({
    $id,
    title,
    featuredImage,
    authorName,
    userId,
    $createdAt,
    feed = false,
    onUnsave,
}) {
    const [usingOriginalImage, setUsingOriginalImage] = useState(false);
    const [imageUnavailable, setImageUnavailable] = useState(false);
    const imageUrl = featuredImage
        ? usingOriginalImage
            ? dbservice.getFilePreview(featuredImage)
            : dbservice.getFileThumbnail(featuredImage)
        : null;

    const publishedDate = new Date($createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

    return (
        <div className={`group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-soft transition-all duration-200 ${
            feed
                ? "hover:border-sprout hover:shadow-md"
                : "duration-300 hover:-translate-y-1 hover:border-sprout hover:shadow-lift"
        }`}>

                <Link to={`/post/${$id}`} aria-label={`Read ${title}`}>
                <div className={`${feed ? "h-96" : "h-48"} overflow-hidden bg-mist`}>
                    {imageUrl && !imageUnavailable ? (
                        <img
                            src={imageUrl}
                            loading="lazy"
                            decoding="async"
                            alt={title}
                            onError={() => {
                                if (usingOriginalImage) {
                                    setImageUnavailable(true);
                                } else {
                                    setUsingOriginalImage(true);
                                }
                            }}
                            className={`h-full w-full object-cover transition-transform ${
                                feed
                                    ? "duration-200 hover:scale-[1.02]"
                                    : "duration-300 hover:scale-105"
                            }`}
                        />
                    ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-2 text-ink-soft">
                            <HiOutlinePhoto className="h-10 w-10 text-ink-soft" />
                            <span className="text-sm">No Image Available</span>
                        </div>
                    )}
                </div>
                </Link>

                {/* Card Content */}
                <div className="flex flex-1 flex-col p-4">
                    <Link to={`/post/${$id}`} className="flex flex-1 flex-col">
                        <h2 className="line-clamp-2 text-lg font-bold leading-snug text-canopy sm:text-xl">
                            {title}
                        </h2>
                        <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-leaf transition-colors hover:text-canopy">
                            Read More
                            <HiOutlineArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </span>
                    </Link>
                    <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-xs text-ink-soft">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex min-w-0 items-center gap-2">
                                <AuthorAvatar userId={userId} className="h-7 w-7" />
                                {userId ? (
                                    <Link
                                        to={`/profile/${encodeURIComponent(userId)}`}
                                        className="truncate font-medium hover:text-canopy hover:underline"
                                    >
                                        {authorName || "Unknown Author"}
                                    </Link>
                                ) : (
                                    <span className="truncate font-medium">
                                        {authorName || "Unknown Author"}
                                    </span>
                                )}
                            </div>
                            <PostActions key={$id} postId={$id} compact onUnsave={onUnsave} />
                        </div>
                        <div className="flex shrink-0 items-center gap-1 whitespace-nowrap">
                            <HiOutlineCalendarDays className="h-4 w-4 text-leaf" />
                            <span>{publishedDate}</span>
                        </div>
                    </div>
                </div>
        </div>
    );
}

export default PostCard;