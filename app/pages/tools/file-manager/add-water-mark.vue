/**
*TODO : NEED TO FIX THE LOGIC SO THAT THE USER CAN USE A PROMPT IN ORDER TO ADD HIS OWN TEXT
*/


<script setup lang="ts">
import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import FileDropZone from '~/components/ui/DropZonePdf/FileDropZone.vue';
const fileInput = ref<HTMLInputElement | null>(null);
const filename = ref<string>("")
const downloadUrl = ref<string | null>(null)
const isLoading = ref<boolean>(false)
const prompt = ref<string>("")
let nextId: number = 0
let results = ref<WaterMarkResult[]>([]);

interface WaterMarkOptions {
    text: string
    fontSize: number
    opacity: number
    angle: number
    color?: { r: number, g: number, b: number }
}

interface WaterMarkResult {
    id : number  
    name : string  
    status : "embedding" | "error" | "done"
    url ? : string
}

async function addWaterMarkText(bytes: ArrayBuffer, opts: WaterMarkOptions) {
    const {
        text, fontSize = 48, opacity = 0.33, angle = -45, color = { r: 0.65, g: 0.65, b: 0.65 }
    } = opts
    const pdfDoc = await PDFDocument.load(bytes);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
    let textWidth = font.widthOfTextAtSize(text, fontSize);
    const textHeight = font.heightAtSize(fontSize, { descender: false });

    let rad = (angle * Math.PI) / 100;

    for (const page of pdfDoc.getPages()) {
        let { width, height } = page.getSize();
        let cx = width / 2;
        let cy = height / 2;
        const x = cx - (textWidth / 2) * Math.cos(rad) + (textHeight / 2) * Math.sin(rad)
        const y = cy - (textWidth / 2) * Math.sin(rad) - (textHeight / 2) * Math.cos(rad)

        page.drawText(text, {
            x, y, size: fontSize, font, opacity,
            color: rgb(color.r, color.g, color.b),
            rotate: degrees(angle),
        })

    }
    return pdfDoc.save()
}


async function onAdd(files: File[]) {
    for (const file of files) {
        let items = reactive<WaterMarkResult>({
            id: nextId++,
            name: file.name.replace(/\.[^.]+$/, '') + '.pdf',
            status: "embedding"
        })
        results.value.push(items)

        try {
            let pdfFile = await file.arrayBuffer();
            if (!prompt.value) return;
            /**
             * ! this line where i need it also to take the user prompt to be revised
             */
            let modifiedBytes = await addWaterMarkText(pdfFile, prompt.value)
            if (!modifiedBytes) return
            const buffer = modifiedBytes.buffer.slice(
                modifiedBytes.byteOffset, modifiedBytes.byteOffset + modifiedBytes.byteLength
            )
            const blob = new Blob([buffer as any], { type: "application/pdf" })
            items.url = URL.createObjectURL(blob)
            items.status = "done"
        } catch (error) { }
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


<!--? NOTE : THIS IS MY OLD LOGIC THAT I USED WITH AN INPUT ELEMENT-->
<!--
<template>
    <main class="h-auto w-full relative overflow-hidden">
        <section class="h-dvh w-full relative grid grid-cols-2 ">
            <article class="col-span-1 h-full w-full relative overflow-hidden grid grid-rows-2"
                id="file_side_operations">
                <div class="h-full w-full relative flex items-center justify-center row-span-1  ">
                    //text form input element
                    <form action="" method="post" enctype="multipart/form-data"
                        class="h-full w-[95%] mx-auto relative overflow-hidden flex  justify-center flex-col gap-6">
                        <label for="enter text" class="font-semibold text-xl text-left">Enter water mark text</label>
                        <input type="text" name="" id="" v-model="prompt"
                            class="font-semibold text-xl p-6 w-full relative overflow-hidden  border border-gray-500 hover:border-gray-200 rounded-2xl shadow-box focus:bg-amber-50 focus:text-black transition-all"
                            placeholder="Please enter wanted text">
                    </form>
                </div>

                <div
                    class=" row-span-1 h-full w-full relative overflow-hidden flex items-center justify-center">

                    //file form input element
                    <form action="" class=" h-full w-full flex  justify-start flex-col gap-6" method="post"
                        enctype="multipart/form-data">
                        <div class="relative w-[95%] mx-auto flex items-center justify-center flex-col gap-6 ">
                            <label for="input-group-1" class="text-heading font-semibold text-xl text-left">
                                Select file</label>
                            <input type="file" id="input-group-1" @change="onFileSelect" ref="fileInput"
                                accept="application/pdf"
                                class="w-full mx-auto p-6  border border-white text-heading text-xl rounded-2xl shadow-2xl focus:ring-brand focus:border-brand  placeholder:text-body hover:bg-green-600">
                        </div>
                        <div class=" py-4 w-full flex items-center justify-center">

                            <UButton :href="downloadUrl || undefined" tag="a" :loading="isLoading"
                                :disabled="!downloadUrl || isLoading" :download="filename" variant="outline" color="success"
                                size="xl" icon="i-lucide-rocket" class="text-xl font-semibold">
                                Download PDF
                            </UButton>
                        </div>
                    </form>
                </div>

            </article>
            <div class="col-span-1 h-full w-full relative overflow-hidden flex items-center justify-center flex-col gap-6 bg-fuchsia-400"
                id="prompt_side_operations">

            </div>
        </section>
    </main>
</template>
-->
<template>
    <main class="h-auto w-[95%] mx-auto relative overflow-hidden">
        <!-- Prompt to enter the text -->
        <article class="h-auto py-4 w-full flex items-center justify-center bg-red-500">
            <div class="h-full w-full relative flex items-center justify-center gap-2 ">
                <!-- text form input element -->
                <form action="" method="post" enctype="multipart/form-data"
                    class="h-full w-[95%] mx-auto relative overflow-hidden flex  justify-center flex-col gap-6">
                    <label for="enter text" class="font-semibold text-xl text-center">
                        Enter text to use as a watermark
                    </label>
                    <input ref="prompt" type="text" name="" id="" v-model="prompt"
                        class="font-semibold text-xl p-6 w-full relative overflow-hidden  border border-gray-500 hover:border-gray-200 rounded-2xl shadow-box focus:bg-amber-50 focus:text-black transition-all"
                        placeholder="Please enter wanted text">
                </form>
            </div>

        </article>
        <!--Drag and drop zone-->
        <article class="w-full flex items-center justify-center">
            <DropZone />
        </article>
    </main>
</template>



<style></style>