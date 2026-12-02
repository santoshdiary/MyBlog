import { useEffect, useState } from "react";
import { HiOutlineUserCircle } from "react-icons/hi2";
import dbservice from "../appwrite/configDb";

function AuthorAvatar({ userId, className }) {
    const [profile, setProfile] = useState(null);
    const [unavailableImageId, setUnavailableImageId] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadProfile = () => {
            if (!userId) return;

            dbservice.getUserProfile(userId).then((result) => {
                if (cancelled) return;
                setProfile({
                    userId,
                    imageId: result && result !== false ? result.profile_img || "" : "",
                });
            });
        };

        const handleProfileUpdate = (event) => {
            if (event.detail?.userId === userId) loadProfile();
        };

        loadProfile();
        window.addEventListener("user-profile-updated", handleProfileUpdate);

        return () => {
            cancelled = true;
            window.removeEventListener("user-profile-updated", handleProfileUpdate);
        };
    }, [userId]);

    const imageId = profile?.userId === userId ? profile.imageId : "";
    const imageUrl = imageId && imageId !== unavailableImageId
        ? dbservice.getFilePreview(imageId)
        : "";

    return (
        <span
            aria-hidden="true"
            className={`grid shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-mist text-canopy ${className}`}
        >
            {imageUrl ? (
                <img
                    src={imageUrl}
                    alt=""
                    className="h-full w-full object-cover"
                    onError={() => setUnavailableImageId(imageId)}
                />
            ) : (
                <HiOutlineUserCircle className="h-[75%] w-[75%]" />
            )}
        </span>
    );
}

export default AuthorAvatar;
