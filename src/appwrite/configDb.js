import conf from "../config/config";
import { Client, Databases, ID, Storage, Query, Permission, Role } from "appwrite";

export class DbService {

    client = new Client();
    databases;
    bucket;                             //storage location for image & all
    userProfileCache = new Map();
    userProfileEnsureRequests = new Map();

    constructor() {
        this.client
            .setEndpoint(conf.appwriteUrl) //url of app
            .setProject(conf.appwriteProjectId); // Your project ID

        this.databases = new Databases(this.client)
        this.bucket = new Storage(this.client)
    }

    async createPost({ title, slug, content, featuredImage, status, userId, authorName }) { //slug-> document-id
        return await this.databases.createDocument(
            conf.appwriteDatabaseId,
            conf.appCollectionId,
            slug,
            {
                title,
                content,
                ...(featuredImage ? { featuredImage } : {}),
                status,
                userId,
                authorName
            }
        )
    }

    async updatePost(slug, { title, content, featuredImage, status, userId, authorName }) {
        return await this.databases.updateDocument(
            conf.appwriteDatabaseId,
            conf.appCollectionId,
            slug,
            { // updated-content
                title,
                content,
                ...(featuredImage ? { featuredImage } : {}),
                status,
                userId,
                authorName,
            }
        )
    }


    async deletePost(slug) { // document id =slug
        try {
            await this.databases.deleteDocument(
                conf.appwriteDatabaseId,
                conf.appCollectionId,
                slug)

            return true // for successful deletion

        } catch (error) {
            console.log('Apwrite Service:: getCurrentUser::error', error)
            return false;
        }
    }

    async getPost(slug) {
        try {
            return await this.databases.getDocument(
                conf.appwriteDatabaseId,
                conf.appCollectionId,
                slug,

            )
        } catch (error) {
            console.log('Apwrite Service:: getCurrentUser::error', error)
        }
    }

    async getPostInteractions(articleId, userId) {
        try {
            const likeQueries = [
                Query.equal("articleId", [articleId]),
                Query.limit(1),
            ];
            const userLikeQueries = userId
                ? [
                    Query.equal("articleId", [articleId]),
                    Query.equal("userId", [userId]),
                    Query.limit(1),
                ]
                : null;
            const userSaveQueries = userId
                ? [
                    Query.equal("articleId", [articleId]),
                    Query.equal("userId", [userId]),
                    Query.limit(1),
                ]
                : null;
            const [likes, userLikes, userSaves] = await Promise.all([
                this.databases.listDocuments(
                    conf.appwriteDatabaseId,
                    conf.appwriteLikesCollectionId,
                    likeQueries
                ),
                userLikeQueries
                    ? this.databases.listDocuments(
                        conf.appwriteDatabaseId,
                        conf.appwriteLikesCollectionId,
                        userLikeQueries
                    )
                    : Promise.resolve({ documents: [] }),
                userSaveQueries
                    ? this.databases.listDocuments(
                        conf.appwriteDatabaseId,
                        conf.appwriteSavedCollectionId,
                        userSaveQueries
                    )
                    : Promise.resolve({ documents: [] }),
            ]);

            return {
                likeCount: likes.total,
                isLiked: userLikes.documents.length > 0,
                isSaved: userSaves.documents.length > 0,
            };
        } catch (error) {
            console.error("Appwrite Service :: getPostInteractions failed", error);
            return false;
        }
    }

    async togglePostInteraction(articleId, userId, interaction) {
        const isLike = interaction === "like";
        const collectionId = isLike
            ? conf.appwriteLikesCollectionId
            : conf.appwriteSavedCollectionId;

        try {
            const existing = await this.databases.listDocuments(
                conf.appwriteDatabaseId,
                collectionId,
                [
                    Query.equal("articleId", [articleId]),
                    Query.equal("userId", [userId]),
                    Query.limit(1),
                ]
            );

            if (existing.documents.length > 0) {
                await this.databases.deleteDocument(
                    conf.appwriteDatabaseId,
                    collectionId,
                    existing.documents[0].$id
                );
                return { active: false, likeCountDelta: isLike ? -1 : 0 };
            }

            await this.databases.createDocument(
                conf.appwriteDatabaseId,
                collectionId,
                ID.unique(),
                { articleId, userId },
                [
                    Permission.read(isLike ? Role.any() : Role.user(userId)),
                    Permission.delete(Role.user(userId)),
                ]
            );
            return { active: true, likeCountDelta: isLike ? 1 : 0 };
        } catch (error) {
            console.error(`Appwrite Service :: togglePostInteraction :: ${interaction} failed`, error);
            return false;
        }
    }

