import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { HiOutlinePencilSquare, HiOutlineUserCircle } from "react-icons/hi2";
import { Button, Container, Input, LogoutBtn, PostCard } from "../components";
import authService from "../appwrite/auth";
import dbservice from "../appwrite/configDb";
import { login } from "../store/authSlice";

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
    const [name, setName] = useState(userData?.name || "");
    const [bio, setBio] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const imagePreviewUrl = useRef("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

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
                if (result && isOwner && !result.user_name && userData?.name) {
                    const updatedProfile = await dbservice.saveUserProfile({
                        userId: profileUserId,
                        user_name: userData.name,
                        bio: result.bio || "",
                        profile_img: result.profile_img || "",
                    });
                    if (updatedProfile) {
                        currentProfile = updatedProfile;
                    } else {
                        setNotice("Your Auth name couldn’t be synced to your profile.");
                    }
                }

                if (cancelled) return;
                setProfile(currentProfile);
                setBio(currentProfile?.bio || "");
                setName(currentProfile?.user_name || (isOwner ? userData?.name : "") || "");
                if (!currentProfile && !isOwner) {
                    setError("This profile is not available.");
                }
            }
            setLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, [isOwner, profileUserId, userData?.name]);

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
                                        {(isOwner ? userData?.name : profile?.user_name) || "Unknown User"}
                                    </h2>
                                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-ink-soft">
                                        {profile?.bio || (
                                            isOwner
                                                ? "Add a short bio to tell people about yourself."
                                                : "No bio available."
                                        )}
                                    </p>
                                </div>
                            </div>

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
        </Container>
    );
}

export default Profile;
