import { initLlama } from 'llama.rn'
const { stop, subscribe } = await whisperContext.transcribeRealtime(options)

function startRealtimeTranscribe() {
    subscribe(evt => {
        const { isCapturing, data, processTime, recordingTime } = evt
        console.log(
            `Realtime transcribing: ${isCapturing ? 'ON' : 'OFF'}\n` +
            `Result: ${data.result}\n\n` +
            `Process time: ${processTime}ms\n` +
            `Recording time: ${recordingTime}ms` +
            `\n\n` +
            `${isCapturing ? 'Capturing...' : 'Finished capturing'} \n`,
        )
        if (!isCapturing) console.log('Finished realtime transcribing')
    })
}

function stopRealtimeTranscribe() {
    stop()
    console.log('Stopped realtime transcribing')
}

/**
 * @param {string} transcript - The transcript of the audio file
 */
function nameAppointment(transcript) {
    // Initial a Llama context with the model (may take a while)
    const context = initLlama({
        model: 'file://<path to gguf model>',
        use_mlock: true,
        n_ctx: 100,
        n_gpu_layers: 1, // > 0: enable Metal on iOS
    }).then((context) => {
        const { text, timings } = context.completion(
            {
                prompt: `
Create a title to be viewed by the veterinarian for the appointment transcript shown below.
If you can decern that the name of the client and animal are available in the transcript, 
use that name within the title. 
Do not use the name of the client or veterinarian in the title.

Examples: (use these as a guide)
Output: Meeting with John Smith about Max's recent illness
Output: Checking in with Jane Doe about her recent surgery

Transcript:

\`\`\`transcript
${transcript}
\`\`\`
`,
                n_predict: 10,
                stop: ['</s>', 'Llama:', 'User:'],
            },
            (data) => {
                // This is a partial completion callback
                const { token } = data
                console.log(`Token: ${token}`)
            },
        )
        console.log('Result:', text)
        console.log('Timings:', timings)
    })
}