    async getSavedPosts(userId) {
        try {
            const savedArticles = [];
            let offset = 0;
            let total = 0;

            do {
                const result = await this.databases.listDocuments(
                    conf.appwriteDatabaseId,
                    conf.appwriteSavedCollectionId,
                    [
                        Query.equal("userId", [userId]),
                        Query.orderDesc("$createdAt"),
                        Query.limit(100),
                        Query.offset(offset),
                    ]
                );

                savedArticles.push(...result.documents);
                total = result.total;
                offset += result.documents.length;
            } while (offset < total);

            const posts = [];
            for (let index = 0; index < savedArticles.length; index += 10) {
                const batch = await Promise.all(
                    savedArticles
                        .slice(index, index + 10)
                        .map(({ articleId }) => this.getPost(articleId))
                );
                posts.push(...batch.filter(Boolean));
            }

            return posts;
        } catch (error) {
            console.error("Appwrite Service :: getSavedPosts failed", error);
            return false;
        }
    }

    async getUserProfile(userId) {
        if (!userId) return null;

        const cachedProfile = this.userProfileCache.get(userId);
        if (cachedProfile) return cachedProfile;

        const request = this.databases.listDocuments(
                conf.appwriteDatabaseId,
                conf.appwriteProfileCollectionId,
                [
                    Query.equal("userId", [userId]),
                    Query.limit(1),
                ]
            )
            .then((result) => result.documents[0] || null)
            .catch((error) => {
                console.error("Appwrite Service :: getUserProfile failed", error);
                return false;
            });

        this.userProfileCache.set(userId, request);
        const profile = await request;
        if (profile === false && this.userProfileCache.get(userId) === request) {
            this.userProfileCache.delete(userId);
        }
        return profile;
    }

    async ensureUserProfile(user) {
        const userId = user?.$id;
        if (!userId) return false;

        const pendingRequest = this.userProfileEnsureRequests.get(userId);
        if (pendingRequest) return pendingRequest;

        const request = (async () => {
            const profile = await this.getUserProfile(userId);
            if (profile === false) return false;
            const userName = user.name?.trim() || "";
            if (profile?.user_name?.trim()) return profile;
            if (!userName) return false;

            return this.saveUserProfile({
                userId,
                user_name: userName,
                bio: profile?.bio || "",
                profile_img: profile?.profile_img || "",
            });
        })();
        this.userProfileEnsureRequests.set(userId, request);

        try {
            return await request;
        } finally {
            if (this.userProfileEnsureRequests.get(userId) === request) {
                this.userProfileEnsureRequests.delete(userId);
            }
        }
    }

    async saveUserProfile({ userId, user_name, bio, profile_img }) {
        try {
            const existing = await this.databases.listDocuments(
                conf.appwriteDatabaseId,
                conf.appwriteProfileCollectionId,
                [
                    Query.equal("userId", [userId]),
                    Query.limit(1),
                ]
            );

            const permissions = [
                Permission.read(Role.any()),
                Permission.update(Role.user(userId)),
                Permission.delete(Role.user(userId)),
            ];
            const profileData = { user_name, bio, profile_img };
            let savedProfile;

            if (existing.documents.length > 0) {
                savedProfile = await this.databases.updateDocument(
                    conf.appwriteDatabaseId,
                    conf.appwriteProfileCollectionId,
                    existing.documents[0].$id,
                    profileData,
                    permissions
                );
            } else {
                savedProfile = await this.databases.createDocument(
                    conf.appwriteDatabaseId,
                    conf.appwriteProfileCollectionId,
                    ID.unique(),
                    { userId, ...profileData },
                    permissions
                );
            }

            this.userProfileCache.set(userId, Promise.resolve(savedProfile));
            return savedProfile;
        } catch (error) {
            console.error("Appwrite Service :: saveUserProfile failed", error);
            return false;
        }
    }

