/**
 *! THIS AN OLD FUNCTION THAT USES THE new Image() FUNCTION BUT THERE A BETTER ALTERNATIVE
 *! AND IT IS THE createBitMapImage() the decode async way and accept a file
 */

// export function LoadImage(file: File): Promise<HTMLImageElement> {
//     return new Promise((resolve, reject) => {
//         let image = new Image();
//         let objectUrl = URL.createObjectURL(file)

//         image.onload = () => {
//             URL.revokeObjectURL(objectUrl)
//             resolve(image)
//         }

//         image.onerror = () => {
//             URL.revokeObjectURL(objectUrl)
//             reject(new Error("Failed to load image. The file might be corrupt."));
//         }
//         image.src = objectUrl
//     })
// }

export async function LoadImage(file : File) : Promise<ImageBitmap>{
    try {
        return await createImageBitmap(file)
    }catch(error){
        throw new Error("Unable to load the image , file might be corrupted\n")
    }
}
