<script setup lang="ts">
import type { Result } from '../ImageUtils/Results';
import { LoadImage } from '../ImageUtils/loadImage';
import { encode } from '@jsquash/avif';
import { FormatSize } from '../ImageUtils/FormatSize';
import DropZone from '../../components/DropZone.vue';
let results = ref<Result[]>([])
let nextId: number = 0

async function convertJpegToAvif(file: File): Promise<Blob> {
    const image = await LoadImage(file)
    if (!image) {
        throw new Error("No image has been found")
    }
    if (!image.naturalHeight || !image.naturalWidth) {
        throw new Error("Image dimension are incorrect")
    }

    const canvas: HTMLCanvasElement = document.createElement("canvas")
    if (!canvas ) {
        throw new Error("Canvas not found")
    }
    // setting the canvas dimensions 
    canvas.width = image.naturalHeight; 
    canvas.height = image.naturalHeight
    //canvas context 
    let ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("No context from the canvas has been given")
    ctx.drawImage(image, 0, 0)
    let ImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const avifBuffer = await encode(ImageData, {
        quality: 65, speed: 6
    })

    return new Blob([avifBuffer], { type: 'image/avif' })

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
            const blob = await convertJpegToAvif(file)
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
