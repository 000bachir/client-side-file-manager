<script setup lang="ts">

import type { Result } from '../ImageUtils/Results';
import DropZone from '../../components/DropZone.vue';
import { FormatSize } from '../ImageUtils/FormatSize';
import { LoadImage } from '../ImageUtils/loadImage';
const results = ref<Result[]>([]);
let nextId: number = 0;

async function jpegToWebp(file: File): Promise<Blob> {
    // load the image 
    const image = await LoadImage(file)
    if (!image) {
        throw new Error("There is no image to process")
    }
    if (!image.naturalHeight || !image.naturalWidth) {
        throw new Error("Image dimension are incorrect")
    }

    // create a canvas 
    const canvas: HTMLCanvasElement = document.createElement("canvas")
    if (!canvas) {
        throw new Error("Canvas element can not be found")
    }
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    // getting the canvas context : 
    const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d")
    if (!ctx) {
        throw new Error("could not get the canvas context")
    }
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0);


    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {

            // 9. Check whether the conversion was successful
            if (!blob) {
                reject(new Error("WebP conversion failed"));
                return;
            }

            // 10. Return the converted WebP Blob
            resolve(blob);

        }, "image/webp", 0.8); // 80% quality

    })
}
async function onAdd(files: File[]) {
    for (const file of files) {
        const item = reactive<Result>({
            id: nextId++,
            name: file.name.replace(/\.[^.]+$/, '') + '.webp',
            status: 'converting',
            originalSize: file.size
        })
        results.value.push(item)

        try {
            const blob = await jpegToWebp(file);
            item.url = URL.createObjectURL(blob);
            item.newSize = blob.size;
            item.status = "done"
        } catch (error) {
            console.error(error)
            item.status = "error"
        }
    }
}

function downloadAll() {
    results.value.filter(result => result.status === "done" && result.url).forEach((result, index) => {
        setTimeout(() => {
            const a = document.createElement("a")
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
    <main class="h-auto w-full relative overflow-hidden flex flex-col items-center justify-center gap-2">
        <div id="drop-zone-container"
            class="h-auto w-[95%] mx-auto relative overflow-hidden p-8  flex items-center justify-center">
            <DropZone @add="onAdd" @clear="onClear" />
        </div>
        <div id="slider-range-container"
            class="h-auto w-[95%] mx-auto relative overflow-hidden p-8 flex items-center justify-center flex-col">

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

    display: flex;
    align-items: center;
    justify-content: center;
}

.slider::-webkit-slider-thumb {

    /* Chrome,
  Safari,
  Edge */

    appearance: none;
    width: 20px;
    height: 20px;
    background: #6366f1;
    border-radius: 50%;
    cursor: pointer;
}

/* Firefox */
.slider::-moz-range-thumb {
    width: 20px;
    height: 20px;
    background: yellow;
    border: none;
    border-radius: 50%;
    cursor: pointer;
}

/* Firefox track */
.slider::-moz-range-track {
    width: 100%;
    height: 8px;
    background: #ccc;
    border-radius: 10px;
}


.btn {
    color: white;
    cursor: pointer;
    padding: 1rem 0.7rem;
    border-radius: .3rem;
    font-size: 16px;
    font-weight: 500;
    line-height: 2.5rem;
    position: relative;
    text-decoration: none;
    text-transform: uppercase;
}

#btn-1 {
    border: 1px solid;
    overflow: hidden;

    span {
        z-index: 20;
    }

    &:after {
        background: #fff;
        content: "";
        height: 155px;
        left: -75px;
        opacity: .2;
        position: absolute;
        top: -50px;
        transform: rotate(35deg);
        transition: all 550ms cubic-bezier(0.19, 1, 0.22, 1);
        width: 50px;
        z-index: -10;
    }
}

#btn-1:hover {

    &:after {
        left: 120%;
        transition: all 550ms cubic-bezier(0.19, 1, 0.22, 1);
    }
}

/* DOWNLOAD ALL BUTTON */
.download-all {
    border: 0 solid;
    box-shadow: inset 0 0 20px rgba(255, 255, 255, 0);
    outline: 1px solid;
    outline-color: rgba(255, 255, 255, .5);
    outline-offset: 0px;
    text-shadow: none;
    transition: all 1250ms cubic-bezier(0.19, 1, 0.22, 1);
}

.download-all:hover {
    border: 1px solid;
    box-shadow: inset 0 0 20px rgba(255, 255, 255, .5), 0 0 20px rgba(255, 255, 255, .2);
    outline-color: rgba(255, 255, 255, 0);
    outline-offset: 15px;
    text-shadow: 1px 1px 2px #427388;
}
</style>
