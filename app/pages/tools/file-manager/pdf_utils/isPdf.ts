export async function isPdf(file: File) {
    const buffer = await file.slice(0, 16).arrayBuffer()
    const bytes = new Uint8Array(buffer)
    const signature = String.fromCharCode(...bytes)

    if (signature.startsWith('%PDF-')) {
        return true
    }
    return false
}