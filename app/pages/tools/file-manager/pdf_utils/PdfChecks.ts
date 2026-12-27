import { PDFDocument } from "pdf-lib"
import workerUrl from "pdfjs-dist/build/pdf.worker.mjs?url"



enum FileErrorCode {
    INVALID_TYPE = "INVALID_TYPE",
    FILE_TOO_LARGE = "FILE_TOO_LARGE",
    TOO_MANY_PAGES = "TOO_MANY_PAGES",
    DUPLICATE_FILE = "DUPLICATE_FILE",
    PROCESSING_FAILED = "PROCESSING_FAILED"
}


type PdfValidation = {
    valid?: boolean,
    message: string,
    code?: string | FileErrorCode
}

export async function CheckFileSignature(file: File): Promise<PdfValidation> {
    const buffer = await file.arrayBuffer();
    let bytes = new Uint8Array(buffer);
    const signature = String.fromCharCode(...bytes.slice(0, 5))
    if (signature.startsWith("%PDF-") && file.type === "application/pdf") {
        return {
            valid: true,
            message: "Valid Pdf File",
            code: "VALID SIGNATURE"
        }
    } else {
        return {
            valid: false,
            message: "Invalid PDF file or incorrect file signature",
            code: FileErrorCode.INVALID_TYPE
        }
    }
}

export async function CheckFileSize(file: File): Promise<PdfValidation> {
    const MAX_PAGE_COUNT: number = 150

    const buffer = await file.arrayBuffer();
    try {
        const pdf = await PDFDocument.load(buffer)
        let pageCount = pdf.getPageCount()
        if (pageCount > MAX_PAGE_COUNT) {
            return {
                valid: false,
                code: FileErrorCode.TOO_MANY_PAGES,
                message: "pdf file too large"
            }
        } else {
            return {
                valid: true,
                code: "VALID AMOUNT",
                message: "file is accpeted"
            }
        }
    } catch (error) {
        throw new Error(`Could not check the pdf file size : ${error}`)

    }
}

/* Corrupted PDF.
- Invalid PDF structure.
- Unsupported PDF features.
- Network or worker-related errors.
*/
type EncryptionCheck = {
    encrypted: boolean;
    error?: string;
};
export async function CheckEncryption(file: File): Promise<EncryptionCheck> {
    try {
        const pdflibjs = await import("pdfjs-dist");
        pdflibjs.GlobalWorkerOptions.workerSrc = workerUrl;
        let data = await file.arrayBuffer();
        let loadingTask = pdflibjs.getDocument(
            {
                data
            }
        )
        return await new Promise((resolve) => {

            loadingTask.onPassword = (_updatePassword : any, reason : any) => {

                resolve({
                    encrypted: true,
                    error: reason === pdflibjs.PasswordResponses.NEED_PASSWORD
                        ? "PDF requires a password"
                        : "Incorrect PDF password"
                });

                loadingTask.destroy();
            };

            loadingTask.promise.then(() => {
                resolve({ encrypted: false });
            }).catch((error) => {
                resolve({
                    encrypted: false,
                    error: error.message ?? "PDF processing failed"
                });
            });

        });

    } catch (error) {
        return {
            encrypted: false,
            error: error instanceof Error
                ? error.message
                : "Unknown error"
        };
    }
} 
