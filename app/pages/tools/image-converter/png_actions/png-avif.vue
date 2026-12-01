<script setup lang="ts">

/**
* TODO : check if the file is an image 
* TODO : accept only png files 
 */


/**
 * ! THIS WORKS I JUST NEED TO ADD A MESSAGE A BETTER THE SECURITY AS WELL AS MAKE THE UX MORE CONVINIENT
 */


import DropZone from '../../components/DropZone.vue';
import { encode } from '@jsquash/avif';
import { LoadImage } from '../ImageUtils/loadImage.js';
import { IsImage } from '../ImageUtils/GetExtension.js';
import { FormatSize } from '../ImageUtils/FormatSize.js';
import type { Result } from '../ImageUtils/Results.js';
const zoneRef = useTemplateRef<HTMLElement>('zoneRef')

const results = ref<Result[]>([]);
let nextId: number = 0



async function convertPngToAvif(file: File): Promise<Blob> {
    // first check if the file is an image : 
    const ImageCheck = IsImage(file)
    if (!ImageCheck) {
        throw new Error("file is not a valid image")
    }

    // load the image
    const image = await LoadImage(file)

    // check if the dimensions are valid : 
    if (!image.naturalHeight || !image.naturalWidth) {
        throw new Error("File has no coherant dimensions")
    }

    // create a canvas : 
    const canvas: HTMLCanvasElement = document.createElement("canvas")

    // set it width and height to the image dimensions 
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    // get the canvas context : 
    let ctx = canvas.getContext("2d");
    if (!ctx) {
        throw new Error("Failed to get canvas context");
    }
    ctx.drawImage(image, 0, 0)
    let imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
    let avifBuffer = await encode(imageData , {
        quality : 65 , speed : 6
    })


    return new Blob([avifBuffer], { type: 'image/avif' });

}

async function onAdd(files: File[]) {

    for (const file of files) {
        const items = reactive<Result>({
            id: nextId++,
            name: file.name.replace(/\.[^.]+$/, '') + '.avif',
            status: "converting",
            originalSize: file.size
        })
        results.value.push(items)

        try {
            const blob = await convertPngToAvif(file)
            items.url = URL.createObjectURL(blob);
            items.newSize = blob.size;
            items.status = "done"
        } catch (error) {
            console.error(`Error ${error}`)
            items.status = "error"
        }
    }
}


const downloadAll = () => {
    results.value.filter(result => result.url && result.status === "done").forEach((result, index) => {
        setTimeout(() => {
            const a = document.createElement("a");
            a.href = result.url!,
                a.download = result.name,
                a.click()
        }, index * 200)
    })
}

function onClear() {
    //@ts-ignore
    results.value.forEach(r => URL.revokeObjectURL(r.url));
    results.value = [];
}
onBeforeMount(onClear);
const doneCount = computed(() => results.value.filter(r => r.status === 'done').length)


</script>


<template>
    <main class="h-auto w-full relative overflow-hidden flex items-center justify-center ">
        <div id="drop-zone-container"
            class="h-auto w-[95%] mx-auto relative overflow-hidden p-4  flex items-center justify-center ">
            <DropZone @add="onAdd" @clear="onClear" />
        </div>

        <div id="slider-range-container"
            class="h-auto w-[95%] mx-auto relative overflow-hidden p-3 flex items-center justify-center ">
            <ul v-if="results.length" class="results  w-full h-auto relative overflow-hidden py-8 px-9">
                <li v-for="r in results" :key="r.id"
                    class="result-row h-full w-full relative overflow-hidden py-4 px-5 flex flex-col items-center justify-center gap-3">
                    <span class="result-name font-semibold text-sm">{{ r.name }}</span><br>
                    <span v-if="r.status === 'converting'" class="spinner" aria-label="Converting" />
                    <template v-else-if="r.status === 'done'">
                        <span class="result-size text-lg font-semibold text-center ">From :{{ FormatSize(r.originalSize)
                            }} → To: {{
                                FormatSize(r.newSize!) }}</span><br>
                        <a class="btn" id="btn-1" :href="r.url" :download="r.name">Download</a>
                    </template>

                    <span v-else class="result-error ">Failed to convert</span>
                </li>
            </ul>

            <button label="Download all" v-if="doneCount > 1" class="btn download-all" @click="downloadAll">
                ({{ doneCount }})
            </button>
        </div>




    </main>
</template>


<style>
.drop-zone {
    height: 600px;
    aspect-ratio: 1;
    background: red;
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>