    async getFollowStats(userId, viewerId) {
        try {
            const queries = [
                this.databases.listDocuments(
                    conf.appwriteDatabaseId,
                    conf.appwriteFollowsCollectionId,
                    [
                        Query.equal("following_id", [userId]),
                        Query.limit(1),
                    ]
                ),
                this.databases.listDocuments(
                    conf.appwriteDatabaseId,
                    conf.appwriteFollowsCollectionId,
                    [
                        Query.equal("follower_id", [userId]),
                        Query.limit(1),
                    ]
                ),
                viewerId
                    ? this.databases.listDocuments(
                        conf.appwriteDatabaseId,
                        conf.appwriteFollowsCollectionId,
                        [
                            Query.equal("follower_id", [viewerId]),
                            Query.equal("following_id", [userId]),
                            Query.limit(1),
                        ]
                    )
                    : Promise.resolve({ documents: [] }),
            ];
            const [followers, following, viewerFollow] = await Promise.all(queries);

            return {
                followerCount: followers.total,
                followingCount: following.total,
                isFollowing: viewerFollow.documents.length > 0,
            };
        } catch (error) {
            console.error("Appwrite Service :: getFollowStats failed", error);
            return false;
        }
    }

    async getFollowUsers(userId, listType) {
        if (!userId || !["followers", "following"].includes(listType)) {
            console.error("Appwrite Service :: getFollowUsers requires a user ID and a valid list type.");
            return false;
        }

        const filterAttribute = listType === "followers" ? "following_id" : "follower_id";
        const profileIdAttribute = listType === "followers" ? "follower_id" : "following_id";

        try {
            const followDocuments = [];
            let offset = 0;
            let result;

            do {
                result = await this.databases.listDocuments(
                    conf.appwriteDatabaseId,
                    conf.appwriteFollowsCollectionId,
                    [
                        Query.equal(filterAttribute, [userId]),
                        Query.limit(100),
                        Query.offset(offset),
                    ]
                );
                followDocuments.push(...result.documents);
                offset += result.documents.length;
            } while (result.documents.length === 100);

            const userIds = [...new Set(
                followDocuments
                    .map((follow) => follow[profileIdAttribute])
                    .filter(Boolean)
            )];
            const profiles = [];
            for (let index = 0; index < userIds.length; index += 10) {
                const batch = await Promise.all(
                    userIds
                        .slice(index, index + 10)
                        .map((profileUserId) => this.getUserProfile(profileUserId))
                );
                profiles.push(...batch);
            }
            if (profiles.some((profile) => profile === false)) return false;

            return userIds.map((profileUserId, index) => ({
                userId: profileUserId,
                user_name: profiles[index]?.user_name || "",
                bio: profiles[index]?.bio || "",
                profile_img: profiles[index]?.profile_img || "",
            }));
        } catch (error) {
            console.error("Appwrite Service :: getFollowUsers failed", error);
            return false;
        }
    }

    async getFollowingUserIds(userId) {
        if (!userId) {
            console.error("Appwrite Service :: getFollowingUserIds requires a user ID.");
            return false;
        }

        try {
            const userIds = [];
            let offset = 0;
            let result;

            do {
                result = await this.databases.listDocuments(
                    conf.appwriteDatabaseId,
                    conf.appwriteFollowsCollectionId,
                    [
                        Query.equal("follower_id", [userId]),
                        Query.limit(100),
                        Query.offset(offset),
                    ]
                );
                userIds.push(
                    ...result.documents
                        .map((follow) => follow.following_id)
                        .filter(Boolean)
                );
                offset += result.documents.length;
            } while (result.documents.length === 100);

            return [...new Set(userIds)];
        } catch (error) {
            console.error("Appwrite Service :: getFollowingUserIds failed", error);
            return false;
        }
    }

    async toggleFollow(followerId, followingId) {
        if (!followerId || !followingId || followerId === followingId) {
            console.error("Appwrite Service :: toggleFollow requires two different user IDs.");
            return false;
        }

        try {
            const existing = await this.databases.listDocuments(
                conf.appwriteDatabaseId,
                conf.appwriteFollowsCollectionId,
                [
                    Query.equal("follower_id", [followerId]),
                    Query.equal("following_id", [followingId]),
                    Query.limit(1),
                ]
            );

            if (existing.documents.length > 0) {
                await this.databases.deleteDocument(
                    conf.appwriteDatabaseId,
                    conf.appwriteFollowsCollectionId,
                    existing.documents[0].$id
                );
                return { isFollowing: false };
            }

            await this.databases.createDocument(
                conf.appwriteDatabaseId,
                conf.appwriteFollowsCollectionId,
                ID.unique(),
                { follower_id: followerId, following_id: followingId },
                [
                    Permission.read(Role.any()),
                    Permission.delete(Role.user(followerId)),
                ]
            );
            return { isFollowing: true };
        } catch (error) {
            console.error("Appwrite Service :: toggleFollow failed", error);
            return false;
        }
    }

