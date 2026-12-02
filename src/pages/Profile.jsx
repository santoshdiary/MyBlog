import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { HiOutlinePencilSquare, HiOutlineUserCircle, HiOutlineXMark } from "react-icons/hi2";
import { Button, Container, Input, LogoutBtn, PostCard } from "../components";
import AuthorAvatar from "../components/AuthorAvatar";
import authService from "../appwrite/auth";
import dbservice from "../appwrite/configDb";
import { login } from "../store/authSlice";

const EMPTY_FOLLOW_STATS = {
    followerCount: 0,
    followingCount: 0,
    isFollowing: false,
};

function Profile() {
    const userData = useSelector((state) => state.auth.userData);
    const dispatch = useDispatch();
    const { userId: routeUserId } = useParams();
    const profileUserId = routeUserId || userData?.$id;
    const isOwner = Boolean(userData?.$id && profileUserId === userData.$id);
    const [profile, setProfile] = useState(null);
    const [userPosts, setUserPosts] = useState([]);
    const [postsLoading, setPostsLoading] = useState(true);
    const [postsError, setPostsError] = useState("");
    const [followState, setFollowState] = useState({
        scope: "",
        stats: EMPTY_FOLLOW_STATS,
        error: "",
    });
    const [followActionLoading, setFollowActionLoading] = useState(false);
    const [followListType, setFollowListType] = useState(null);
    const [followUsers, setFollowUsers] = useState([]);
    const [followUsersLoading, setFollowUsersLoading] = useState(false);
    const [followUsersError, setFollowUsersError] = useState("");
    const [name, setName] = useState(userData?.name || "");
    const [bio, setBio] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const imagePreviewUrl = useRef("");
    const followListRequest = useRef(0);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const followScope = `${profileUserId || ""}:${userData?.$id || ""}`;
    const followLoading = followState.scope !== followScope;
    const followStats = followLoading ? EMPTY_FOLLOW_STATS : followState.stats;
    const followError = followLoading ? "" : followState.error;

    useEffect(() => {
        let cancelled = false;

        dbservice.getPublicUserPosts(profileUserId).then((result) => {
            if (cancelled) return;
            if (result === false) {
                setPostsError("This author’s posts couldn’t be loaded.");
            } else {
                setUserPosts(result);
            }
            setPostsLoading(false);
        });

        dbservice.getUserProfile(profileUserId).then(async (result) => {
            if (cancelled) return;

            if (result === false) {
                setError("This profile couldn’t be loaded. Please try again.");
            } else {
                let currentProfile = result;
                if (isOwner && userData) {
                    const ensuredProfile = await dbservice.ensureUserProfile(userData);
                    if (ensuredProfile) {
                        currentProfile = ensuredProfile;
                    } else {
                        setNotice("Your profile couldn’t be created. Check the Profile collection permissions and try again.");
                    }
                }

                if (cancelled) return;
                setProfile(currentProfile);
                setBio(currentProfile?.bio || "");
                setName(currentProfile?.user_name || (isOwner ? userData?.name : "") || "");
                if (!currentProfile && !isOwner) {
                    setError("This profile hasn’t been set up yet. The author needs to sign in to create it.");
                }
            }
            setLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, [isOwner, profileUserId, userData]);

    useEffect(() => {
        let cancelled = false;

        if (!profileUserId) return undefined;

        dbservice.getFollowStats(profileUserId, userData?.$id).then((stats) => {
            if (cancelled) return;
            setFollowState({
                scope: followScope,
                stats: stats === false ? EMPTY_FOLLOW_STATS : stats,
                error: stats === false
                    ? "Follow details couldn’t be loaded. Check the Appwrite Follows collection permissions and indexes."
                    : "",
            });
        });

        return () => {
            cancelled = true;
        };
    }, [followScope, profileUserId, userData?.$id]);

    useEffect(() => () => {
        if (imagePreviewUrl.current) {
            URL.revokeObjectURL(imagePreviewUrl.current);
        }
    }, []);

    const clearSelectedImage = () => {
        if (imagePreviewUrl.current) {
            URL.revokeObjectURL(imagePreviewUrl.current);
            imagePreviewUrl.current = "";
        }
        setImagePreview("");
        setSelectedImage(null);
    };

    const handleImageChange = (event) => {
        const file = event.target.files?.[0] || null;
        if (imagePreviewUrl.current) {
            URL.revokeObjectURL(imagePreviewUrl.current);
        }
        imagePreviewUrl.current = file ? URL.createObjectURL(file) : "";
        setImagePreview(imagePreviewUrl.current);
        setSelectedImage(file);
    };

    const toggleFollow = async () => {
        if (!userData?.$id || !profileUserId || isOwner || followLoading || followActionLoading) return;

        setFollowActionLoading(true);
        const result = await dbservice.toggleFollow(userData.$id, profileUserId);
        if (!result) {
            setFollowState({
                scope: followScope,
                stats: followStats,
                error: "Your follow action couldn’t be saved. Check the Follows collection permissions and indexes.",
            });
        } else {
            setFollowState({
                scope: followScope,
                stats: {
                    ...followStats,
                    isFollowing: result.isFollowing,
                    followerCount: Math.max(
                        0,
                        followStats.followerCount + (result.isFollowing ? 1 : -1)
                    ),
                },
                error: "",
            });
        }
        setFollowActionLoading(false);
    };

    const closeFollowList = () => {
        followListRequest.current += 1;
        setFollowListType(null);
    };

    const openFollowList = async (listType) => {
        const requestId = followListRequest.current + 1;
        followListRequest.current = requestId;
        setFollowListType(listType);
        setFollowUsers([]);
        setFollowUsersError("");
        setFollowUsersLoading(true);

        try {
            const result = await dbservice.getFollowUsers(profileUserId, listType);
            if (requestId !== followListRequest.current) return;
            if (result === false) {
                setFollowUsersError("This list couldn’t be loaded. Check the Follows collection permissions and indexes.");
            } else {
                setFollowUsers(result);
            }
        } catch (loadError) {
            console.error("Loading profile follows failed", loadError);
            if (requestId === followListRequest.current) {
                setFollowUsersError("This list couldn’t be loaded. Please try again.");
            }
        } finally {
            if (requestId === followListRequest.current) {
                setFollowUsersLoading(false);
            }
        }
    };

    useEffect(() => {
        if (!followListType) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                followListRequest.current += 1;
                setFollowListType(null);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [followListType]);

    const startEditing = () => {
        setName(userData?.name || "");
        setBio(profile?.bio || "");
        clearSelectedImage();
        setError("");
        setNotice("");
        setEditing(true);
    };

    const cancelEditing = () => {
        setName(userData?.name || "");
        setBio(profile?.bio || "");
        clearSelectedImage();
        setError("");
        setEditing(false);
    };

    const saveProfile = async (event) => {
        event.preventDefault();
        if (!isOwner || !userData) return;
        const displayName = name.trim();

        if (!displayName) {
            setError("Name is required.");
            return;
        }

        setSaving(true);
        setError("");
        setNotice("");

        let uploadedImageId = "";
        let profileSaved = false;

        try {
            if (selectedImage) {
                const uploadedFile = await dbservice.uploadFile(selectedImage);
                if (!uploadedFile) {
                    throw new Error("Profile photo upload failed.");
                }
                uploadedImageId = uploadedFile.$id;
            }

            const savedProfile = await dbservice.saveUserProfile({
                userId: profileUserId,
                user_name: displayName,
                bio: bio.trim(),
                profile_img: uploadedImageId || profile?.profile_img || "",
            });

            if (!savedProfile) {
                throw new Error("Profile details could not be saved.");
            }

            profileSaved = true;
            setProfile(savedProfile);
            window.dispatchEvent(new CustomEvent("user-profile-updated", {
                detail: { userId: profileUserId },
            }));

            const updatedUser = displayName === userData?.name
                ? userData
                : await authService.updateName(displayName);

            if (!updatedUser) {
                throw new Error("Account name could not be updated.");
            }

            dispatch(login({ userData: updatedUser }));
            setName(updatedUser.name || displayName);
            setBio(savedProfile.bio || "");
            clearSelectedImage();
            setEditing(false);

            if (
                profile?.profile_img &&
                profile.profile_img !== savedProfile.profile_img
            ) {
                const oldImageDeleted = await dbservice.deleteFile(profile.profile_img);
                if (!oldImageDeleted) {
                    setNotice("Profile saved, but the previous photo couldn’t be removed.");
                }
            }
        } catch {
            if (uploadedImageId && !profileSaved) {
                await dbservice.deleteFile(uploadedImageId);
            }
            setError(
                profileSaved
                    ? "Your bio and photo were saved, but your account name couldn’t be updated."
                    : "Your profile couldn’t be saved. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const currentImage = imagePreview || (
        profile?.profile_img ? dbservice.getFilePreview(profile.profile_img) : ""
    );
    const authorNameFromPosts = userPosts.find((post) => post.userId === profileUserId)?.authorName;
    const displayName = (isOwner ? userData?.name : profile?.user_name)
        || authorNameFromPosts
        || "Unknown User";

    return (
        <Container>
            <section className="mx-auto max-w-3xl py-4 sm:py-8">
                <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-ink">
                            {isOwner ? "Your Profile" : "Author Profile"}
                        </h1>
                        <p className="mt-1 text-sm text-ink-soft">
                            {isOwner
                                ? "Manage your name, profile photo, and bio."
                                : "View this author’s profile."}
                        </p>
                    </div>
                    {isOwner && !editing && !loading && (
                        <Button
                            type="button"
                            bgColor="bg-canopy"
                            onClick={startEditing}
                            className="inline-flex shrink-0 items-center gap-2"
                        >
                            <HiOutlinePencilSquare className="h-5 w-5" />
                            Edit
                        </Button>
                    )}
                </div>

                <div className="rounded-2xl border border-line bg-surface p-5 shadow-soft sm:p-8">
                    {loading ? (
                        <p className="py-8 text-center text-sm text-ink-soft" role="status">
                            Loading profile...
                        </p>
                    ) : (
                        <>
                            <div className="flex flex-col items-center gap-5 sm:flex-row">
                                <div className="grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-sprout/40 bg-mist">
                                    {currentImage ? (
                                        <img
                                            src={currentImage}
                                            alt={`${profile?.user_name || userData?.name || "User"} profile`}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <HiOutlineUserCircle className="h-20 w-20 text-ink-soft" />
                                    )}
                                </div>
                                <div className="min-w-0 text-center sm:text-left">
                                    <h2 className="break-words text-2xl font-semibold text-ink">
                                        {displayName}
                                    </h2>
                                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-ink-soft">
                                        {profile?.bio || (
                                            isOwner
                                                ? "Add a short bio to tell people about yourself."
                                                : "No bio available."
                                        )}
                                    </p>
                                    <div
                                        className="mt-4 flex flex-wrap items-center justify-center gap-4 sm:justify-start"
                                        aria-busy={followLoading}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => openFollowList("followers")}
                                            disabled={followLoading}
                                            className="text-sm text-ink-soft hover:text-canopy hover:underline disabled:cursor-wait disabled:opacity-60"
                                        >
                                            <strong className="text-ink">
                                                {followLoading ? "…" : followStats.followerCount}
                                            </strong>{" "}
                                            {followStats.followerCount === 1 ? "follower" : "followers"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => openFollowList("following")}
                                            disabled={followLoading}
                                            className="text-sm text-ink-soft hover:text-canopy hover:underline disabled:cursor-wait disabled:opacity-60"
                                        >
                                            <strong className="text-ink">
                                                {followLoading ? "…" : followStats.followingCount}
                                            </strong>{" "}
                                            following
                                        </button>
                                        {!isOwner && userData && (
                                            <Button
                                                type="button"
                                                onClick={toggleFollow}
                                                disabled={followLoading || followActionLoading}
                                                className="min-w-24"
                                            >
                                                {followLoading
                                                    ? "Loading..."
                                                    : followActionLoading
                                                        ? "Saving..."
                                                        : followStats.isFollowing
                                                            ? "Unfollow"
                                                            : "Follow"}
                                            </Button>
                                        )}
                                        {!isOwner && !userData && (
                                            <Link
                                                to="/login"
                                                className="rounded-lg px-3 py-2 text-sm font-medium text-canopy hover:bg-mist hover:underline"
                                            >
                                                Sign in to follow
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {followError && (
                                <p className="mt-4 text-sm text-danger" role="alert">
                                    {followError}
                                </p>
                            )}
                            {error && (
                                <p className="mt-5 text-sm text-danger" role="alert">
                                    {error}
                                </p>
                            )}
                            {notice && (
                                <p className="mt-5 text-sm text-ink-soft" role="status">
                                    {notice}
                                </p>
                            )}

                            {isOwner && editing && (
                                <form onSubmit={saveProfile} className="mt-8 space-y-5 border-t border-line pt-6">
                                    <Input
                                        label="Name"
                                        value={name}
                                        onChange={(event) => setName(event.target.value)}
                                        required
                                        maxLength={128}
                                        autoComplete="name"
                                    />

                                    <div>
                                        <label htmlFor="profile-bio" className="mb-1 inline-block pl-1 text-sm font-medium text-canopy">
                                            Bio
                                        </label>
                                        <textarea
                                            id="profile-bio"
                                            value={bio}
                                            onChange={(event) => setBio(event.target.value)}
                                            maxLength={500}
                                            rows={4}
                                            placeholder="Write a little about yourself"
                                            className="w-full resize-y rounded-lg border border-line bg-mist px-3 py-2 text-ink outline-none duration-200 focus:border-leaf focus:bg-white focus:ring-2 focus:ring-leaf/30"
                                        />
                                        <p className="mt-1 text-right text-xs text-ink-soft">
                                            {bio.length}/500
                                        </p>
                                    </div>

                                    <Input
                                        label="Profile photo"
                                        type="file"
                                        accept="image/png, image/jpeg, image/gif, image/webp"
                                        onChange={handleImageChange}
                                    />

                                    <div className="flex flex-wrap gap-3 pt-1">
                                        <Button type="submit" disabled={saving}>
                                            {saving ? "Saving..." : "Save Profile"}
                                        </Button>
                                        <Button
                                            type="button"
                                            bgColor="bg-mist"
                                            textColor="text-ink"
                                            onClick={cancelEditing}
                                            disabled={saving}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </form>
                            )}

                            {isOwner && (
                                <div className="mt-8 flex justify-end border-t border-line pt-5">
                                    <LogoutBtn />
                                </div>
                            )}
                        </>
                    )}
                </div>
            </section>

            <section className="mx-auto mt-10 max-w-5xl">
                <div className="mb-5 flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-ink">Posts</h2>
                    {!postsLoading && !postsError && (
                        <span className="text-sm text-ink-soft">
                            {userPosts.length} {userPosts.length === 1 ? "post" : "posts"}
                        </span>
                    )}
                </div>

                {postsLoading && (
                    <p className="py-6 text-center text-sm text-ink-soft" role="status">
                        Loading posts...
                    </p>
                )}
                {postsError && (
                    <p className="py-6 text-center text-sm text-danger" role="alert">
                        {postsError}
                    </p>
                )}
                {!postsLoading && !postsError && userPosts.length === 0 && (
                    <p className="py-6 text-center text-ink-soft">
                        No published posts yet.
                    </p>
                )}
                {userPosts.length > 0 && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {userPosts.map((post) => (
                            <PostCard key={post.$id} {...post} />
                        ))}
                    </div>
                )}
            </section>
            {followListType && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
                    role="presentation"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) closeFollowList();
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="follow-list-title"
                        className="w-full max-w-md overflow-hidden rounded-2xl border border-line bg-surface shadow-xl"
                    >
                        <div className="flex items-center justify-between border-b border-line px-5 py-4">
                            <h2 id="follow-list-title" className="text-lg font-semibold text-ink">
                                {followListType === "followers" ? "Followers" : "Following"}
                            </h2>
                            <button
                                type="button"
                                onClick={closeFollowList}
                                aria-label="Close list"
                                className="grid h-9 w-9 place-items-center rounded-lg text-ink-soft hover:bg-mist hover:text-ink"
                            >
                                <HiOutlineXMark className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="max-h-96 overflow-y-auto p-2">
                            {followUsersLoading ? (
                                <p className="py-8 text-center text-sm text-ink-soft" role="status">
                                    Loading users...
                                </p>
                            ) : followUsersError ? (
                                <p className="py-8 text-center text-sm text-danger" role="alert">
                                    {followUsersError}
                                </p>
                            ) : followUsers.length === 0 ? (
                                <p className="py-8 text-center text-sm text-ink-soft">
                                    No {followListType} yet.
                                </p>
                            ) : (
                                followUsers.map((user) => (
                                    <Link
                                        key={user.userId}
                                        to={`/profile/${encodeURIComponent(user.userId)}`}
                                        onClick={closeFollowList}
                                        className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-mist"
                                    >
                                        <AuthorAvatar userId={user.userId} className="h-11 w-11" />
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm font-medium text-ink">
                                                {user.user_name || "Unknown User"}
                                            </span>
                                            <span className="block truncate text-xs text-ink-soft">
                                                {user.bio || "No bio available."}
                                            </span>
                                        </span>
                                    </Link>
                                ))
                            )}
                        </div>
                    </section>
                </div>
            )}
        </Container>
    );
}

export default Profile;
