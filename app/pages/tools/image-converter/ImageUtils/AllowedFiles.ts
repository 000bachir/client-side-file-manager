export function CheckFileType(file : File){
    const AllowedFileTypes = /(\.jpg|\.jpeg|\.png|\.gif)$/i;
    if(AllowedFileTypes.test(file.name)){
        console.error("The file provided is not of image type\n")
        return
    }
    const AllowedFileMimeType : string[] = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if(AllowedFileMimeType.includes(file.type)){
        console.error("File mime type doesn't correspond to an image\n")
        return
    }

}

// async function JPGtoPNG(file: File): Promise<Blob> {
//     let bitmapImage = await createImageBitmap(file)
//     let canvas = document.createElement("canvas")
//     canvas.width = bitmapImage.width
//     canvas.height = bitmapImage.height

//     let conxtext = canvas.getContext("2d")
//     conxtext?.drawImage(bitmapImage, 0, 0);
//     return new Promise((resolve, reject) => {
//         canvas.toBlob((blob) => {
//             if (!blob) {
//                 reject(new Error("blob is missing"))
//                 return
//             }

//             resolve(blob)
//         }, 'image/png')
//     })

// }