    async searchPosts(searchTerm, limit = 6) {
        const term = searchTerm.trim();
        if (!term) return [];

        try {
            const result = await this.databases.listDocuments(
                conf.appwriteDatabaseId,
                conf.appCollectionId,
                [
                    Query.equal("status", ["active"]),
                    Query.search("title", term),
                    Query.orderDesc("$createdAt"),
                    Query.limit(limit),
                ]
            );
            return result.documents;
        } catch (error) {
            console.error("Appwrite Service :: searchPosts failed", error);
            return false;
        }
    }

    async searchUsers(searchTerm, limit = 6) {
        const term = searchTerm.trim();
        if (!term) return [];

        try {
            const result = await this.databases.listDocuments(
                conf.appwriteDatabaseId,
                conf.appwriteProfileCollectionId,
                [
                    Query.search("user_name", term),
                    Query.limit(limit),
                ]
            );
            return result.documents
                .sort((first, second) =>
                    (first.user_name || "").localeCompare(second.user_name || "")
                );
        } catch (error) {
            console.error("Appwrite Service :: searchUsers failed", error);
            return false;
        }
    }

    async getSuggestedUsers(limit = 8) {
        try {
            const profiles = [];
            let offset = 0;
            let total = 0;
            let result;

            do {
                result = await this.databases.listDocuments(
                    conf.appwriteDatabaseId,
                    conf.appwriteProfileCollectionId,
                    [
                        Query.limit(100),
                        Query.offset(offset),
                    ]
                );
                profiles.push(...result.documents.filter((profile) => profile.user_name));
                total = result.total;
                offset += result.documents.length;
            } while (
                profiles.length < limit &&
                result.documents.length > 0 &&
                offset < total
            );

            return profiles
                .sort((first, second) =>
                    first.user_name.localeCompare(second.user_name)
                )
                .slice(0, limit);
        } catch (error) {
            console.error("Appwrite Service :: getSuggestedUsers failed", error);
            return false;
        }
    }

    async getPosts(queries = [Query.equal('status', 'active'),
    Query.orderDesc("$createdAt")
    ]) { // getting all posts that are active in state
        try {
            return await this.databases.listDocuments(
                conf.appwriteDatabaseId,
                conf.appCollectionId,
                queries
            )
        } catch (error) {
            console.log('Apwrite Service:: getCurrentUser::error', error)
            return false;
        }
    }
    async getMyPosts(userId) {
        try {
            return await this.databases.listDocuments(
                conf.appwriteDatabaseId,
                conf.appCollectionId,
                [
                    Query.equal("userId", [userId]),
                    Query.orderDesc("$createdAt")
                ]
            );
        } catch (error) {
            console.log("Appwrite Service :: getMyPosts :: error", error);
            return false;
        }
    }

    async getPublicUserPosts(userId) {
        if (typeof userId !== "string" || !userId.trim()) {
            console.error("Appwrite Service :: getPublicUserPosts requires a valid user ID.");
            return false;
        }

        try {
            const posts = [];
            let offset = 0;
            let result;

            do {
                result = await this.databases.listDocuments(
                    conf.appwriteDatabaseId,
                    conf.appCollectionId,
                    [
                        Query.equal("userId", [userId]),
                        Query.equal("status", ["active"]),
                        Query.orderDesc("$createdAt"),
                        Query.limit(100),
                        Query.offset(offset),
                    ]
                );
                posts.push(...result.documents);
                offset += result.documents.length;
            } while (result.documents.length === 100);

            return posts;
        } catch (error) {
            console.error("Appwrite Service :: getPublicUserPosts failed", error);
            return false;
        }
    }

    // file upload services

    async uploadFile(file) {
        try {
            return await this.bucket.createFile(
                conf.appwriteBucketId,
                ID.unique(),
                file
            )
        } catch (error) {
            console.log("Appwrite serive :: uploadFile :: error", error);
            return false
        }
    }

    async deleteFile(fileId) {
        if (!fileId) return true

        try {
            await this.bucket.deleteFile(
                conf.appwriteBucketId,
                fileId
            )
            return true
        } catch (error) {
            console.log('Appwrite service :: deleteFile :: error', error)
            return false;
        }
    }

    getFilePreview(fileId) {
        return this.bucket
            .getFileView(conf.appwriteBucketId, fileId)
            .toString();
    }

    getFileThumbnail(fileId) {
        return this.bucket.getFilePreview({
            bucketId: conf.appwriteBucketId,
            fileId,
            width: 480,
            height: 288,
            quality: 65,
        });
    }

}

const dbservice = new DbService() //object making
export default dbservice;