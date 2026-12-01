
const conf = {
    appwriteUrl: String(import.meta.env.VITE_APPWRITE_URL), // import.meta.env.vrabileName --> for accessing variable from environment variable (.env file)
    appwriteProjectId: String(import.meta.env.VITE_APPWRITE_PROJECT_ID),
    appwriteDatabaseId: String(import.meta.env.VITE_APPWRITE_DATABASE_ID),
    appCollectionId: String(import.meta.env.VITE_APPWRITE_COLLECTION_ID),
    appwriteBucketId: String(import.meta.env.VITE_APPWRITE_BUCKET_ID),
    appwriteLikesCollectionId: String(
        import.meta.env.VITE_APPWRITE_LIKES_COLLECTION_ID ||
        import.meta.env.VITE_APPWIRTE_LIKES_COLLECTION_ID
    ),
    appwriteSavedCollectionId: String(
        import.meta.env.VITE_APPWRITE_SAVED_COLLECTION_ID ||
        import.meta.env.VITE_APPWIRTE_SAVED_COLLECTION_ID
    ),
    appwriteProfileCollectionId: String(
        import.meta.env.VITE_APPWRITE_PROFILE_COLLECTION_ID ||
        import.meta.env.VITE_APPWIRTE_PROFILE_COLLECTION_ID
    ),

}

export default conf;