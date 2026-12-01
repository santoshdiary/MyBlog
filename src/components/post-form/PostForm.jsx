import React, { useCallback } from "react";
import { useForm } from "react-hook-form";
import { Button, Input, RTE, Select } from ".."; //check it
import dbservice from "../../appwrite/configDb";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";



export default function PostForm({ post }) {
    const { register, handleSubmit, watch, setValue, control, getValues, formState: { errors, isSubmitting } } = useForm({
        defaultValues: {
            title: post?.title || "", //if post hai,then uska title use karo (for Edit), otherwise "" (for new doc)
            slug: post?.$id || "",
            content: post?.content || "",
            status: post?.status || "active",
        },
    });

    const navigate = useNavigate();
    const userData = useSelector((state) => state.auth.userData);
    const [submitError, setSubmitError] = React.useState("");

    const submit = async (data) => {
        setSubmitError("");
        try {
            if (post) {
                const file = data.image?.[0] ? await dbservice.uploadFile(data.image[0]) : null;
                if (file) {
                    dbservice.deleteFile(post.featuredImage);
                }

                const dbPost = await dbservice.updatePost(post.$id, {
                    ...data,
                    authorName: userData?.name || post.authorName,
                    featuredImage: file ? file.$id : post.featuredImage,
                });

                if (!dbPost) throw new Error("Post update failed.");
                navigate(`/post/${dbPost.$id}`);
                return;
            }

            const file = data.image?.[0] ? await dbservice.uploadFile(data.image[0]) : null;
            if (!file) throw new Error("Featured image upload failed.");

            const dbPost = await dbservice.createPost({
                ...data,
                featuredImage: file.$id,
                userId: userData?.$id,
                authorName: userData?.name,
            });
            if (!dbPost) throw new Error("Post creation failed.");
            navigate(`/post/${dbPost.$id}`);
        } catch (error) {
            console.error("Post form submission failed", error);
            setSubmitError("Your post couldn’t be saved. Check the image upload and Appwrite permissions, then try again.");
        }
    };

    const slugTransform = useCallback((value) => { // usecallback memoization
        if (value && typeof value === "string")
            return value
                .trim()
                .toLowerCase()
                .replace(/[^a-zA-Z\d\s]+/g, "-")
                .replace(/\s/g, "-")
                .slice(0, 36);

        return "";
    }, []);

    React.useEffect(() => {
        const subscription = watch((value, { name }) => {
            if (name === "title") {
                setValue("slug", slugTransform(value.title), { shouldValidate: true });
            }
        });

        return () => subscription.unsubscribe();
    }, [watch, slugTransform, setValue]);

    return (
        <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4 rounded-xl border border-line bg-mist/30 p-4 shadow-soft sm:p-6 lg:flex-row">
            <div className="w-full px-0 lg:w-2/3 lg:px-2">
                <Input
                    label="Title :"
                    placeholder="Title"
                    className="mb-4"
                    aria-invalid={Boolean(errors.title)}
                    {...register("title", {
                        validate: (value) => Boolean(value?.trim()) || "Title is required.",
                    })}
                />
                {errors.title && <p className="-mt-3 mb-4 px-1 text-sm text-danger" role="alert">{errors.title.message}</p>}
                <Input
                    label="Slug :"
                    placeholder="Slug"
                    className="mb-4"
                    aria-invalid={Boolean(errors.slug)}
                    {...register("slug", {
                        validate: (value) => (
                            value?.trim()
                                ? value.length <= 36 || "Slug must be 36 characters or fewer."
                                : "Slug is required."
                        ),
                    })}
                    onInput={(e) => {
                        setValue("slug", slugTransform(e.currentTarget.value), { shouldValidate: true });
                    }}
                />
                {errors.slug && <p className="-mt-3 mb-4 px-1 text-sm text-danger" role="alert">{errors.slug.message}</p>}


                <RTE
                    label="Content :"
                    name="content"
                    control={control}
                    defaultValue={getValues("content")}
                    rules={{
                        validate: (value) => (
                            value?.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").trim()
                                ? true
                                : "Content is required."
                        ),
                    }}
                    error={errors.content?.message}
                />
            </div>
            <div className="w-full px-0 lg:w-1/3 lg:px-2">
                <Input
                    label="Featured Image :"
                    type="file"
                    className="mb-4"
                    accept="image/png, image/jpg, image/jpeg, image/gif"
                    aria-invalid={Boolean(errors.image)}
                    {...register("image", { required: post ? false : "Featured image is required." })}
                />
                {errors.image && <p className="-mt-3 mb-4 px-1 text-sm text-danger" role="alert">{errors.image.message}</p>}
                {post && (
                    <div className="w-full mb-4">
                        <img
                            src={dbservice.getFilePreview(post.featuredImage)}
                            alt={post.title}
                            className="rounded-lg"
                        />
                    </div>
                )}
                <Select
                    options={["active", "inactive"]}
                    label="Status"
                    className="mb-4"
                    aria-invalid={Boolean(errors.status)}
                    {...register("status", { required: "Status is required." })}
                />
                {errors.status && <p className="-mt-3 mb-4 px-1 text-sm text-danger" role="alert">{errors.status.message}</p>}
                {submitError && (
                    <p className="mb-3 text-sm text-danger" role="alert">
                        {submitError}
                    </p>
                )}
                <Button type="submit" bgColor={post ? "bg-canopy" : undefined} className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Saving..." : post ? "Update" : "Submit"}
                </Button>
            </div>
        </form>
    );
}