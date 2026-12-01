import { useContext } from "react";
import { Editor } from "@tinymce/tinymce-react";
import { Controller } from "react-hook-form";
import ThemeContext from "../context/ThemeContext";

export default function RTE({ name, control, label, defaultValue = "", rules, error }) {
  const darkMode = useContext(ThemeContext);

  return (
    <div className='w-full'> 
    {label && <label className='inline-block mb-1 pl-1'>{label}</label>}

    <Controller
    name={name || "content"}
    control={control}
    defaultValue={defaultValue}
    rules={rules}
    render={({field: {onChange, value}}) => (
        <Editor
        apiKey="rbl8954an93m0hl22ja4ice8pd2lozhzrcnjaq5a5qjeuzg7"
        key={darkMode ? "dark-editor" : "light-editor"}
        value={value ?? defaultValue}
        init={{
            height: 500,
            menubar: true,
            skin: darkMode ? "oxide-dark" : "oxide",
            content_css: darkMode ? "dark" : "default",
            plugins: [
                "image",
                "advlist",
                "autolink",
                "lists",
                "link",
                "image",
                "charmap",
                "preview",
                "anchor",
                "searchreplace",
                "visualblocks",
                "code",
                "fullscreen",
                "insertdatetime",
                "media",
                "table",
                "code",
                "help",
                "wordcount",
                "anchor",
            ],
            toolbar:
            "undo redo | blocks | image | bold italic forecolor | alignleft aligncenter bold italic forecolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent |removeformat | help",
            content_style: darkMode
              ? "body { background-color:#101713; color:#e4ece6; font-family:Inter,Helvetica,Arial,sans-serif; font-size:14px }"
              : "body { background-color:#ffffff; color:#122317; font-family:Inter,Helvetica,Arial,sans-serif; font-size:14px }"
        }}
        onEditorChange={onChange}
        />
    )}
    />

    {error && <p className="mt-1 px-1 text-sm text-danger" role="alert">{error}</p>}
     </div>
  )
}