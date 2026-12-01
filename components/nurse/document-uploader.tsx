"use client"

import { NativeSelect } from "@/components/ui/native-select";

import { Button } from "@/components/ui/button";

import { Textarea } from "@/components/ui/textarea";

import { Input } from "@/components/ui/input";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

type DocumentType =
    | "cv"
    | "certificate"
    | "license"
    | "identification"
    | "other"
    | "interview_video";

type NurseDocumentUploaderProps = {
    nurseProfileId:string;
    userId:string;
}

const documentTypes: {
    value: DocumentType;
    label: string;
}[] = [
    { value: "cv", label: "Curriculum Vitae (CV)" },
    { value: "certificate", label: "Certificate" },
    { value: "license", label: "Professional Licence" },
    { value: "identification", label: "Identification Document" },
    { value: "other", label: "Other Document" },
    { value: "interview_video", label: "Interview Video" },
];

export function NurseDocumentUploader({
                                          nurseProfileId,
                                          userId,
                                      }:NurseDocumentUploaderProps){

    const router = useRouter();

    const [documentType,setDocumentType ] = useState<DocumentType>("cv")
    const [description, setDescription] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const isVideo = documentType === "interview_video";

    // Validate the selected file before uploading.
    function validateFile(selectedFile: File) {
        const allowedDocumentTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (isVideo) {
            if (selectedFile.type !== "video/mp4") {
                return "Please select an MP4 video.";
            }

            if (selectedFile.size > 100 * 1024 * 1024) {
                return "The video must not exceed 100  MB.";
            }
        } else {
            if (!allowedDocumentTypes.includes(selectedFile.type)) {
                return "Please select a PDF, JPEG, PNG or WebP file.";
            }

            if (selectedFile.size > 10 * 1024 * 1024) {
                return "The document must not exceed 10 MB.";
            }
        }

        return "";
    }

    async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setMessage("");
        setErrorMessage("");

        if (!file) {
            setErrorMessage("Please select a file to upload.");
            return;
        }

        const validationError = validateFile(file);

        if (validationError) {
            setErrorMessage(validationError);
            return;
        }

        setUploading(true);

        const supabase = createClient();

        const bucket = isVideo
            ? "nurse-interview-videos"
            : "nurse-private-documents";

        // Use a generated filename to avoid exposing or overwriting files.
        const extension = file.name.split(".").pop()?.toLowerCase() || "file";
        const storagePath =
            `${userId}/${nurseProfileId}/${crypto.randomUUID()}.${extension}`;

        try {
            // Upload the file to the appropriate private bucket.
            const { error: uploadError } = await supabase.storage
                .from(bucket)
                .upload(storagePath, file, {
                    contentType: file.type,
                    upsert: false,
                });

            if (uploadError) {
                throw new Error(uploadError.message);
            }

            // Register the uploaded file against the nurse application.
            const { error: registrationError } = await supabase.rpc(
                "nurse_register_document",
                {
                    p_nurse_profile_id: nurseProfileId,
                    p_document_type: documentType,
                    p_file_name: file.name,
                    p_storage_path: storagePath,
                    p_mime_type: file.type,
                    p_file_size: file.size,
                    p_description: description || undefined,
                },
            );

            if (registrationError) {
                // Avoid leaving an unregistered file in private storage.
                await supabase.storage
                    .from(bucket)
                    .remove([storagePath]);

                throw new Error(registrationError.message);
            }

            setMessage("Document uploaded successfully.");
            setFile(null);
            setDescription("");

            // Refresh server-rendered document information.
            router.refresh();
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to upload your document.",
            );
        } finally {
            setUploading(false);
        }
    }

    return (
        <form onSubmit={handleUpload} className="space-y-5">
            <div className="space-y-2">
                <label
                    htmlFor="document-type"
                    className="text-sm font-medium"
                >
                    Document Type
                </label>

                <NativeSelect
                    id="document-type"
                    value={documentType}
                    onChange={(event) => {
                        setDocumentType(event.target.value as DocumentType);
                        setFile(null);
                        setMessage("");
                        setErrorMessage("");
                    }}
                    disabled={uploading}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                    {documentTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                            {type.label}
                        </option>
                    ))}
                </NativeSelect>
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="document-file"
                    className="text-sm font-medium"
                >
                    Select File
                </label>

                <Input
                    id="document-file"
                    type="file"
                    accept={
                        isVideo
                            ? "video/mp4"
                            : ".pdf,.jpg,.jpeg,.png,.webp"
                    }
                    onChange={(event) => {
                        const selectedFile =
                            event.target.files?.[0] ?? null;

                        setFile(selectedFile);
                        setMessage("");
                        setErrorMessage("");

                        if (selectedFile) {
                            const validationError =
                                validateFile(selectedFile);

                            if (validationError) {
                                setErrorMessage(validationError);
                            }
                        }
                    }}
                    disabled={uploading}
                    className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-secondary file:px-4 file:py-2 file:text-sm file:font-medium"
                />

                <p className="text-xs text-muted-foreground">
                    {isVideo
                        ? "MP4 video only. Maximum size: 30 MB."
                        : "PDF, JPEG, PNG or WebP. Maximum size: 10 MB."}
                </p>

                {file && (
                    <p className="text-xs text-muted-foreground">
                        Selected: {file.name} (
                        {(file.size / (1024 * 1024)).toFixed(2)} MB)
                    </p>
                )}
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="document-description"
                    className="text-sm font-medium"
                >
                    Description (Optional)
                </label>

                <Textarea
                    id="document-description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Add a short description..."
                    rows={3}
                    disabled={uploading}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
            </div>

            {errorMessage && (
                <p role="alert" className="text-sm text-destructive">
                    {errorMessage}
                </p>
            )}

            {message && (
                <p role="status" className="text-sm text-green-600">
                    {message}
                </p>
            )}

            <Button
                type="submit"
                disabled={uploading || !file}
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {uploading ? "Uploading..." : "Upload Document"}
            </Button>
        </form>
    );
}