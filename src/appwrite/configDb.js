import conf from "../config/config";
import { Client, Databases, ID, Storage, Query, Permission, Role } from "appwrite";

export class DbService {

    client = new Client();
    databases;
    bucket;                             //storage location for image & all
    userProfileCache = new Map();

    constructor() {
        this.client
            .setEndpoint(conf.appwriteUrl) //url of app
            .setProject(conf.appwriteProjectId); // Your project ID

        this.databases = new Databases(this.client)
        this.bucket = new Storage(this.client)
    }

    async createPost({ title, slug, content, featuredImage, status, userId, authorName }) { //slug-> document-id
        try {
            return await this.databases.createDocument(
                conf.appwriteDatabaseId,
                conf.appCollectionId,
                slug,
                {
                    title,
                    content,
                    featuredImage,
                    status,
                    userId,
                    authorName
                }
            )
        } catch (error) {
            console.log('Apwrite Service:: getCurrentUser::error', error)
        }
    }

    async updatePost(slug, { title, content, featuredImage, status, userId, authorName }) {
        try {
            return await this.databases.updateDocument(
                conf.appwriteDatabaseId,
                conf.appCollectionId,
                slug,

                { // updated-content
                    title,
                    content,
                    featuredImage,
                    status,
                    userId,
                    authorName,
                }
            )
        } catch (error) {
            console.log('Apwrite Service:: getCurrentUser::error', error)
        }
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