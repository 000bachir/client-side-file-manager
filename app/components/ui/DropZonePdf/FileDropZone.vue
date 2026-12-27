<script setup lang="ts">
    import { CheckFileSignature , CheckFileSize , CheckEncryption  } from '~/pages/tools/file-manager/pdf_utils/PdfChecks';
    const emit = defineEmits<(
        add : [files : File[]],
        clear : []
    )>()
    let fileInput = ref<HTMLInputElement | null>(null);
    let isDragging  = ref(false) ; 
    let errorMessage = ref(""); 
    let files = ref<File[]>([]);


    function handlePdfFile(files : File[] | FileList) {
        let errors : string[] = [];
        let valid : File[] = [];

        for(const file of Array.from(files)){
            let signature = CheckFileSignature(file); 
            let Size = CheckFileSize(file); 
            let Encryption = CheckEncryption(file)

            if(!signature && !Size ){
                errors.push("Signature or Size failed")
            }
           
        }
    }

</script>

<template>
    
</template>